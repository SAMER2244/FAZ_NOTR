/*
 * Kabin simülatörü — yalnızca ölçüm, zaman ve veri durumu üretir; tıbbi yargı göndermez.
 * Arayüz bu modüle değil, CM_SOURCE arayüzüne bağlıdır: ileride gerçek bir kaynak aynı arayüzle takılabilir.
 *
 * Tüm hız ve hedef değerleri TEST AYARIDIR; resmî kabin değerleri veya alarm eşikleri değildir.
 */
(function (g) {
  const S = g.CM_STORE;

  const BASE = { pressure: 101.3, co2: 2.0, rh: 45, temp: 22 };
  const GEN_RANGE = { pressure: [100.8, 101.8], co2: [1.5, 2.5], rh: [40, 50], temp: [21, 23] }; // normal senaryo üretim aralığı
  const OU = { theta: 0.3, sigma: { pressure: 0.093, co2: 0.116, rh: 0.93, temp: 0.19 } }; // dakika başına
  const O2_FRACTION = 0.21;

  // Test ayarları: hedef değer ve değişim hızı (simülasyon dakikası başına)
  const SCENARIOS = {
    normal:     { targets: {}, rates: {} },
    co2_rise:   { targets: { co2: 6.0 }, rates: { co2: 0.08 } },
    depress:    { targets: { pressure: 30.0 }, rates: { pressure: 1.5 } }, // tanımlı aralığın (34,5 kPa) altına iner
    heat_humid: { targets: { temp: 28.0, rh: 70 }, rates: { temp: 0.1, rh: 0.4 } },
    sensor:     { targets: {}, rates: {} },
  };
  const RECOVERY_RATES = { pressure: 1.5, co2: 0.08, rh: 0.4, temp: 0.1 };
  const MAP = { pressure: 'cabin_pressure', co2: 'cabin_ppco2', rh: 'cabin_relative_humidity', temp: 'cabin_temperature' };
  const SENSORS = ['cabin_pressure', 'cabin_ppo2', 'cabin_ppco2', 'cabin_relative_humidity', 'cabin_temperature'];

  let st = null; let samples = []; let timer = null; const subs = [];
  let sessionPauseNote = null;

  function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  function newSession(rate) {
    const no = (S.get('sim.sessionCounter', 0) || 0) + 1; S.set('sim.sessionCounter', no);
    st = { sessionId: S.uid('S'), sessionNo: no, startedReal: Date.now(), simMs: 0, rate: rate || 1,
      mode: 'scenario', scenario: 'normal', failSensor: null, recovering: false, o2frac: O2_FRACTION,
      mean: Object.assign({}, BASE), values: Object.assign({}, BASE), manualTargets: Object.assign({}, BASE), events: [] };
    log('session_start');
    samples = [];
    persist(true);
  }
  function log(type, data) { st.events.push(Object.assign({ type, tReal: Date.now(), tSim: st.simMs }, data || {})); if (st.events.length > 200) st.events.shift(); }

  function load() {
    st = S.get('sim.state', null);
    if (!st || !st.sessionId) { newSession(1); return; }
    sanitize();
    const packed = S.get('sim.samples.' + st.sessionId, []);
    samples = packed.map(unpack);
    if (st.lastTickReal) sessionPauseNote = { fromReal: st.lastTickReal, toReal: Date.now() };
    log('app_reopened', { pausedRealMs: st.lastTickReal ? Date.now() - st.lastTickReal : null });
  }
  /* Kayıtlı durum bozuksa (ör. eski sürümden kalan geçersiz senaryo) güvenli değerlere döner; olay günlüğüne yazılır. */
  function sanitize() {
    const fixes = [];
    if (st.mode !== 'scenario' && st.mode !== 'manual') { st.mode = 'scenario'; fixes.push('mode'); }
    if (!SCENARIOS[st.scenario]) { st.scenario = 'normal'; st.failSensor = null; fixes.push('scenario'); }
    if (st.rate !== 1 && st.rate !== 60) { st.rate = 1; fixes.push('rate'); }
    if (st.failSensor && st.failSensor !== 'all' && !SENSORS.includes(st.failSensor)) { st.failSensor = null; fixes.push('sensor'); }
    st.events = Array.isArray(st.events) ? st.events : [];
    ['mean', 'values', 'manualTargets'].forEach(k => {
      st[k] = st[k] || {};
      Object.keys(BASE).forEach(m => { if (typeof st[k][m] !== 'number' || !isFinite(st[k][m])) { st[k][m] = BASE[m]; fixes.push(k + '.' + m); } });
    });
    if (typeof st.o2frac !== 'number' || !isFinite(st.o2frac)) { st.o2frac = O2_FRACTION; fixes.push('o2frac'); }
    if (fixes.length) log('state_repaired', { fixes });
  }

  const pack = s => [s.tSim, s.tReal, s.dtSim, ...SENSORS.map(k => s.values[k] === null ? null : +s.values[k].toFixed(4))];
  const unpack = a => ({ tSim: a[0], tReal: a[1], dtSim: a[2], values: Object.fromEntries(SENSORS.map((k, i) => [k, a[3 + i]])) });

  let tickN = 0;
  function persist(force) {
    S.set('sim.state', st);
    if (force || tickN % 5 === 0) {
      const keepFrom = st.simMs - 70 * 60000;
      samples = samples.filter(s => s.tSim >= keepFrom);
      S.set('sim.samples.' + st.sessionId, samples.map(pack));
    }
  }

  function targetFor(k) {
    if (st.mode === 'manual') return st.manualTargets[k];
    if (st.recovering) return BASE[k];
    const sc = SCENARIOS[st.scenario];
    return sc.targets[k] !== undefined ? sc.targets[k] : BASE[k];
  }
  function rateFor(k) {
    if (st.recovering || st.mode === 'manual') return RECOVERY_RATES[k];
    const sc = SCENARIOS[st.scenario];
    return sc.rates[k] !== undefined ? sc.rates[k] : RECOVERY_RATES[k];
  }

  function step() {
    const dtSimSec = st.rate; // 1 gerçek saniye = rate simülasyon saniyesi
    const dtMin = dtSimSec / 60;
    st.simMs += dtSimSec * 1000;
    const normalNow = st.mode === 'scenario' && st.scenario === 'normal' && !st.recovering;
    let atBase = true;
    Object.keys(BASE).forEach(k => {
      const target = targetFor(k), r = rateFor(k);
      const d = target - st.mean[k], maxStep = r * dtMin;
      st.mean[k] += Math.abs(d) <= maxStep ? d : Math.sign(d) * maxStep;
      if (Math.abs(st.mean[k] - BASE[k]) > 1e-9) atBase = false;
      let x = st.values[k];
      x += OU.theta * (st.mean[k] - x) * dtMin + OU.sigma[k] * Math.sqrt(dtMin) * gauss();
      if (normalNow) { const [lo, hi] = GEN_RANGE[k]; if (x < lo) x = lo + (lo - x); if (x > hi) x = hi - (x - hi); x = Math.min(hi, Math.max(lo, x)); }
      st.values[k] = x;
    });
    if (st.recovering && atBase) { st.recovering = false; st.mode = 'scenario'; st.scenario = 'normal'; log('recovery_complete'); }
    const ppo2 = st.values.pressure * st.o2frac;
    const values = {
      cabin_pressure: st.values.pressure, cabin_ppo2: ppo2, cabin_ppco2: st.values.co2,
      cabin_relative_humidity: st.values.rh, cabin_temperature: st.values.temp,
    };
    if (st.failSensor && st.failSensor !== 'all') values[st.failSensor] = null;
    st.lastTickReal = Date.now();
    if (st.failSensor === 'all') return null; // tüm veri akışı durdu: örnek yayımlanmaz
    return { tSim: st.simMs, tReal: Date.now(), dtSim: dtSimSec, values };
  }

  let lastError = null;
  function tick() {
    tickN++;
    let s = null;
    try { s = step(); }
    catch (e) {
      // Tek bir hata simülatörü kalıcı olarak durdurmasın: durum onarılır ve hata kaydedilir.
      lastError = { message: String(e && e.message || e), tReal: Date.now() };
      console.error('Simülatör adımı başarısız', e);
      sanitize(); persist(true);
    }
    if (s) samples.push(s);
    persist(false);
    subs.forEach(f => { try { f({ sample: s, state: st }); } catch (e) { console.error(e); } });
  }

  const API = {
    start() {
      if (!st) load();
      if (!timer) timer = setInterval(tick, 1000);
      if (g.addEventListener) { g.addEventListener('pagehide', () => persist(true)); g.addEventListener('visibilitychange', () => { if (g.document && g.document.visibilityState === 'hidden') persist(true); }); }
    },
    stop() { clearInterval(timer); timer = null; persist(true); },
    subscribe(f) { subs.push(f); },
    get state() { return st; },
    get samples() { return samples; },
    get pauseNote() { return sessionPauseNote; },
    get lastError() { return lastError; },
    now() { return { sim: st.simMs, real: Date.now(), sessionId: st.sessionId, rate: st.rate }; },
    sensors: SENSORS, base: BASE, scenarios: SCENARIOS,

    runScenario(id, opts) {
      if (!SCENARIOS[id]) return false; // bilinmeyen senaryo: mevcut durum korunur
      st.mode = 'scenario'; st.scenario = id; st.recovering = false;
      st.failSensor = id === 'sensor' ? (opts && opts.sensor) || 'cabin_ppco2' : null;
      log('scenario', { id, sensor: st.failSensor }); persist(true);
      return true;
    },
    startRecovery() { st.recovering = true; st.failSensor = null; log('recovery_start'); persist(true); },
    setRate(rate) { if (rate === st.rate) return; st.rate = rate; log('rate', { rate }); persist(true); },
    setManual(targets) {
      st.mode = 'manual'; st.recovering = false; st.failSensor = null;
      Object.keys(targets).forEach(k => { if (typeof targets[k] === 'number' && isFinite(targets[k])) st.manualTargets[k] = targets[k]; });
      log('manual', { targets: Object.assign({}, st.manualTargets) }); persist(true);
    },
    reset() { const rate = st.rate; const old = st.sessionId; newSession(rate); return old; },
  };
  g.CM_SIM = API;
  // Veri kaynağı arayüzü: arayüz yalnızca bunu kullanır.
  g.CM_SOURCE = { start: API.start, subscribe: API.subscribe, now: API.now, get samples() { return API.samples; }, get session() { return API.state; } };
})(typeof window !== 'undefined' ? window : globalThis);
