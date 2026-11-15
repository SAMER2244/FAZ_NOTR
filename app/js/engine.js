/*
 * Yerel kural motoru — bildirim değerlendirmesi.
 * Saf fonksiyonlar: aynı bildirim verisi + aynı kurallar => aynı sonuç. Senaryo adı hiçbir yerde kullanılmaz.
 */
(function (g) {
  const REF = () => g.CM_REFERENCE;
  // Dil katmanı (varsa): içerik ve arayüz metinleri seçili dilde döner; yoksa Türkçe kaynak metin
  const I18 = () => g.CM_I18N;
  const C = (path, tr) => (I18() ? I18().c(path, tr) : tr);
  const U = (key, tr) => { const i = I18(); if (!i) return tr; const v = i.S[key]; return v === undefined ? tr : v; };
  const loc = () => (I18() ? I18().locale() : 'tr-TR');
  const RULES = () => g.CM_RULES;

  const PERSONAL_IDS = ['spo2', 'resp_rate', 'pulse', 'bp', 'glucose', 'body_temp'];
  const CABIN_IDS = ['cabin_pressure', 'cabin_ppo2', 'cabin_ppco2'];
  const LOG_IDS = ['log_sleep', 'log_fluid', 'log_meal'];
  const LOG_QUESTIONS = { log_sleep: ['c_sleep_short', 'c_sleep_restful', 'c_sleep_hours'], log_fluid: ['c_fluid_low'], log_meal: ['c_last_meal_h'] };
  const GROUP_ORDER = { triage: 0, state: 1, assoc: 2, context: 3 };
  const LEVEL_RANK = { urgent: 0, warn: 1, invalid: 2, out: 3, check: 4, info: 5, in: 6 };

  // Arayüzde kaynak adı görünmesin: bu adları içeren cümleler kullanıcı metninden çıkarılır.
  const SOURCE_NAMES = /\b(NASA|NHS|CDC|AHA|NIDDK|MedlinePlus|FDA|Merck|Mayo|NIOSH|NHLBI|NINDS|ADA|RCUK|ERC|Resuscitation Council|Blood Pressure UK|Kızılhaç|Red Cross|ISS)\b|https?:\/\//;

  function splitSentences(text) {
    return String(text || '').split(/(?<=\.)\s+(?=[A-ZÇĞİÖŞÜ≤<>0-9])/).map(s => s.trim()).filter(Boolean);
  }
  function sanitize(text) {
    return splitSentences(text).filter(s => !SOURCE_NAMES.test(s)).join(' ');
  }

  let _index = null;
  function index() {
    if (_index && _index.ref === REF()) return _index;
    const ref = REF();
    const sym = {}; ref.symptoms.forEach(s => { sym[s.id] = s; });
    const links = {}; const factors = {};
    ref.symptoms.forEach(s => { s.links.forEach(l => { links[l.id] = Object.assign({ symptom: s.id }, l); });
                                s.factors.forEach(f => { factors[f.id] = Object.assign({ symptom: s.id }, f); }); });
    const common = {}; ref.commonSteps.forEach(c => { common[c.id] = c; });
    const personal = {}; ref.personal.forEach(p => { personal[p.id] = p; });
    const pcommon = {}; ref.personalCommon.forEach(p => { pcommon[p.id] = p; });
    const decision = {}; ref.decisionRules.forEach(d => { decision[d.id] = d; });
    _index = { ref, sym, links, factors, common, personal, pcommon, decision };
    return _index;
  }

  /* Bir kaynak referansının tam metni (iç denetim ve testler için). */
  function sourceText(refStr) {
    const ix = index(); const p = refStr.split(':');
    switch (p[0]) {
      case 'card': return ix.sym[p[1]] && ix.sym[p[1]].card[p[2]].text;
      case 'common': return ix.common[p[1]] && (p[2] === 'next' ? ix.common[p[1]].next : p[2] === 'first' ? ix.common[p[1]].first : ix.common[p[1]].first + ' ' + ix.common[p[1]].next);
      case 'personal': return ix.personal[p[1]] && (p[2] === 'app' ? ix.personal[p[1]].app : ix.personal[p[1]].info);
      case 'pcommon': return ix.pcommon[p[1]] && (p[2] === 'app' ? ix.pcommon[p[1]].app : ix.pcommon[p[1]].info);
      case 'link': { const l = ix.links[p[1]]; return l && [l.when, l.cardEffect].join(' '); }
      case 'factor': { const f = ix.factors[p[1]]; return f && [f.cause, f.interpretation].join(' '); }
      case 'decision': { const d = ix.decision[p[1]]; return d && [d.condition, d.behaviour, d.limit].join(' '); }
      case 'md': return null; // Markdown kaynak: test dosyayı ayrıca okur
      default: return null;
    }
  }

  /* Adım referansını kullanıcıya gösterilecek cümlelere çevirir. */
  function resolveSteps(spec) {
    if (typeof spec === 'object') return [{ ref: spec.ref, key: spec.ref + '#' + spec.t, text: C(['steps', spec.ref + '#' + spec.t], spec.t) }];
    const p = spec.split(':');
    let text = sourceText(p.slice(0, 3).join(':'));
    if (text == null) return [];
    const sentences = splitSentences(text);
    let pick = sentences.map((t, i) => ({ t, i: i + 1 }));
    if (p[3]) {
      const [a, b] = p[3].split('-').map(Number);
      pick = pick.filter(x => x.i >= a && x.i <= (b || a));
    }
    return pick.filter(x => !SOURCE_NAMES.test(x.t)).map(x => { const key = p.slice(0, 3).join(':') + ':' + x.i; return { ref: key, key, text: C(['steps', key], x.t) }; });
  }

  /* ---------- Üç değerli mantık: true / false / 'unknown' (emin değilim) / null (yanıt bekleniyor) ---------- */
  function evalExpr(expr, ans) {
    if (!expr) return true;
    if (expr.all) {
      let unknown = false, pending = false;
      for (const e of expr.all) { const r = evalExpr(e, ans); if (r === false) return false; if (r === 'unknown') unknown = true; if (r === null) pending = true; }
      return pending ? null : unknown ? 'unknown' : true;
    }
    if (expr.any) {
      let unknown = false, pending = false;
      for (const e of expr.any) { const r = evalExpr(e, ans); if (r === true) return true; if (r === 'unknown') unknown = true; if (r === null) pending = true; }
      return unknown ? 'unknown' : pending ? null : false;
    }
    if (expr.q) {
      const a = ans[expr.q];
      if (a === undefined || a === null) return null;
      const v = typeof a === 'object' ? a.v : a;
      if (expr.in.includes(v)) return true;
      if (v === 'unsure' || v === 'unknown') return 'unknown';
      return false;
    }
    return true;
  }

  /* Kayıtlı yanıtlar + çıkarımlar (impliedBy / impliedByCard). Çıkarım yalnızca "evet" üretir. */
  function effectiveAnswers(report, activeIds) {
    const Q = RULES().questions; const out = {};
    Object.keys(report.answers || {}).forEach(k => { out[k] = report.answers[k].v; });
    Object.keys(Q).forEach(id => {
      const q = Q[id];
      if (out[id] !== undefined) return;
      if (q.impliedBy && q.impliedBy.some(c => out[c.q] === c.eq)) out[id] = 'yes';
      else if (q.impliedByCard && activeIds && activeIds.includes(q.impliedByCard)) out[id] = 'yes';
    });
    return out;
  }
  function isImplied(qid, report, activeIds) {
    const q = RULES().questions[qid];
    if (report.answers && report.answers[qid]) return false;
    const raw = {}; Object.keys(report.answers || {}).forEach(k => { raw[k] = report.answers[k].v; });
    return !!((q.impliedBy && q.impliedBy.some(c => raw[c.q] === c.eq)) || (q.impliedByCard && activeIds.includes(q.impliedByCard)));
  }

  function escApplies(esc, active) {
    if (!esc.card) return true;
    const cards = Array.isArray(esc.card) ? esc.card : [esc.card];
    return cards.some(c => active.includes(c));
  }

  /* ---------- Ölçüm değerlendirmesi ---------- */
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function testVital(t, m) {
    if (t.always) return true;
    if (t.all) return t.all.every(x => testVital(x, m));
    if (t.any) return t.any.some(x => testVital(x, m));
    if (t.not) return !testVital(t.not, m);
    if (t.ctx) return m.ctx === t.ctx;
    if (t.ctxNot) return m.ctx !== t.ctxNot;
    if (t.deviceFlag) return !!m.deviceFlag;
    if (m.deviceFlag) return false;
    const v = num(m.values[t.f]);
    if (v === null) return false;
    switch (t.op) { case '<': return v < t.val; case '<=': return v <= t.val; case '>': return v > t.val; case '>=': return v >= t.val; case '==': return v === t.val; }
    return false;
  }

  function measurementsOf(report, measure) {
    return (report.measurements || []).filter(m => m.measure === measure && !m.invalidated);
  }
  function latestValid(report, measure) {
    const list = measurementsOf(report, measure).filter(m => !m.cant);
    return list.length ? list[list.length - 1] : null;
  }

  function evaluateVitals(report, ans) {
    const R = RULES(); const out = {}; const followups = new Set();
    PERSONAL_IDS.forEach(mid => {
      const all = measurementsOf(report, mid);
      if (!all.length) return;
      const last = all[all.length - 1];
      const entry = { measure: mid, count: all.length, last, matches: [], level: null, notes: [] };
      if (last.cant) { entry.level = 'check'; entry.cant = true; out[mid] = entry; return; }
      R.vitalRules.filter(r => r.measure === mid).forEach(r => {
        if (!testVital(r.test, last)) return;
        const match = { rule: r, escalated: false };
        if (r.followup) r.followup.forEach(q => followups.add(q));
        if (r.escalateIf) { const e = evalExpr(r.escalateIf, ans); match.escalated = e === true; match.escalationUnknown = e === 'unknown'; }
        entry.matches.push(match);
      });
      // N05: dinlenmede tekrarlanan ölçüm hâlâ referans dışı
      if (mid === 'pulse') {
        const rest = all.filter(m => !m.cant && m.ctx === 'rest');
        if (rest.length >= 2) {
          const out2 = rest.slice(-2).every(m => m.values.v < 60 || m.values.v > 100);
          if (out2) entry.notes.push({ level: 'warn', text: U('engPulseRepeat', 'Dinlenmede tekrar ölçümde de referans dışında: izlem sürüyor. Otomatik ritim tanısı üretilmez.'), src: 'personal:N05:app' });
        }
      }
      // R02: artan solunum hızı
      if (mid === 'resp_rate') {
        const vals = all.filter(m => !m.cant);
        if (vals.length >= 2 && vals[vals.length - 1].values.v > vals[vals.length - 2].values.v)
          entry.notes.push({ level: 'warn', text: U('engRespRising', 'Solunum hızı önceki sayıma göre artmış. Ekip arkadaşı yanıtı, solunum çabasını ve hazır SpO₂ değerini değerlendirsin.'), src: 'personal:R02:app' });
      }
      const levels = entry.matches.map(m => m.escalated ? 'urgent' : m.rule.level).concat(entry.notes.map(n => n.level)).filter(Boolean);
      entry.level = levels.sort((a, b) => LEVEL_RANK[a] - LEVEL_RANK[b])[0] || 'info';
      out[mid] = entry;
    });
    return { vitals: out, followups: [...followups] };
  }

  /* ---------- Ana değerlendirme ---------- */
  function evaluate(report) {
    const R = RULES(); const ix = index();
    const selected = (report.symptoms || []).filter(id => ix.sym[id]);
    let active = selected.slice();
    const addedBy = {};
    let ans = effectiveAnswers(report, active);

    // 1) Kart kümesini sabit noktaya kadar genişlet
    for (let iter = 0; iter < 10; iter++) {
      let changed = false;
      R.escalations.forEach(e => {
        if (!escApplies(e, active)) return;
        if (evalExpr(e.when, ans) !== true) return;
        const adds = [];
        if (e.add) adds.push(e.add);
        if (e.addFrom) Object.keys(e.addFrom).forEach(q => { if (ans[q] === 'yes') adds.push(e.addFrom[q]); });
        adds.forEach(c => { if (!active.includes(c)) { active.push(c); changed = true; } (addedBy[c] = addedBy[c] || []).push(e.id); });
      });
      ans = effectiveAnswers(report, active);
      if (!changed) break;
    }

    // 2) Ölçüm değerlendirmesi (takip sorularını üretir)
    const { vitals, followups } = evaluateVitals(report, ans);

    // 3) Gerekli sorular
    const needed = new Set(['t_alarm', 't_unresponsive', 't_consciousness', 't_breathing']);
    active.forEach(c => (R.cardQuestions[c] || []).forEach(q => needed.add(q)));
    const cardNeeded = new Set(needed);
    active.forEach(c => ix.sym[c].links.forEach(l => l.measures.forEach(m => { if (LOG_QUESTIONS[m]) LOG_QUESTIONS[m].forEach(q => cardNeeded.add(q)); })));
    // Ölçüm kuralının istediği takip soruları (ör. düşük glukozda uyanıklık/yutma)
    followups.forEach(q => needed.add(q));
    // Günlük kayıt bağlantıları (Ölçüm haritası) → bağlam soruları
    active.forEach(c => ix.sym[c].links.forEach(l => l.measures.forEach(m => { if (LOG_QUESTIONS[m]) LOG_QUESTIONS[m].forEach(q => needed.add(q)); })));
    // Bayılma kartı yalnızca yanıtsız kişi varsa solunum sorusunu sorar
    if (ans.t_unresponsive !== 'yes' && ans.t_unresponsive !== 'unsure') needed.delete('q_breathing');
    const neededList = [...needed].filter(q => R.questions[q] && !isImplied(q, report, active))
      .sort((a, b) => GROUP_ORDER[R.questions[a].group] - GROUP_ORDER[R.questions[b].group]);
    const pending = neededList.filter(q => !(report.answers && report.answers[q]));

    // 4) Yükseltme öğeleri
    const items = [];
    R.escalations.forEach(e => {
      if (!escApplies(e, active)) return;
      const r = evalExpr(e.when, ans);
      if (r === true || (r === 'unknown' && (e.level === 'urgent' || e.level === 'priority'))) {
        let steps = [];
        if (e.showAddedFirst && e.addFrom) Object.keys(e.addFrom).forEach(q => { if (ans[q] === 'yes') steps = steps.concat(resolveSteps('card:' + e.addFrom[q] + ':first')); });
        e.show.forEach(s => { steps = steps.concat(resolveSteps(s)); });
        items.push({ key: 'esc:' + e.id, kind: 'escalation', ruleId: e.id, level: r === true ? e.level : 'check', confirmed: r === true,
          title: C(['escalations', e.id], e.title), steps, reasons: reasonsFor(e.when, ans) });
      }
    });

    // 5) Ölçüm kurallarından öğeler
    Object.values(vitals).forEach(v => {
      v.matches.forEach(m => {
        const r = m.rule; if (r.silent) return;
        if (r.level === 'urgent' || r.level === 'warn' || m.escalated || m.escalationUnknown) {
          let steps = [{ ref: 'vital:' + r.id, key: 'vital:' + r.id + ':text', text: C(['vitals', r.id, 'text'], r.text) }];
          (r.show || []).forEach(s => { steps = steps.concat(resolveSteps(s)); });
          if (m.escalated) (r.escalateShow || []).forEach(s => { steps = steps.concat(resolveSteps(s)); });
          items.push({ key: 'vital:' + r.id + ':' + v.last.id, kind: 'vital', ruleId: r.id, measure: v.measure,
            level: m.escalated ? 'urgent' : m.escalationUnknown ? 'check' : r.level, confirmed: true,
            title: C(['vitals', r.id, 'label'], r.label) + (m.escalated ? U('engSeriousSuffix', ' ve ciddi belirti') : ''), steps,
            reasons: [describeMeasurement(v.last)].concat(m.escalated || m.escalationUnknown ? reasonsFor(r.escalateIf, ans) : []) });
        }
      });
    });

    // 6) Düşük glukoz (Kişisel ölçümler G02–G04; AHA 2024 §6.7 ayrımı):
    //    - Ağızdan glukoz uygunluğu YALNIZCA güncel uyanıklık + güvenli yutma yanıtına bağlıdır.
    //    - "10 dakikada düzelme yok" ayrı bir tırmanma nedenidir; yutma yanıtını değiştirmez, ağızdan yasak üretmez.
    const glu = vitals.glucose;
    const gluLow = glu && glu.matches.some(m => m.rule.id === 'G02' || m.rule.id === 'G09');
    const oralExpr = { all: [{ q: 'q_awake', in: ['yes'] }, { q: 'q_swallow', in: ['yes'] }] };
    const oral = evalExpr(oralExpr, ans); // true: uygun · false: uygun değil · 'unknown'/null: doğrulanmadı
    let glucoseAid = null;
    const mkGlu = (id, level, measurementId, extraReasons) => {
      const def = R.glucoseAid[id];
      items.push({ key: 'glu:' + id + ':' + (measurementId || 'report'), kind: 'glucose', ruleId: id, measure: 'glucose', measurementId,
        level, confirmed: level !== 'check',
        title: C(['glucose', id, 'title'], def.title),
        steps: def.steps.map((t, i) => ({ ref: 'glu:' + id, key: 'glu:' + id + ':' + i, text: C(['glucose', id, 'steps', i], t) })),
        doneReminders: id === 'G03' ? def.reminders : null,
        reasons: extraReasons });
    };
    if (gluLow) {
      const severe = glu.matches.some(m => m.rule.id === 'G09');
      const why = [describeMeasurement(glu.last)].concat(reasonsFor(oralExpr, ans, true));
      if (oral === true) glucoseAid = { id: 'G03', level: severe ? 'urgent' : 'warn' };
      else if (oral === false) glucoseAid = { id: 'G04', level: 'urgent' };
      else glucoseAid = { id: 'G_VERIFY', level: 'check' }; // doğrulanmadı: ağızdan adım açılmaz, "hayır" da sayılmaz
      mkGlu(glucoseAid.id, glucoseAid.level, glu.last.id, why);
    }
    // Tırmanma: glukoz sonrası 10 dakikada düzelme yok. Ölçüm kimliğine bağlı değildir; yeni bir sayı girmek bunu sessizce kaldırmaz.
    const noImp = (report.reminders || []).filter(x => x.ruleKey === 'glu_10' && x.response === 'no');
    if (noImp.length) {
      const last = noImp[noImp.length - 1];
      mkGlu('G_NOIMP', 'urgent', null, [U('engNoImprovement', '10 dakika içinde düzelme bildirilmedi')]);
      items[items.length - 1].key = 'glu:G_NOIMP:' + last.id;
      items[items.length - 1].since = { tReal: last.doneReal || null };
    }
    // Ağızdan alım engeli: uyanık değil veya güvenle yutamıyor (T03, kart: «Güvenle yutamayana ağızdan bir şey verme»)
    const oralBlocked = ans.q_awake === 'no' || ans.q_swallow === 'no';
    // Doğrulanmamış: «emin değilim» ya da düşük glukozda uygunluk henüz cevaplanmadı (G_VERIFY). Cevapsız soru «evet» sayılmaz.
    const oralUnverified = !oralBlocked && (ans.q_awake === 'unsure' || ans.q_swallow === 'unsure' || (!!glucoseAid && glucoseAid.id === 'G_VERIFY'));

    // Düşük glukoz adımı oluştuysa "uyanıklık/yutma kontrol edilir" öğesi onun içinde karşılanır
    if (glucoseAid) for (let i = items.length - 1; i >= 0; i--) if (items[i].kind === 'vital' && items[i].ruleId === 'G02') items.splice(i, 1);
    // Aynı adım birden çok öğede görünmesin (ilk görünen yerde kalır)
    items.sort((a, b) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level]);
    const seen = new Set();
    items.forEach(it => { it.steps = it.steps.filter(s => { if (seen.has(s.key)) return false; seen.add(s.key); return true; }); });

    // 7) Kart adımları (koşullara göre etiketli)
    const cards = active.map(id => {
      const s = ix.sym[id];
      const mk = (part) => resolveSteps('card:' + id + ':' + part).map(st => {
        const cond = R.stepConditions[st.ref];
        const r = cond ? evalExpr(cond, ans) : true;
        let c = r === true ? 'applies' : r === false ? 'not_applicable' : 'unverified';
        // Ağızdan sıvı/yiyecek adımları: uyanık değil veya güvenle yutamıyorsa uygulanmaz; bilinmiyorsa doğrulanmamış
        if ((R.oralSteps || []).includes(st.ref)) { if (oralBlocked) c = 'not_applicable'; else if (oralUnverified && c === 'applies') c = 'unverified'; }
        return Object.assign({}, st, { cond: c, conditional: !!cond || (R.oralSteps || []).includes(st.ref), oral: (R.oralSteps || []).includes(st.ref) });
      });
      const urgentHere = items.some(i => i.level === 'urgent' && i.confirmed);
      return { id, name: C(['symptoms', id], s.name), origin: selected.includes(id) ? 'selected' : 'added', addedBy: addedBy[id] || [], first: mk('first'), next: mk('next'), anyUrgent: urgentHere };
    });

    // 8) İstenecek kişisel ölçümler (Ölçüm haritası)
    const measureReasons = {};
    active.forEach(c => ix.sym[c].links.forEach(l => {
      const gate = R.linkGates[l.id];
      const gr = gate ? evalExpr(gate.any ? gate : { q: gate.q, in: gate.in }, ans) : true;
      l.measures.forEach(m => {
        if (!PERSONAL_IDS.includes(m)) return;
        if (gr !== true) return;
        (measureReasons[m] = measureReasons[m] || []).push({ card: C(['symptoms', c], ix.sym[c].name), when: C(['links', l.id, 'when'], sanitize(l.when)), role: l.role, why: whyText(c, m, l) });
      });
    }));
    // Takip soruları: ölçüm kuralının istediği ek ölçüm yok; düşük glukozda tekrar ölçüm hatırlatmayla gelir
    const neededMeasures = R.measureOrder.filter(m => measureReasons[m]).map(m => ({ id: m, reasons: measureReasons[m] }));

    // 9) Kabin bağlamı — yalnızca otomatik kabin verisi; soru veya kişisel ölçüm eklemez.
    //    M (Ölçüm haritası) bağlantıları + B (Belirti ve ölçüm) dosyasındaki kabin ilişkileri "araştırma notu" olarak (neden göstermez).
    const cabinLinks = [];
    active.forEach(c => {
      const fromM = new Set();
      ix.sym[c].links.forEach(l => l.measures.forEach(m => {
        if (CABIN_IDS.includes(m)) { fromM.add(m); cabinLinks.push({ measure: m, source: 'M', card: C(['symptoms', c], ix.sym[c].name), when: C(['links', l.id, 'when'], sanitize(l.when)), effect: C(['links', l.id, 'effect'], sanitize(l.cardEffect)), role: l.role }); }
      }));
      ix.sym[c].factors.forEach(f => f.measures.filter(m => CABIN_IDS.includes(m) && !fromM.has(m)).forEach(m => {
        if (cabinLinks.some(x => x.source === 'B' && x.factorId === f.id && x.measure === m)) return;
        cabinLinks.push({ measure: m, source: 'B', factorId: f.id, card: C(['symptoms', c], ix.sym[c].name), when: '',
          effect: C(['factors', f.id, 'cause'], f.cause) + ': ' + C(['factors', f.id, 'interp'], sanitize(f.interpretation)), role: f.role });
      }));
    });

    // 10) Hatırlatma önerileri (ölçüm kurallarından)
    const reminderProposals = [];
    const anyUrgent = items.some(i => i.level === 'urgent' && i.confirmed);
    Object.values(vitals).forEach(v => v.matches.forEach(m => {
      const rm = m.rule.reminder; if (!rm) return;
      if (rm.onlyFirst && v.count > 1) return;
      if (rm.noUrgent && anyUrgent) return;
      if (m.rule.id === 'P05' && m.escalated) return; // ciddi belirti varsa tekrar ölçüm beklenmez
      reminderProposals.push({ key: 'rem:' + m.rule.id + ':' + v.last.id, ruleKey: m.rule.id, kind: rm.kind, measure: rm.measure, afterMin: rm.afterMin, text: rm.text, measurementId: v.last.id });
    }));

    // 11) Değerlendirilemeyenler
    const notEvaluable = [];
    if (report.uncovered) notEvaluable.push(U('engUncovered', 'Listede olmayan belirti için tanımlı bir kart veya kural yok; bu belirti değerlendirilmedi.'));
    Object.values(vitals).forEach(v => { if (v.cant) notEvaluable.push(U('engCantMeasure', '{m} ölçülemedi; bu ölçüme bağlı kurallar değerlendirilemedi.').replace('{m}', C(['measures', v.measure, 'name'], R.measures[v.measure].name))); });
    if (glu && glu.last.unitOriginal === 'mmol/L') { /* dönüşüm açıkça gösterilir */ }

    const urgent = items.filter(i => i.level === 'urgent' && i.confirmed);
    const checks = items.filter(i => i.level === 'check');
    const priority = items.filter(i => !urgent.includes(i) && !checks.includes(i));

    return {
      rulesVersion: R.version, refVersion: ix.ref.version,
      active, selected, addedBy, answers: ans,
      neededQuestions: neededList, pendingQuestions: pending,
      followupOnly: neededList.filter(q => !cardNeeded.has(q)),
      followupByMeasure: Object.fromEntries(Object.values(vitals).map(v => [v.measure, [...new Set(v.matches.flatMap(m => m.rule.followup || []))].filter(q => neededList.includes(q) && !cardNeeded.has(q))])),
      neededMeasures, vitals, items, urgent, checks, priority, cards, cabinLinks, reminderProposals, notEvaluable, oralBlocked, oralUnverified, glucoseAid,
      signature: signature(urgent.concat(checks, priority), active),
    };
  }

  function signature(items, active) {
    return active.join(',') + '|' + items.map(i => i.key + '/' + i.level).join(',');
  }

  function whyText(card, measure, link) {
    const ix = index();
    const f = ix.sym[card].factors.find(x => x.measures.includes(measure));
    const parts = [];
    if (f) { const cause = C(['factors', f.id, 'cause'], f.cause); parts.push(U('engPossibleCause', 'Olası etken: ') + cause.charAt(0).toLocaleLowerCase(loc()) + cause.slice(1) + '. ' + C(['factors', f.id, 'interp'], sanitize(f.interpretation))); }
    else parts.push(C(['links', link.id, 'effect'], sanitize(link.cardEffect)));
    return parts.filter(Boolean).join(' ');
  }

  const LABEL_TR = { yes: 'Evet', no: 'Hayır', unsure: 'Emin değilim', gasping: 'Yalnızca düzensiz iç çekmeler', unknown: 'Bilinmiyor' };
  const LABEL_KEY = { yes: 'yes', no: 'no', unsure: 'unsure', gasping: 'optGasping', unknown: 'unknownLabel' };
  const label = v => (LABEL_KEY[v] ? U(LABEL_KEY[v], LABEL_TR[v]) : v);
  function reasonsFor(expr, ans, includeFalse) {
    const Q = RULES().questions; const out = [];
    (function walk(e) {
      if (!e) return;
      if (e.all) return e.all.forEach(walk);
      if (e.any) return e.any.forEach(walk);
      if (e.q) {
        const v = ans[e.q];
        const qt = C(['questions', e.q, 'text'], Q[e.q].text);
        if (v === undefined) { if (includeFalse) out.push(qt + ' → ' + U('engNoAnswer', 'yanıt yok')); return; }
        if (e.in.includes(v) || v === 'unsure' || includeFalse) out.push(qt + ' → ' + label(v));
      }
    })(expr);
    return out;
  }

  function fmtNum(v, decimals) {
    if (v === null || v === undefined || !isFinite(v)) return '—';
    const d = decimals === undefined ? (Number.isInteger(v) ? 0 : 1) : decimals;
    return v.toLocaleString(loc(), { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function describeMeasurement(m) {
    const R = RULES(); const def = R.measures[m.measure];
    const name = C(['measures', m.measure, 'name'], def.name);
    const unit = u => (I18() ? I18().unit(u) : u);
    if (m.cant) return name + ': ' + U('engCantShort', 'ölçülemedi');
    if (m.deviceFlag) return name + ': ' + U('engDeviceShowed', 'cihaz "{f}" gösterdi').replace('{f}', m.deviceFlag);
    if (m.measure === 'bp') return name + ': ' + m.values.sys + '/' + m.values.dia + ' mmHg';
    let s = name + ': ' + fmtNum(m.values.v) + ' ' + unit(def.fields[0].unit);
    if (m.measure === 'glucose' && m.unitOriginal === 'mmol/L') s = name + ': ' + fmtNum(m.valueOriginal) + ' mmol/L (≈ ' + fmtNum(m.values.mgdl, 0) + ' mg/dL)';
    return s;
  }

  /* Türkçe ondalık girişini sayıya çevir: "37,5" → 37.5. Biçim kontrolü, değer yargısı değildir. */
  function parseTrNumber(str, allowDecimals) {
    if (str === null || str === undefined) return { ok: false, error: 'empty' };
    const s = String(str).trim();
    if (!s) return { ok: false, error: 'empty' };
    const re = allowDecimals ? /^\d{1,4}([.,]\d{1,2})?$/ : /^\d{1,4}$/;
    if (!re.test(s)) return { ok: false, error: allowDecimals ? 'format_decimal' : 'format_int' };
    return { ok: true, value: Number(s.replace(',', '.')) };
  }

  g.CM_ENGINE = { evaluate, evalExpr, resolveSteps, splitSentences, sanitize, sourceText, parseTrNumber, describeMeasurement, fmtNum,
    PERSONAL_IDS, LEVEL_RANK, SOURCE_NAMES, index, effectiveAnswers };
})(typeof window !== 'undefined' ? window : globalThis);
