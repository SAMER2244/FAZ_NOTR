/*
 * Kabin değerlendirmesi: veri durumu, ppCO₂ saatlik ortalama, konfor aralığı karşılaştırması ve uyarı izleme.
 * Simülatörden bağımsızdır; yalnızca örnek dizisi alır. Saat = simülasyon saati (ms).
 */
(function (g) {
  const R = () => g.CM_RULES.cabin;
  // Kapanma nedenleri: Türkçe metin kayıtta kalır; anahtar, arayüzde seçili dilde göstermek içindir
  const REASON_KEYS = {
    'Saatlik ortalama 3 mmHg sınırının altına indi': 'endCo2', 'Değer tanımlı aralığa döndü': 'endRange',
    'Değer konfor aralığına döndü': 'endComfort', 'Değer referans basınç aralığına döndü': 'endRange', 'Veri yeniden geliyor': 'endData', 'Simülasyon oturumu sıfırlandı': 'endReset',
    'PᵢO₂ 1 saatlik ortalaması 127 mmHg ve üzerine çıktı': 'endPio2Avg', 'PᵢO₂ 122 mmHg ve üzerine çıktı': 'endPio2Abs',
    'PᵢO₂ 356 mmHg ve altına indi': 'endPio2High', 'PᵢO₂ 791 mmHg ve altına indi': 'endPio2VeryHigh', 'PᵢO₂ hedef aralığa döndü': 'endPio2Target',
  };

  /* PᵢO₂ (mmHg) = (kabin basıncı mmHg − 47) × oksijen oranı; oksijen oranı = ppO₂ / toplam basınç. Biri eksikse hesaplanmaz. */
  function pio2Of(values) {
    const c = R().pio2; const p = values.cabin_pressure, o = values.cabin_ppo2;
    if (p === null || p === undefined || o === null || o === undefined || !(p > 0)) return null;
    return (p * c.kPaToMmHg - c.waterVaporMmHg) * (o / p);
  }

  /* Zaman ağırlıklı ortalama. Her örnek (tSim − dtSim, tSim] aralığını kapsar. Boşluklar kapsama dışı kalır. */
  function windowAverage(samples, nowSim, get, cfg) {
    const winMs = cfg.windowMin * 60000;
    const start = nowSim - winMs;
    let covered = 0, sum = 0;
    for (let i = samples.length - 1; i >= 0; i--) {
      const s = samples[i];
      if (s.tSim <= start) break;
      const v = get(s);
      if (v === null || v === undefined) continue;
      const a = Math.max(s.tSim - s.dtSim * 1000, start), b = Math.min(s.tSim, nowSim);
      if (b <= a) continue;
      covered += b - a; sum += v * (b - a);
    }
    const coverage = covered / winMs;
    const value = covered > 0 ? sum / covered : null;
    const complete = coverage >= cfg.minCoverage;
    return { value, coverage, coverageMin: covered / 60000, gapMin: (winMs - covered) / 60000, complete };
  }
  function co2Average(samples, nowSim) {
    const cfg = R().co2;
    const a = windowAverage(samples, nowSim, s => s.values.cabin_ppco2, cfg);
    return Object.assign(a, { exceeds: a.complete && a.value !== null && a.value > cfg.limit, limit: cfg.limit });
  }
  /* PᵢO₂ durumu: anlık değer (son örnekte iki ölçüm de varsa), 1 saatlik zaman ağırlıklı ortalama ve hedef aralık */
  function pio2Assess(samples, nowSim, readings) {
    const cfg = R().pio2;
    const status = readings.cabin_pressure.status === 'ok' && readings.cabin_ppo2.status === 'ok' ? 'ok'
      : (readings.cabin_pressure.status === 'missing' || readings.cabin_ppo2.status === 'missing') ? 'missing' : 'stale';
    let value = null, tSim = null, tReal = null;
    for (let i = samples.length - 1; i >= 0; i--) { const v = pio2Of(samples[i].values); if (v !== null) { value = v; tSim = samples[i].tSim; tReal = samples[i].tReal; break; } }
    const avg = windowAverage(samples, nowSim, s => pio2Of(s.values), cfg);
    const target = value === null ? null : (value >= cfg.target[0] && value <= cfg.target[1] ? 'inside' : 'outside');
    return { value, tSim, tReal, status, avg, target,
      absLow: value !== null && value < cfg.absLow, high: value !== null && value > cfg.highIndefinite, veryHigh: value !== null && value > cfg.highShortTerm,
      lowAvg: avg.complete && avg.value !== null && avg.value < cfg.lowAvg1h };
  }

  /* Ölçüm başına son değer ve veri durumu. */
  const cfgOrder = () => R().order;
  function readingStatus(samples, nowReal) {
    const cfg = R(); const out = {};
    cfg.order.forEach(id => {
      let last = null;
      for (let i = samples.length - 1; i >= 0; i--) {
        const v = samples[i].values[id];
        if (v !== null && v !== undefined) { last = samples[i]; break; }
      }
      const lastSample = samples[samples.length - 1];
      const failing = lastSample && (lastSample.values[id] === null || lastSample.values[id] === undefined);
      if (!last) { out[id] = { status: 'missing', value: null, tSim: null, tReal: null }; return; }
      const stale = nowReal - last.tReal > cfg.staleAfterRealMs || failing;
      out[id] = { status: stale ? 'stale' : 'ok', value: last.values[id], tSim: last.tSim, tReal: last.tReal };
    });
    return out;
  }

  /* Proje sahibinin tanımladığı aralık (uç değerler dahil). */
  function rangeState(id, r) {
    const m = R().measures[id];
    if (m.rule !== 'range' || r.value === null || r.value === undefined || !isFinite(r.value)) return null;
    const [lo, hi] = m.range; const [opLo, opHi] = m.rangeOps || ['>=', '<='];
    const okLo = opLo === '>' ? r.value > lo : r.value >= lo;
    const okHi = opHi === '<' ? r.value < hi : r.value <= hi;
    return okLo && okHi ? 'inside' : 'outside';
  }

  function comfortState(id, r) {
    const m = R().measures[id];
    if (m.rule !== 'comfort' || r.value === null || r.value === undefined || !isFinite(r.value)) return null;
    const [lo, hi] = m.comfort; // kaynakta "20–25 °C" / "%30–60 RH": uç değerler dahil kabul edildi
    return r.value >= lo && r.value <= hi ? 'inside' : 'outside';
  }

  /* Tam değerlendirme durumu (gösterim için). */
  function assess(samples, nowSim, nowReal) {
    const readings = readingStatus(samples, nowReal);
    const co2 = co2Average(samples, nowSim);
    const comfort = {};
    ['cabin_temperature', 'cabin_relative_humidity'].forEach(id => { comfort[id] = comfortState(id, readings[id]); });
    const range = {};
    cfgOrder().forEach(id => { const s = rangeState(id, readings[id]); if (s) range[id] = s; });
    return { readings, co2, comfort, range, pio2: pio2Assess(samples, nowSim, readings) };
  }

  /*
   * Uyarı izleyici: açılış zamanı, kapanış zamanı ve kapanma nedeni saklanır.
   * Kurtarma uyarıyı silmez; yalnızca kural koşulu artık sağlanmıyorsa kapanır.
   */
  function updateAlerts(alerts, a, ctx) {
    const { sessionId, nowSim, nowReal } = ctx;
    const open = (key, data) => {
      let x = alerts.find(z => z.key === key && z.status === 'active' && z.sessionId === sessionId);
      if (!x) { x = Object.assign({ id: key + ':' + nowReal, key, sessionId, status: 'active', startSim: nowSim, startReal: nowReal }, data); alerts.push(x); return true; }
      // Açık uyarı güncellenirken başlangıç değeri korunur (izlenebilirlik)
      const upd = Object.assign({}, data); delete upd.valueAtStart;
      Object.assign(x, upd); return false;
    };
    const close = (key, reason) => {
      const x = alerts.find(z => z.key === key && z.status === 'active' && z.sessionId === sessionId);
      if (x) { x.status = 'ended'; x.endSim = nowSim; x.endReal = nowReal; x.endReason = reason; x.endReasonKey = REASON_KEYS[reason]; return true; }
      return false;
    };
    let changed = false;
    // ppCO₂ saatlik ortalama (değerlendirme kuralı)
    if (a.co2.complete) {
      if (a.co2.exceeds) changed = open('co2_hourly', { kind: 'alert', measure: 'cabin_ppco2', ruleId: 'CO2_1H', valueAtStart: a.co2.value, unevaluable: false }) || changed;
      else changed = close('co2_hourly', 'Saatlik ortalama 3 mmHg sınırının altına indi') || changed;
    } else {
      const x = alerts.find(z => z.key === 'co2_hourly' && z.status === 'active' && z.sessionId === sessionId);
      if (x && !x.unevaluable) { x.unevaluable = true; changed = true; }
    }
    // Tanımlı aralık (uyarı). Veri güncel değilse durum değiştirilmez, açık uyarı "değerlendirilemiyor" olarak işaretlenir.
    Object.keys(a.range || {}).forEach(id => {
      const s = a.range[id]; const r = a.readings[id]; const key = 'range_' + id;
      if (r.status !== 'ok') {
        const x = alerts.find(z => z.key === key && z.status === 'active' && z.sessionId === sessionId);
        if (x && !x.unevaluable) { x.unevaluable = true; changed = true; }
        return;
      }
      if (s === 'outside') changed = open(key, { kind: 'alert', measure: id, ruleId: 'RANGE_' + id, valueAtStart: r.value, unevaluable: false }) || changed;
      else changed = close(key, 'Değer referans basınç aralığına döndü') || changed;
    });
    // PᵢO₂ (NASA-STD-3001 Cilt 2, Tablo 6.2-1). Veri güncel değilse durum değiştirilmez, açık uyarı "değerlendirilemiyor" olur.
    const pi = a.pio2;
    if (pi) {
      const markUneval = keys => keys.forEach(k => { const x = alerts.find(z => z.key === k && z.status === 'active' && z.sessionId === sessionId); if (x && !x.unevaluable) { x.unevaluable = true; changed = true; } });
      if (pi.status === 'ok' && pi.value !== null) {
        const inst = [['pio2_abs_low', pi.absLow, 'PᵢO₂ 122 mmHg ve üzerine çıktı', 'alert'], ['pio2_high', pi.high, 'PᵢO₂ 356 mmHg ve altına indi', 'alert'],
                      ['pio2_very_high', pi.veryHigh, 'PᵢO₂ 791 mmHg ve altına indi', 'alert'], ['pio2_target', pi.target === 'outside', 'PᵢO₂ hedef aralığa döndü', 'target']];
        inst.forEach(([key, on, reason, kind]) => {
          if (on) changed = open(key, { kind, measure: 'cabin_ppo2', ruleId: key.toUpperCase(), valueAtStart: pi.value, unevaluable: false }) || changed;
          else changed = close(key, reason) || changed;
        });
      } else markUneval(['pio2_abs_low', 'pio2_high', 'pio2_very_high', 'pio2_target']);
      if (pi.avg.complete && pi.status === 'ok') {
        if (pi.lowAvg) changed = open('pio2_low_1h', { kind: 'alert', measure: 'cabin_ppo2', ruleId: 'PIO2_LOW_1H', valueAtStart: pi.avg.value, unevaluable: false }) || changed;
        else changed = close('pio2_low_1h', 'PᵢO₂ 1 saatlik ortalaması 127 mmHg ve üzerine çıktı') || changed;
      } else markUneval(['pio2_low_1h']);
    }
    // Konfor aralığı (bilgi)
    ['cabin_temperature', 'cabin_relative_humidity'].forEach(id => {
      const s = a.comfort[id]; const r = a.readings[id];
      if (r.status !== 'ok') return; // veri yoksa durum değiştirilmez
      if (s === 'outside') changed = open('comfort_' + id, { kind: 'comfort', measure: id, valueAtStart: r.value }) || changed;
      else if (s === 'inside') changed = close('comfort_' + id, 'Değer konfor aralığına döndü') || changed;
    });
    // Veri durumu
    R().order.forEach(id => {
      const r = a.readings[id];
      if (r.status === 'stale' || r.status === 'missing') changed = open('data_' + id, { kind: 'data', measure: id }) || changed;
      else changed = close('data_' + id, 'Veri yeniden geliyor') || changed;
    });
    return changed;
  }

  function closeSession(alerts, sessionId, nowSim, nowReal) {
    alerts.forEach(x => { if (x.sessionId === sessionId && x.status === 'active') { x.status = 'ended'; x.endSim = nowSim; x.endReal = nowReal; x.endReason = 'Simülasyon oturumu sıfırlandı'; x.endReasonKey = 'endReset'; } });
  }

  function summary(a, alerts, sessionId) {
    const act = alerts.filter(x => x.status === 'active' && x.sessionId === sessionId);
    const dataIssues = Object.entries(a.readings).filter(([, r]) => r.status !== 'ok').map(([id]) => id);
    return { alertCount: act.filter(x => x.kind === 'alert').length, comfortCount: act.filter(x => x.kind === 'comfort').length, targetCount: act.filter(x => x.kind === 'target').length, dataIssues };
  }

  g.CM_CABIN = { co2Average, readingStatus, assess, updateAlerts, closeSession, summary, comfortState, rangeState, pio2Of, pio2Assess, windowAverage, reasonKey: t => REASON_KEYS[t] };
})(typeof window !== 'undefined' ? window : globalThis);
