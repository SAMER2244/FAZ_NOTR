/* Kabin ve Sağlık — arayüz. Kural mantığı engine.js / cabin.js içindedir; burada yalnızca gösterim ve kayıt vardır. */
(function () {
  'use strict';
  const I = window.CM_I18N, S = I.S, R = window.CM_RULES, E = window.CM_ENGINE, C = window.CM_CABIN;
  const ST = window.CM_STORE, SRC = window.CM_SOURCE, SIM = window.CM_SIM, REF = window.CM_REFERENCE;

  /* ================= Tema (açık / koyu) =================
     Seçim yoksa sistem ayarı izlenir; seçim yerel olarak saklanır (cm1.theme). */
  const THEME_KEY = 'cm1.theme';
  function storedTheme() { try { const v = JSON.parse(localStorage.getItem(THEME_KEY)); return v === 'light' || v === 'dark' ? v : null; } catch (e) { return null; } }
  function effectiveTheme() {
    const t = storedTheme(); if (t) return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function applyTheme() { const t = storedTheme(); if (t) document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme'); }
  applyTheme(); // ilk çizimden önce uygula (yanıp sönmeyi azaltır)

  /* ================= Yardımcılar ================= */
  // append/replaceChildren: null/false/dizi güvenli (koşullu öğeler için)
  ['append', 'replaceChildren'].forEach(fn => {
    const orig = Element.prototype[fn];
    Element.prototype[fn] = function (...k) { return orig.apply(this, k.flat(Infinity).filter(x => x !== null && x !== undefined && x !== false)); };
  });
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    if (props) for (const k in props) {
      const v = props[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'style') el.style.cssText = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    kids.flat(Infinity).forEach(c => { if (c === null || c === undefined || c === false) return; el.append(c.nodeType ? c : document.createTextNode(String(c))); });
    return el;
  }
  const ICONS = window.CM_ICONS;
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('fill', 'none'); svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2'); svg.setAttribute('stroke-linecap', 'round'); svg.setAttribute('stroke-linejoin', 'round'); svg.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', ICONS[name] || ICONS.info); svg.append(p);
    return svg;
  }
  const tpl = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o[k] !== undefined ? o[k] : ''));
  const fmtNum = (v, d) => (v === null || v === undefined || !isFinite(v)) ? '—' : Number(v).toLocaleString(I.locale(), { minimumFractionDigits: d, maximumFractionDigits: d });
  const clock = ms => ms ? new Date(ms).toLocaleTimeString(I.locale(), { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';
  const dateTime = ms => ms ? new Date(ms).toLocaleString(I.locale(), { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
  function simClock(ms) {
    if (ms === null || ms === undefined) return '—';
    const t = Math.floor(ms / 1000), hh = Math.floor(t / 3600), mm = Math.floor(t % 3600 / 60), ss = t % 60;
    return [hh, mm, ss].map(x => String(x).padStart(2, '0')).join(':');
  }
  const symById = Object.fromEntries(REF.symptoms.map(s => [s.id, s]));
  const QL_KEYS = { yes: 'yes', no: 'no', unsure: 'unsure', gasping: 'optGasping', unknown: 'dontRemember' };
  const qLabel = new Proxy({}, { get: (_, v) => (QL_KEYS[v] ? S[QL_KEYS[v]] : undefined) });

  /* ---- Görüntüleme yardımcıları: seçili dilde çevrilmiş kopyalar (kural verisi değişmez) ---- */
  const SN = id => I.sym(id, symById[id].name);
  const CM = id => { const m = R.cabin.measures[id]; return Object.assign({}, m, { name: I.c(['cabin', id, 'name'], m.name), what: I.c(['cabin', id, 'what'], m.what), note: I.c(['cabin', id, 'note'], m.note) }); };
  const MD = mid => {
    const m = R.measures[mid]; if (!m) return m;
    return Object.assign({}, m, {
      name: I.c(['measures', mid, 'name'], m.name), short: I.c(['measures', mid, 'short'], m.short), unit: I.unit(m.unit),
      fields: m.fields.map(f => Object.assign({}, f, { label: I.c(['measures', mid, 'fields', f.key], f.label), unit: I.unit(f.unit) })),
      ctx: m.ctx ? Object.assign({}, m.ctx, { label: I.c(['measures', mid, 'ctxLabel'], m.ctx.label), options: m.ctx.options.map(o => Object.assign({}, o, { label: I.c(['measures', mid, 'ctx', o.v], o.label) })) }) : m.ctx,
      interpret: m.interpret.map((t, i) => I.c(['measures', mid, 'interpret', i], t)),
      deviceFlags: m.deviceFlags ? m.deviceFlags.map(f => Object.assign({}, f, { label: I.c(['measures', mid, 'flags', f.v], f.label) })) : m.deviceFlags,
    });
  };
  const QD = qid => {
    const q = R.questions[qid]; if (!q) return q;
    return Object.assign({}, q, { text: I.q(qid, q.text), unit: q.unit ? I.c(['questions', qid, 'unit'], q.unit) : q.unit,
      options: q.options ? q.options.map(o => Object.assign({}, o, { label: I.opt(qid, o.v, o.label) })) : q.options });
  };
  const VL = rule => I.c(['vitals', rule.id, 'label'], rule.label);
  const RT = x => I.c(['reminders', x.ruleKey], x.text);
  const endReasonText = a => { const k = a.endReasonKey || C.reasonKey(a.endReason); return (k && S[k]) || a.endReason; };
  /* Kayıtlı adım/öğe metinlerini anahtarına göre seçili dilde göster (kayıt Türkçe saklanır) */
  function stepTextByKey(key, fb) {
    let m;
    if ((m = key.match(/^vital:([^:]+):text$/))) { const r = R.vitalRules.find(x => x.id === m[1]); return r ? I.c(['vitals', r.id, 'text'], r.text) : fb; }
    if ((m = key.match(/^glu:(G0\d):(\d+)$/))) return I.c(['glucose', m[1], 'steps', +m[2]], fb);
    return I.c(['steps', key], fb);
  }
  function itemTitleByKey(key, fb) {
    let m;
    if ((m = key.match(/^esc:(.+)$/))) return I.c(['escalations', m[1]], fb);
    if ((m = key.match(/^vital:([^:]+):/))) { const r = R.vitalRules.find(x => x.id === m[1]); return r ? VL(r) : fb; }
    if ((m = key.match(/^glu:(G0\d):/))) return I.c(['glucose', m[1], 'title'], fb);
    return fb;
  }

  /* ================= Uygulama durumu ================= */
  const app = {
    alerts: ST.get('alerts', []),
    assess: null,
    view: null,
    report: null,
    flowUi: {},
    lastAlertSig: '',
  };
  function now() { return SRC.now(); }

  /* ================= Kalıcı bantlar ================= */
  function bannerArea() {
    const box = document.getElementById('banners'); box.innerHTML = '';
    if (!ST.state.ok) box.append(h('div', { class: 'banner', role: 'alert' }, h('div', { class: 'bad' }, icon('alert'), S.saveFailed, ST.state.lastError ? h('span', { class: 'small' }, '(' + clock(ST.state.lastError.t) + ')') : null)));
    // Acil adımlar ekranında hatırlatmalar tek satıra iner: acil içerik ekranın üstünde kalır (hatırlatmalar silinmez)
    if (document.body.classList.contains('urgent-mode') && dueReminders().length) {
      box.append(h('div', { class: 'banner', role: 'status' }, h('div', { class: 'rem compact' }, icon('bell'), tpl(S.remCount, { n: dueReminders().length }))));
      return;
    }
    dueReminders().forEach(({ r, rem }) => {
      box.append(h('div', { class: 'banner', role: 'status' }, h('div', { class: 'rem' }, icon('bell'), h('span', null, S.reminderBanner + ': ' + RT(rem) + ' — ' + tpl(S.reportNo, { n: r.no })),
        h('span', { class: 'spacer' }),
        h('button', { class: 'btn sm primary', onclick: () => { location.hash = rem.kind === 'remeasure' ? '#/bildirim/' + r.id + '/olc/' + rem.measure : '#/kayit/' + r.id; } }, S.open))));
    });
  }

  /* ================= Üst çubuk ================= */
  function renderTop(active) {
    const top = document.getElementById('top'); top.innerHTML = '';
    const nav = [['#/', S.navHome, 'gauge', 'home'], ['#/kayitlar', S.navReports, 'list', 'reports'], ['#/simulator', S.navSim, 'sliders', 'sim']];
    top.append(h('div', { class: 'topbar-in' },
      h('div', { class: 'brand', title: S.appName }, h('div', { class: 'brand-mark' }, icon('sim')), h('span', { class: 'brand-name' }, S.appName)),
      h('nav', { class: 'nav', 'aria-label': S.mainMenu }, nav.map(([href, label, ic, key]) => h('a', { href, 'aria-label': label, 'aria-current': active === key ? 'page' : null }, icon(ic), h('span', null, label)))),
      (() => { const dark = effectiveTheme() === 'dark'; const label = dark ? S.themeToLight : S.themeToDark;
        return h('button', { class: 'theme-btn', 'aria-label': label, title: label, onclick: toggleTheme }, icon(dark ? 'sun' : 'moon')); })(),
      h('div', { class: 'lang', role: 'group', 'aria-label': S.langLabel }, [['tr', 'TR', 'Türkçe'], ['en', 'EN', 'English']].map(([l, t, full]) =>
        h('button', { class: 'lang-btn', lang: l, 'aria-pressed': I.lang === l ? 'true' : 'false', 'aria-label': full, title: full, onclick: () => setLanguage(l) }, t)))),
      h('div', { class: 'statusline', id: 'statusline' }));
    updateStatusLine();
  }
  function streamState() {
    if (!app.assess) return { cls: 'stale', text: S.streamStale, ic: 'off' };
    const rs = Object.values(app.assess.readings);
    const bad = rs.filter(r => r.status !== 'ok').length;
    if (bad === rs.length) return { cls: 'stale', text: S.streamStale, ic: 'off' };
    if (bad) return { cls: 'warn', text: S.streamPartial, ic: 'alert' };
    return { cls: 'ok', text: S.streamOk, ic: 'check' };
  }
  function updateStatusLine() {
    const el = document.getElementById('statusline'); if (!el) return;
    const n = now(); const ss = streamState(); const st = SRC.session;
    const lastReal = app.assess ? Math.max(0, ...Object.values(app.assess.readings).map(r => r.tReal || 0)) : 0;
    el.replaceChildren(
      h('span', { class: 'chip sim' }, icon('sim'), S.simData),
      h('span', { class: 'chip ' + ss.cls }, icon(ss.ic), ss.text),
      h('span', { class: 'chip plain num' }, icon('clock'), S.lastUpdate + ' ' + (lastReal ? clock(lastReal) : '—')),
      h('span', { class: 'chip plain num' }, S.simClock + ' ' + simClock(n.sim)),
      n.rate === 60 ? h('span', { class: 'chip x60' }, S.timeX60) : null,
      h('span', { class: 'chip plain sess' }, S.session + ' S-' + st.sessionNo));
  }

  /* ================= Ana ekran: kabin ================= */
  function cardStatus(id) {
    const r = app.assess.readings[id], m = CM(id);
    if (r.status === 'missing') return { cls: 'stale', text: S.stMissing, ic: 'off' };
    if (r.status === 'stale') return { cls: 'stale', text: S.stStale, ic: 'off' };
    if (m.rule === 'pio2') {
      const pi = app.assess.pio2; const cfg = R.cabin.pio2;
      if (pi.status !== 'ok') return { cls: 'stale', text: S.pio2NoCalc, ic: 'off' };
      if (pi.absLow) return { cls: 'urgent', text: tpl(S.pio2AbsLowShort, { v: cfg.absLow }), ic: 'alert' };
      if (pi.veryHigh || pi.high) return { cls: 'urgent', text: tpl(S.pio2HighShort, { v: pi.veryHigh ? cfg.highShortTerm : cfg.highIndefinite }), ic: 'alert' };
      if (pi.lowAvg) return { cls: 'urgent', text: tpl(S.pio2LowAvgShort, { v: cfg.lowAvg1h }), ic: 'alert' };
      return pi.target === 'inside' ? { cls: 'ok', text: tpl(S.pio2TargetIn, { a: cfg.target[0], b: cfg.target[1] }), ic: 'check' }
                                    : { cls: 'warn', text: tpl(S.pio2TargetOut, { a: cfg.target[0], b: cfg.target[1] }), ic: 'info' };
    }
    if (m.rule === 'range') {
      const lbl = rangeLabel(m);
      return app.assess.range[id] === 'inside' ? { cls: 'ok', text: S.rangeIn + ' (' + lbl + ')', ic: 'check' }
                                               : { cls: 'urgent', text: S.rangeOut + ' (' + lbl + ')', ic: 'alert' };
    }
    if (m.rule === 'comfort') {
      const c = app.assess.comfort[id];
      return c === 'inside' ? { cls: 'ok', text: S.comfortIn + ' (' + m.comfort.join('–') + ' ' + m.unit + ')', ic: 'check' }
                            : { cls: 'warn', text: S.comfortOut + ' (' + m.comfort.join('–') + ' ' + m.unit + ')', ic: 'info' };
    }
    if (m.rule === 'co2_hourly') {
      const a = app.assess.co2;
      if (!a.complete) return { cls: 'plain', text: a.coverageMin < 59.5 && SRC.session.simMs < 3600000 ? S.co2NotFull : tpl(S.co2Gap, { m: fmtNum(a.gapMin, 0) }), ic: 'clock' };
      return a.exceeds ? { cls: 'urgent', text: S.co2Over, ic: 'alert' } : { cls: 'ok', text: S.co2Under, ic: 'check' };
    }
    return { cls: 'plain', text: S.noRule, ic: 'info' };
  }

  function sparkPath(id, windowMin, w, hgt, band) {
    const samples = SRC.samples; const n = now();
    const from = Math.max(0, n.sim - windowMin * 60000);
    const span = Math.max(60000, n.sim - from);
    let pts = samples.filter(s => s.tSim >= from);
    const step = Math.max(1, Math.floor(pts.length / 120));
    pts = pts.filter((_, i) => i % step === 0 || i === pts.length - 1);
    const vals = pts.map(p => p.values[id]).filter(v => v !== null && v !== undefined);
    if (vals.length < 2) return null;
    let lo = Math.min(...vals), hi = Math.max(...vals);
    if (band) { lo = Math.min(lo, band[0]); hi = Math.max(hi, band[1]); }
    const pad = (hi - lo) * 0.15 || 0.5; lo -= pad; hi += pad;
    const X = t => (t - from) / span * w, Y = v => hgt - (v - lo) / (hi - lo) * hgt;
    let d = ''; let pen = false;
    pts.forEach(p => { const v = p.values[id]; if (v === null || v === undefined) { pen = false; return; } d += (pen ? 'L' : 'M') + X(p.tSim).toFixed(1) + ' ' + Y(v).toFixed(1); pen = true; });
    return { d, lo, hi, Y, X, from };
  }
  function sparkline(id) {
    const m = CM(id);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'spark'); svg.setAttribute('viewBox', '0 0 200 42'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    const sp = sparkPath(id, 30, 200, 42, m.comfort);
    if (!sp) return svg;
    if (m.comfort) { const r = document.createElementNS(svg.namespaceURI, 'rect'); const y1 = sp.Y(m.comfort[1]), y2 = sp.Y(m.comfort[0]); r.setAttribute('class', 'band'); r.setAttribute('x', 0); r.setAttribute('width', 200); r.setAttribute('y', Math.max(0, y1)); r.setAttribute('height', Math.max(0, Math.min(42, y2) - Math.max(0, y1))); svg.append(r); }
    const p = document.createElementNS(svg.namespaceURI, 'path'); p.setAttribute('class', 'line'); p.setAttribute('d', sp.d); svg.append(p);
    return svg;
  }

  function renderHome() {
    document.body.classList.remove('in-flow');
    renderTop('home');
    const main = document.getElementById('main'); main.innerHTML = '';
    const draft = ST.listReports().find(r => r.status === 'draft');
    main.append(
      draft ? h('div', { class: 'banner', style: 'padding:0;margin:0 0 16px' }, h('div', { class: 'draft' }, icon('clock'), tpl(S.draftExistsText, { n: draft.no }).split('.')[0] + '.', h('span', { class: 'spacer' }), h('a', { class: 'btn sm', href: '#/bildirim/' + draft.id }, S.resumeDraft))) : null,
      h('section', { class: 'panel', id: 'summary', 'aria-live': 'polite' }),
      h('div', { class: 'section-title' }, h('h2', null, S.cabinMeasurements), h('span', { class: 'muted small' }, S.tapDetails)),
      h('div', { class: 'cards', id: 'cards' }, R.cabin.order.map(id => h('button', { class: 'mcard', 'data-id': id, onclick: () => openDetail(id) }))),
      h('div', { class: 'section-title' }, h('h2', null, S.alertsTitle)),
      h('section', { class: 'panel', id: 'alerts' }));
    const fab = document.getElementById('fab'); fab.innerHTML = '';
    fab.append(h('div', { class: 'fab-wrap' }, h('div', { class: 'fab-in' },
      h('button', { class: 'btn big report', id: 'btn-report', onclick: startReport }, icon('plus'), S.reportProblem))));
    app.lastAlertSig = '';
    updateHome();
  }

  function updateHome() {
    if (!app.assess) return;
    const sum = document.getElementById('summary'); if (!sum) return;
    const s = C.summary(app.assess, app.alerts, SRC.session.sessionId);
    let cls = 'ok', title = S.sumOk, ic = 'check';
    const lines = [];
    if (s.alertCount) {
      cls = 'urgent'; title = S.sumAlert; ic = 'alert';
      app.alerts.filter(x => x.status === 'active' && x.kind === 'alert' && x.sessionId === SRC.session.sessionId).forEach(x => lines.push(alertText(x).title + '.'));
    }
    if (s.dataIssues.length) { if (!s.alertCount) { cls = 'stale'; title = S.sumData; ic = 'off'; } lines.push(S.sumData + ': ' + s.dataIssues.map(id => CM(id).name).join(', ') + '.'); }
    if (s.comfortCount) lines.push(tpl(S.comfortCountInfo, { n: s.comfortCount }));
    if (s.targetCount) lines.push(S.pio2TargetSummary);
    sum.className = 'panel summary ' + cls;
    sum.replaceChildren(h('div', { class: 'ico' }, icon(ic)), h('div', null, h('h2', null, title), lines.map(l => h('p', null, l)), h('p', { class: 'muted small' }, S.sumOkDetail + ' ' + S.sumNotPeople)));

    document.querySelectorAll('#cards .mcard').forEach(btn => {
      const id = btn.dataset.id, m = CM(id), r = app.assess.readings[id], cs = cardStatus(id);
      btn.classList.toggle('is-stale', r.status !== 'ok');
      btn.setAttribute('aria-label', m.name + ': ' + (r.value === null ? S.stMissing : fmtNum(r.value, m.decimals) + ' ' + m.unit) + ', ' + cs.text);
      const kids = [
        h('div', { class: 'name' }, m.name),
        r.status === 'stale' ? h('div', { class: 'sub' }, S.lastValid) : null,
        h('div', { class: 'val' }, r.value === null ? '—' : fmtNum(r.value, m.decimals), h('span', { class: 'unit' }, m.unit)),
        h('div', null, h('span', { class: 'chip ' + cs.cls }, icon(cs.ic), cs.text)),
        h('div', { class: 'sub' }, S.readingAt + ': ' + (r.tReal ? clock(r.tReal) + ' · sim ' + simClock(r.tSim) : '—')),
      ];
      if (id === 'cabin_ppco2') {
        const a = app.assess.co2;
        kids.splice(2, 0, h('div', { class: 'avg' }, a.complete ? S.co2Avg + ': ' : tpl(S.co2AvgPartial, { m: fmtNum(Math.min(60, a.coverageMin), a.coverageMin < 10 ? 1 : 0) }) + ': ',
          h('b', null, a.value === null ? '—' : fmtNum(a.value, 2) + ' mmHg'), h('span', { class: 'muted' }, ' · ' + tpl(S.co2Coverage, { p: fmtNum(Math.min(100, a.coverage * 100), 0) }))));
      }
      if (id === 'cabin_ppo2') kids.splice(2, 0, pio2Box(app.assess.pio2));
      kids.push(sparkline(id));
      btn.replaceChildren(...kids);
    });

    const sig = JSON.stringify(app.alerts.filter(a => a.sessionId === SRC.session.sessionId).map(a => [a.id, a.status, a.unevaluable]));
    if (sig !== app.lastAlertSig) { app.lastAlertSig = sig; renderAlerts(); }
  }

  /* Aralık gösterimi: sınır işlecine göre (ör. 34,5 < P ≤ 103 kPa) */
  function rangeLabel(m) {
    if (!m.range) return '';
    const f = x => fmtNum(x, x % 1 ? 1 : 0);
    const [lo, hi] = m.range; const [a, b] = m.rangeOps || ['>=', '<='];
    return f(lo) + (a === '>' ? ' < ' : ' ≤ ') + 'P' + (b === '<' ? ' < ' : ' ≤ ') + f(hi) + ' ' + m.unit;
  }

  /* PᵢO₂ kutusu: hesaplanan anlık değer ve 1 saatlik ortalama (kapsama ile) */
  function pio2Box(pi) {
    if (!pi) return null;
    const a = pi.avg;
    return h('div', { class: 'avg' }, h('div', null, S.pio2Label + ': ', h('b', null, pi.value === null ? '—' : fmtNum(pi.value, 1) + ' mmHg'), pi.status !== 'ok' ? h('span', { class: 'muted' }, ' · ' + S.stStale) : null),
      h('div', { class: 'muted' }, (a.complete ? S.pio2Avg1h : tpl(S.co2AvgPartial, { m: fmtNum(Math.min(60, a.coverageMin), a.coverageMin < 10 ? 1 : 0) })) + ': ' + (a.value === null ? '—' : fmtNum(a.value, 1) + ' mmHg') + ' · ' + tpl(S.co2Coverage, { p: fmtNum(Math.min(100, a.coverage * 100), 0) })));
  }

  function alertText(a) {
    const m = CM(a.measure);
    const rangeStr = arr => arr.map(x => fmtNum(x, x % 1 ? 1 : 0)).join('–') + ' ' + m.unit;
    const rangeFull = rangeLabel(m);
    if (a.key && a.key.startsWith('pio2_')) {
      const c = R.cabin.pio2; const v = fmtNum(a.valueAtStart, 1) + ' mmHg';
      const T = { pio2_abs_low: [S.pio2AbsLowTitle, tpl(S.pio2AbsLowBody, { v, lim: c.absLow })], pio2_low_1h: [S.pio2LowAvgTitle, tpl(S.pio2LowAvgBody, { v, lim: c.lowAvg1h })],
        pio2_high: [S.pio2HighTitle, tpl(S.pio2HighBody, { v, lim: c.highIndefinite })], pio2_very_high: [S.pio2VeryHighTitle, tpl(S.pio2VeryHighBody, { v, lim: c.highShortTerm })],
        pio2_target: [S.pio2TargetTitle, tpl(S.pio2TargetBody, { v, a: c.target[0], b: c.target[1] })] }[a.key];
      const info = a.kind === 'target';
      return { cls: info ? 'info' : 'urgent', ic: info ? 'info' : 'alert', title: T[0], body: [T[1], a.unevaluable ? S.alertUnevaluable : null, info ? null : S.pio2Action] };
    }
    if (a.kind === 'alert' && a.key.startsWith('range_')) return { cls: 'urgent', ic: 'alert', title: m.name + ': ' + S.rangeOut.toLowerCase(I.locale()),
      body: [tpl(S.rangeAlertBody, { name: m.name, range: rangeFull, v: fmtNum(a.valueAtStart, 1) + ' ' + m.unit }), a.unevaluable ? S.alertUnevaluable : null, S.alertRangeAction] };
    if (a.kind === 'alert') return { cls: 'urgent', ic: 'alert', title: S.co2Over, body: [tpl(S.co2AlertBody, { name: m.name, v: fmtNum(a.valueAtStart, 2) }), a.unevaluable ? S.alertUnevaluable : null, S.alertCo2Action] };
    if (a.kind === 'data') return { cls: 'stale', ic: 'off', title: m.name + ': ' + S.alertDataStopped, body: [S.dataAlertBody] };
    return { cls: 'info', ic: 'info', title: m.name + ': ' + S.alertComfort, body: [tpl(S.comfortAlertBody, { range: rangeStr(m.comfort) })] };
  }
  function renderAlerts() {
    const box = document.getElementById('alerts'); if (!box) return;
    const sid = SRC.session.sessionId;
    const order = { alert: 0, data: 1, target: 2, comfort: 3 };
    const act = app.alerts.filter(a => a.sessionId === sid && a.status === 'active').sort((a, b) => order[a.kind] - order[b.kind] || a.startSim - b.startSim);
    const ended = app.alerts.filter(a => a.sessionId === sid && a.status === 'ended').slice(-3).reverse();
    const li = (a, done) => { const t = alertText(a); return h('li', { class: done ? 'stale' : t.cls }, h('div', { class: 'ico' }, icon(done ? 'check' : t.ic)),
      h('div', null, h('div', { style: 'font-weight:700' }, t.title), done ? null : t.body.filter(Boolean).map(b => h('div', { class: 'small' }, b)),
        h('div', { class: 'small muted num' }, S.alertStarted + ': ' + clock(a.startReal) + ' (sim ' + simClock(a.startSim) + ')' + (done ? ' · ' + S.alertEnded + ': ' + clock(a.endReal) + ' — ' + endReasonText(a) : '')))); };
    box.replaceChildren(act.length ? h('ul', { class: 'alist' }, act.map(a => li(a))) : h('p', { class: 'muted' }, S.alertsNone),
      ended.length ? h('details', { class: 'more' }, h('summary', null, S.recentEnded + ' (' + ended.length + ')'), h('ul', { class: 'alist' }, ended.map(a => li(a, true)))) : null);
  }

  function openDetail(id) {
    const m = CM(id);
    const chart = () => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'chart'); svg.setAttribute('viewBox', '0 0 600 180'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', tpl(S.chartAria, { name: m.name }));
      const sp = sparkPath(id, 60, 600, 160, m.comfort);
      if (!sp) return svg;
      const ns = svg.namespaceURI;
      if (m.comfort) { const r = document.createElementNS(ns, 'rect'); r.setAttribute('class', 'band'); const y1 = sp.Y(m.comfort[1]), y2 = sp.Y(m.comfort[0]); r.setAttribute('x', 0); r.setAttribute('width', 600); r.setAttribute('y', Math.max(0, y1)); r.setAttribute('height', Math.max(0, Math.min(160, y2) - Math.max(0, y1))); svg.append(r); }
      const ax = document.createElementNS(ns, 'line'); ax.setAttribute('class', 'axis'); ax.setAttribute('x1', 0); ax.setAttribute('x2', 600); ax.setAttribute('y1', 160); ax.setAttribute('y2', 160); svg.append(ax);
      const p = document.createElementNS(ns, 'path'); p.setAttribute('class', 'line'); p.setAttribute('d', sp.d); svg.append(p);
      [[sp.hi, 12], [sp.lo, 156]].forEach(([v, y]) => { const t = document.createElementNS(ns, 'text'); t.setAttribute('x', 4); t.setAttribute('y', y); t.textContent = fmtNum(v, m.decimals) + ' ' + m.unit; svg.append(t); });
      const t2 = document.createElementNS(ns, 'text'); t2.setAttribute('x', 596); t2.setAttribute('y', 176); t2.setAttribute('text-anchor', 'end'); t2.textContent = S.chartLast60; svg.append(t2);
      return svg;
    };
    const r = app.assess.readings[id]; const cs = cardStatus(id);
    const last = SRC.samples.slice(-8).reverse();
    modal(h('div', null,
      h('div', { class: 'row' }, h('h2', null, m.name), h('span', { class: 'spacer' }), h('span', { class: 'chip sim' }, S.simData)),
      h('p', { class: 'val num', style: 'font-size:2rem;font-weight:700;margin:8px 0' }, r.value === null ? '—' : fmtNum(r.value, m.decimals) + ' ' + m.unit),
      h('p', null, h('span', { class: 'chip ' + cs.cls }, icon(cs.ic), cs.text)),
      chart(),
      h('h3', { style: 'margin-top:14px' }, S.detailWhat), h('p', null, m.what),
      h('h3', null, S.detailNote), h('p', null, m.note),
      id === 'cabin_ppco2' ? h('p', { class: 'muted' }, S.co2AvgExplain) : null,
      id === 'cabin_ppo2' ? h('div', null, pio2Box(app.assess.pio2), h('p', { class: 'muted small' }, S.pio2Explain)) : null,
      h('h3', null, S.detailHistory),
      h('div', { class: 'tblwrap' }, h('table', { class: 'tbl' }, h('thead', null, h('tr', null, h('th', null, S.colTime), h('th', null, S.colSimTime), h('th', null, S.colValue))),
        h('tbody', null, last.map(s => h('tr', null, h('td', null, clock(s.tReal)), h('td', null, simClock(s.tSim)), h('td', null, s.values[id] === null ? S.stMissing : fmtNum(s.values[id], m.decimals) + ' ' + m.unit))))))));
  }

  function modal(content, opts) {
    const bg = h('div', { class: 'modal-bg', role: 'dialog', 'aria-modal': 'true' });
    const close = () => { bg.remove(); document.removeEventListener('keydown', esc); if (opts && opts.onClose) opts.onClose(); if (prev) prev.focus(); };
    const esc = e => { if (e.key === 'Escape') close(); };
    const prev = document.activeElement;
    const box = h('div', { class: 'modal' }, content, (opts && opts.noClose) ? null : h('div', { class: 'row', style: 'margin-top:16px' }, h('span', { class: 'spacer' }), h('button', { class: 'btn', onclick: close }, S.close)));
    bg.append(box); bg.addEventListener('click', e => { if (e.target === bg) close(); });
    document.addEventListener('keydown', esc);
    document.body.append(bg);
    const f = box.querySelector('button'); if (f) f.focus();
    return close;
  }

  /* ================= Bildirim oluşturma ================= */
  function snapshot(kind) {
    const n = now(); const a = app.assess;
    return { kind, tReal: n.real, tSim: n.sim, sessionId: n.sessionId, sessionNo: SRC.session.sessionNo, rate: n.rate,
      readings: JSON.parse(JSON.stringify(a.readings)), co2: Object.assign({}, a.co2), comfort: Object.assign({}, a.comfort), range: Object.assign({}, a.range), pio2: JSON.parse(JSON.stringify(a.pio2)),
      activeAlerts: app.alerts.filter(x => x.status === 'active' && x.sessionId === n.sessionId).map(x => ({ key: x.key, kind: x.kind, measure: x.measure, startSim: x.startSim })) };
  }
  let creating = false;
  function startReport() {
    if (creating) return;
    const draft = ST.listReports().find(r => r.status === 'draft');
    if (draft) {
      const close = modal(h('div', null, h('h2', null, S.draftExists), h('p', null, tpl(S.draftExistsText, { n: draft.no })),
        h('div', { class: 'row', style: 'margin-top:12px' },
          h('button', { class: 'btn primary', onclick: () => { close(); location.hash = '#/bildirim/' + draft.id; } }, S.continue),
          h('button', { class: 'btn', onclick: () => { close(); createReport(); } }, S.newReport))));
      return;
    }
    createReport();
  }
  function createReport() {
    if (creating) return; creating = true;
    const btn = document.getElementById('btn-report'); if (btn) btn.disabled = true;
    try {
      const no = ST.nextReportNo();
      const n = now();
      const r = { id: ST.uid('B'), no: no || '?', createdReal: n.real, createdSim: n.sim, sessionId: n.sessionId, sessionNo: SRC.session.sessionNo, rate: n.rate,
        rulesVersion: R.version, refVersion: REF.version, status: 'draft', step: 'triage', symptoms: [], uncovered: false, onset: null,
        answers: {}, changeLog: [], snapshots: [snapshot('initial')], measurements: [], actions: {}, shown: {}, reminders: [], evaluations: [], ui: {} };
      if (!ST.saveReport(r)) { bannerArea(); return; }
      location.hash = '#/bildirim/' + r.id;
    } finally { creating = false; if (btn) btn.disabled = false; }
  }

  function saveReport(r) {
    const ok = ST.saveReport(r);
    app.saveOk = ok; app.saveAt = Date.now();
    const el = document.getElementById('saveinfo');
    if (el) { el.className = 'saveinfo' + (ok ? ' muted' : ' bad'); el.textContent = ok ? S.saved + ' ' + clock(app.saveAt) : S.saveFailed; }
    if (!ok) bannerArea();
    return ok;
  }

  function stamp() { const n = now(); return { tReal: n.real, tSim: n.sim, sessionId: n.sessionId }; }

  function setAnswer(r, qid, v, extra) {
    const prev = r.answers[qid];
    if (prev && prev.v === v && JSON.stringify(prev.extra || null) === JSON.stringify(extra || null)) return;
    if (prev) r.changeLog.push(Object.assign({ field: 'answer:' + qid, from: prev.v, to: v }, stamp()));
    r.answers[qid] = Object.assign({ v }, extra ? { extra } : {}, stamp());
    afterChange(r);
  }

  function setAnswerQuiet(r, qid, v) {
    const prev = r.answers[qid];
    if (prev && prev.v === v) return;
    if (prev) r.changeLog.push(Object.assign({ field: 'answer:' + qid, from: prev.v, to: v }, stamp()));
    r.answers[qid] = Object.assign({ v }, stamp());
  }
  function clearAnswer(r, qid) {
    const prev = r.answers[qid]; if (!prev) return;
    r.changeLog.push(Object.assign({ field: 'answer:' + qid, from: prev.v, to: null }, stamp()));
    delete r.answers[qid];
    afterChange(r);
  }

  function afterChange(r) {
    const ev = E.evaluate(r);
    if (r.lastSignature !== ev.signature) {
      if (r.lastSignature !== undefined) r.evaluations.push(Object.assign({ signature: ev.signature, urgent: ev.urgent.map(i => i.key), items: ev.items.map(i => ({ key: i.key, level: i.level, title: i.title })), rulesVersion: R.version }, stamp()));
      r.lastSignature = ev.signature;
    }
    ev.urgent.concat(ev.checks).forEach(it => { if (!r.shown[it.key]) r.shown[it.key] = Object.assign({ title: it.title, level: it.level, steps: it.steps.map(s => s.text) }, stamp()); });
    saveReport(r);
    return ev;
  }

  /* ================= Akış adımları ================= */
  // Acil durum ekranı: tek dokunuşla seçilen durumlar (kaynak: Ortak adımlar / Tüm kartlar ve Resmî kabin alarmı)
  const TRIAGE = [
    { q: 't_unresponsive', icon: 'lying', labelKey: 'emUnresponsive' },
    { q: 't_breathing', icon: 'lungs', labelKey: 'emBreathing' },
    { q: 't_consciousness', icon: 'brain', labelKey: 'emConsciousness' },
    { q: 't_alarm', icon: 'siren', labelKey: 'emAlarm' },
  ];
  const MEAS_ICON = { spo2: 'drop', resp_rate: 'lungs', pulse: 'pulse', bp: 'gauge', glucose: 'drops', body_temp: 'thermo' };
  const CTX_ICON = { rest: 'pause', attack: 'pulse', post_exercise: 'run', unsure: 'unsure', oral: 'mouth', axillary: 'person', ear: 'ear', forehead: 'user', unknown: 'unsure' };
  const OPT_ICON = { yes: 'yes', no: 'no', unsure: 'unsure', unknown: 'unsure', gasping: 'waves' };
  const opposite = v => (v === 'yes' ? 'no' : 'yes');
  // Kararı şimdi değiştirmeyen sorular: sonuç ekranındaki "Ek bilgi" bölümüne ertelenir
  const isDeferred = qid => QD(qid).group === 'context' || !!QD(qid).recordOnly;

  function flowSteps(r, ev) {
    const steps = ['triage'];
    if (ev.neededQuestions.includes('q_breathing')) steps.push('q:q_breathing'); // yanıtsız kişide solunum hemen sorulur
    steps.push('symptoms');
    const assoc = [], state = [];
    ev.neededQuestions.forEach(q => {
      const d = QD(q);
      if (d.group === 'triage' || q === 'q_breathing' || ev.followupOnly.includes(q) || isDeferred(q)) return;
      if (d.group === 'assoc') assoc.push(q); else if (d.group === 'state') state.push(q);
    });
    if (assoc.length) steps.push('assoc');
    state.forEach(q => steps.push('q:' + q));
    // Ölçümler akışı durdurmaz: sonuç ekranında ilk adımdan sonra "Ölç / Sonra ölçeceğim" olarak sunulur
    steps.push('result');
    return { steps: [...new Set(steps)], assoc };
  }
  function stepComplete(key, r, ev, fs) {
    const answered = q => !!r.answers[q];
    if (key === 'triage') return TRIAGE.some(t => r.answers[t.q] && r.answers[t.q].v === 'yes') || TRIAGE.every(t => answered(t.q));
    if (key === 'symptoms') return r.symptoms.length > 0 || r.uncovered;
    if (key === 'assoc') return fs.assoc.every(answered);
    if (key.startsWith('q:')) return answered(key.slice(2));
    if (key.startsWith('m:')) return r.measurements.some(m => m.measure === key.slice(2));
    return true;
  }

  function renderFlow(id, forcedStep) {
    const r = ST.getReport(id);
    if (!r) { location.hash = '#/'; return; }
    app.report = r;
    if (r.status !== 'draft' && !forcedStep && !app.flowUi[id + ':editing']) { location.hash = '#/kayit/' + id; return; }
    document.body.classList.add('in-flow');
    renderTop('reports');
    document.getElementById('fab').innerHTML = '';
    const ev = E.evaluate(r);
    const fs = flowSteps(r, ev);
    let idx = fs.steps.indexOf(r.step);
    if (idx < 0) { idx = fs.steps.findIndex(k => !stepComplete(k, r, ev, fs)); if (idx < 0) idx = fs.steps.length - 1; r.step = fs.steps[idx]; saveReport(r); }
    const key = r.step;
    // Acil kural tetiklendiyse: sorular durur, yalnızca acil adımlar gösterilir
    const usig = ev.urgent.map(i => i.key).join(',');
    if (usig && r.ui.urgentAck !== usig && key !== 'result') { renderUrgent(r, ev, fs, usig); return; }
    if (document.body.classList.contains('urgent-mode')) { document.body.classList.remove('urgent-mode'); bannerArea(); }
    const main = document.getElementById('main'); const y = window.scrollY; main.innerHTML = '';
    const flow = h('div', { class: 'flow' });
    flow.append(flowHeader(r, ev, idx, fs.steps.length));
    const body = h('div', { class: 'stack', style: 'margin-top:8px' });
    if (key === 'triage') body.append(triagePanel(r));
    else if (key === 'symptoms') body.append(symptomPanel(r));
    else if (key === 'assoc') body.append(assocPanel(r, ev, fs));
    else if (key.startsWith('q:')) body.append(singleQuestion(r, key.slice(2), ev));
    else if (key.startsWith('m:')) body.append(measurePanel(r, ev, key.slice(2), false));
    else if (key === 'result') { finishReport(r, ev); body.append(resultView(r, E.evaluate(r), true)); }
    flow.append(body);
    main.append(flow);
    window.scrollTo(0, forcedStep ? 0 : y);

    const fab = document.getElementById('fab');
    const complete = stepComplete(key, r, ev, fs);
    const isLast = idx === fs.steps.length - 1;
    const nextIsResult = fs.steps[idx + 1] === 'result';
    fab.append(h('div', { class: 'flowfoot' }, h('div', { class: 'flowfoot-in' },
      h('button', { class: 'btn big', onclick: () => go(r, -1) }, icon('back'), S.back),
      isLast ? h('a', { class: 'btn big primary', href: '#/' }, S.toHome)
        : h('button', { class: 'btn big primary', disabled: !complete, onclick: () => go(r, 1) }, nextIsResult ? S.finish : S.next, icon('next')))));
  }
  function go(r, dir) {
    r = ST.getReport(r.id) || r;
    const f2 = flowSteps(r, E.evaluate(r));
    let cur = f2.steps.indexOf(r.step); if (cur < 0) cur = 0;
    const t = cur + dir;
    if (t < 0) { location.hash = '#/'; return; }
    r.step = f2.steps[Math.min(f2.steps.length - 1, t)];
    if (r.status !== 'draft' && r.step !== 'result') app.flowUi[r.id + ':editing'] = true;
    saveReport(r);
    renderFlow(r.id, true);
  }
  /* Yanıt adımı tamamladıysa otomatik ilerle (daha az dokunuş); değilse aynı ekranı yenile. */
  function advanceIfComplete(r) {
    r = ST.getReport(r.id) || r;
    const ev = E.evaluate(r); const fs = flowSteps(r, ev);
    if (fs.steps.includes(r.step) && stepComplete(r.step, r, ev, fs)) go(r, 1); else renderFlow(r.id);
  }

  /* ---------- Acil adımlar ekranı (soruları durdurur) ---------- */
  function renderUrgent(r, ev, fs, usig) {
    document.body.classList.add('urgent-mode'); bannerArea();
    const main = document.getElementById('main'); main.innerHTML = '';
    main.append(h('div', { class: 'flow' },
      h('div', { class: 'flowhead' }, h('div', { class: 'row' }, h('h1', null, tpl(S.reportNo, { n: r.no })), h('span', { class: 'spacer' }),
        h('span', { id: 'saveinfo', class: 'saveinfo muted' }, app.saveAt ? S.saved + ' ' + clock(app.saveAt) : ''))),
      h('section', { class: 'urgent-screen', role: 'alert' },
        h('div', { class: 'urgent-head' }, icon('alert'), h('div', null, h('h2', null, S.urgentNow), h('p', null, S.urgentScreenHint))),
        ev.urgent.map(it => h('div', { class: 'urgent-item' }, h('h3', null, it.title),
          it.steps.length ? stepsList(r, it.steps, it, true) : h('p', { class: 'small' }, S.stepsAbove))))));
    window.scrollTo(0, 0);
    const fab = document.getElementById('fab');
    fab.append(h('div', { class: 'flowfoot' }, h('div', { class: 'flowfoot-in' },
      h('a', { class: 'btn big', href: '#/' }, S.toHome),
      h('button', { class: 'btn big primary', onclick: () => {
        r = ST.getReport(r.id) || r; r.ui.urgentAck = usig; saveReport(r);
        const ev2 = E.evaluate(r); const f2 = flowSteps(r, ev2);
        if (stepComplete(r.step, r, ev2, f2) && r.step !== 'result') go(r, 1); else renderFlow(r.id, true);
      } }, S.urgentContinue, icon('next')))));
  }

  function flowHeader(r, ev, idx, total) {
    const head = h('div', { class: 'flowhead' },
      h('div', { class: 'row' }, h('h1', null, tpl(S.reportNo, { n: r.no })), h('span', { class: 'chip plain' }, tpl(S.stepOf, { a: idx + 1, b: total })),
        h('span', { class: 'spacer' }), h('span', { id: 'saveinfo', class: 'saveinfo ' + (app.saveOk === false ? 'bad' : 'muted') }, app.saveOk === false ? S.saveFailed : app.saveAt ? S.saved + ' ' + clock(app.saveAt) : '')),
      h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 1, 'aria-valuemax': total, 'aria-valuenow': idx + 1 }, h('div', { style: 'width:' + ((idx + 1) / total * 100) + '%' })));
    if (r.step !== 'result') head.append(urgentBox(r, ev));
    return head;
  }

  /* Acil adımlar görüldükten sonra üstte kısa bir hatırlatma şeridi kalır. */
  function urgentBox(r, ev) {
    if (!ev.urgent.length && !ev.checks.length) return null;
    const wrap = h('div');
    if (ev.urgent.length) wrap.append(h('div', { class: 'urgent-strip', role: 'status' }, icon('alert'),
      h('span', null, S.urgentNow + ': ' + ev.urgent.map(i => i.title).join(' · ')), h('span', { class: 'spacer' }),
      h('button', { class: 'btn sm', onclick: () => { r.ui.urgentAck = null; saveReport(r); renderFlow(r.id); } }, S.urgentReopen)));
    if (ev.checks.length) wrap.append(h('details', { class: 'check-strip' }, h('summary', null, icon('unsure'), h('span', null, S.checkTitle + ' (' + ev.checks.length + ')')),
      h('ul', { class: 'info-list small' }, ev.checks.map(i => h('li', null, i.title))), h('p', { class: 'small' }, S.checkNote)));
    return wrap;
  }

  /* ---------- Acil durum ekranı ---------- */
  function triagePanel(r) {
    const sel = t => !!(r.answers[t.q] && r.answers[t.q].v === 'yes');
    const anySel = TRIAGE.some(sel);
    const toggle = t => { if (sel(t)) clearAnswer(r, t.q); else setAnswer(r, t.q, 'yes'); renderFlow(r.id); };
    const fill = v => { TRIAGE.forEach(t => { if (!sel(t)) setAnswerQuiet(r, t.q, v); }); afterChange(r); advanceIfComplete(r); };
    const unsureAll = TRIAGE.every(t => sel(t) || (r.answers[t.q] && r.answers[t.q].v === 'unsure')) && TRIAGE.some(t => r.answers[t.q] && r.answers[t.q].v === 'unsure');
    const noneAll = TRIAGE.every(t => r.answers[t.q] && r.answers[t.q].v === 'no');
    return h('section', { class: 'panel' }, h('h2', null, S.emTitle), h('p', { class: 'muted' }, S.emHint),
      h('div', { class: 'em-grid' }, TRIAGE.map(t => h('button', { class: 'em-tile', 'aria-pressed': sel(t) ? 'true' : 'false', onclick: () => toggle(t) }, icon(t.icon), h('span', null, S[t.labelKey])))),
      h('div', { class: 'em-actions' },
        h('button', { class: 'btn big ok-btn', 'aria-pressed': noneAll ? 'true' : 'false', disabled: anySel, onclick: () => fill('no') }, icon('shield'), S.emNone),
        h('button', { class: 'btn big', 'aria-pressed': unsureAll ? 'true' : 'false', onclick: () => fill('unsure') }, icon('unsure'), S.unsure)),
      anySel ? h('p', { class: 'small muted' }, S.emSelectedHint) : null);
  }

  /* ---------- Eşlik eden bulgular: tek ekranda kontrol listesi ---------- */
  function assocPanel(r, ev, fs) {
    const owner = {};
    ev.active.forEach(c => (R.cardQuestions[c] || []).forEach(q => { if (fs.assoc.includes(q) && !owner[q]) owner[q] = c; }));
    const sections = []; const byCard = {};
    fs.assoc.forEach(q => { const c = owner[q] || '_'; if (!byCard[c]) { byCard[c] = []; sections.push(c); } byCard[c].push(q); });
    const chipOf = q => (R.chips[q] ? Object.assign({}, R.chips[q], { label: I.c(['chips', q], R.chips[q].label) }) : { label: QD(q).text, icon: 'info' });
    const state = q => { const a = r.answers[q], w = chipOf(q).when || 'yes'; return !a ? 'none' : a.v === w ? 'on' : a.v === 'unsure' ? 'unsure' : 'off'; };
    const toggle = q => { const w = chipOf(q).when || 'yes'; setAnswer(r, q, state(q) === 'on' ? opposite(w) : w); renderFlow(r.id); };
    const fill = mode => { fs.assoc.forEach(q => { if (state(q) !== 'on') setAnswerQuiet(r, q, mode === 'unsure' ? 'unsure' : opposite(chipOf(q).when || 'yes')); }); afterChange(r); advanceIfComplete(r); };
    const anyOn = fs.assoc.some(q => state(q) === 'on');
    const rest = fs.assoc.filter(q => state(q) !== 'on');
    const restMode = rest.length && rest.every(q => state(q) === 'off') ? 'off' : rest.length && rest.every(q => state(q) === 'unsure') ? 'unsure' : null;
    return h('section', { class: 'panel' }, h('h2', null, S.assocTitle), h('p', { class: 'muted' }, S.assocHint),
      sections.map(c => h('div', { class: 'chip-section' },
        c !== '_' ? h('h3', null, icon(R.symptomIcons[c] || 'info'), SN(c)) : null,
        h('div', { class: 'chip-grid' }, byCard[c].map(q => {
          const st = state(q);
          return h('button', { class: 'qchip st-' + st, 'aria-pressed': st === 'on' ? 'true' : 'false', title: QD(q).text, 'aria-label': QD(q).text + (st === 'on' ? S.chipStOn : st === 'off' ? S.chipStOff : st === 'unsure' ? S.chipStUnsure : ''), onclick: () => toggle(q) },
            icon(chipOf(q).icon), h('span', null, chipOf(q).label), st === 'unsure' ? h('span', { class: 'qmark' }, '?') : null);
        })))),
      h('div', { class: 'em-actions' },
        h('button', { class: 'btn big', 'aria-pressed': restMode === 'off' ? 'true' : 'false', onclick: () => fill('off') }, icon('no'), anyOn ? S.noMore : S.noneOf),
        h('button', { class: 'btn big', 'aria-pressed': restMode === 'unsure' ? 'true' : 'false', onclick: () => fill('unsure') }, icon('unsure'), S.unsure)),
      restMode ? h('p', { class: 'small muted' }, restMode === 'off' ? S.assocSavedNo : S.assocSavedUnsure) : null);
  }

  /* ---------- Tek soru ekranı (büyük seçenekler, otomatik ilerleme) ---------- */
  function singleQuestion(r, qid, ev, onAnswered) {
    const q = QD(qid); const a = r.answers[qid];
    const opts = q.type === 'choice' ? q.options : [{ v: 'yes', label: S.yes }, { v: 'no', label: S.no }, { v: 'unsure', label: q.type === 'tri_ctx' ? S.dontRemember : S.unsure }];
    const icons = qid === 'q_breathing' ? { yes: 'lungs', no: 'no', gasping: 'waves', unsure: 'unsure' } : OPT_ICON;
    const fromMeasure = Object.keys(ev.followupByMeasure || {}).find(m => (ev.followupByMeasure[m] || []).includes(qid));
    return h('section', { class: 'panel' },
      fromMeasure ? h('p', { class: 'small muted' }, tpl(S.followupFor, { m: MD(fromMeasure).name })) : null,
      h('h2', { class: 'big-q' }, q.text),
      h('div', { class: 'bigopts' }, opts.map(o => h('button', { class: 'bigopt v-' + o.v, 'aria-pressed': a && a.v === o.v ? 'true' : 'false',
        onclick: () => { setAnswer(r, qid, o.v); if (onAnswered) onAnswered(); else advanceIfComplete(r); } }, icon(icons[o.v] || 'info'), h('span', null, o.label)))));
  }

  /* ---------- Soru listesi (Ek bilgi bölümü) ---------- */
  function questionPanel(r, qids, title, hint, onChange) {
    const done = onChange || (() => renderFlow(r.id));
    const panel = h('div', null, title ? h('h3', null, title) : null, hint ? h('p', { class: 'muted small' }, hint) : null);
    const list = h('div', { style: 'margin-top:8px' });
    qids.forEach(qid => {
      const q = QD(qid); const a = r.answers[qid];
      const row = h('div', { class: 'qrow', role: 'group', 'aria-label': q.text }, h('div', { class: 'qtext' }, q.text));
      if (q.type === 'number') {
        const val = a && a.v === 'num' ? fmtNum(a.extra.num, q.decimals ? 1 : 0) + ' ' + q.unit : null;
        row.append(h('div', { class: 'seg' },
          h('button', { class: 'opt', 'aria-pressed': a && a.v === 'num' ? 'true' : 'false', onclick: () => numberModal(q.text, q.unit, q.decimals, a && a.v === 'num' ? a.extra.num : null, v => { setAnswer(r, qid, 'num', { num: v }); done(); }) }, icon('keypad'), val || S.enterValue),
          h('button', { class: 'opt v-unsure', 'aria-pressed': a && a.v === 'unknown' ? 'true' : 'false', onclick: () => { setAnswer(r, qid, 'unknown'); done(); } }, icon('unsure'), S.dontRemember)));
      } else {
        const opts = q.type === 'choice' ? q.options : [{ v: 'yes', label: S.yes }, { v: 'no', label: S.no }, { v: 'unsure', label: q.type === 'tri_ctx' ? S.dontRemember : S.unsure }];
        row.append(h('div', { class: 'seg' + (opts.length > 3 ? ' four' : '') }, opts.map(o =>
          h('button', { class: 'opt v-' + o.v, 'aria-pressed': a && a.v === o.v ? 'true' : 'false', onclick: () => { setAnswer(r, qid, o.v); done(); } }, icon(OPT_ICON[o.v] || 'info'), o.label))));
      }
      list.append(row);
    });
    panel.append(list);
    return panel;
  }

  /* ---------- Belirti seçimi ---------- */
  function symptomPanel(r) {
    const toggle = (id) => {
      const before = r.symptoms.slice();
      r.symptoms = r.symptoms.includes(id) ? r.symptoms.filter(x => x !== id) : r.symptoms.concat(id);
      r.changeLog.push(Object.assign({ field: 'symptoms', from: before, to: r.symptoms.slice() }, stamp()));
      afterChange(r); renderFlow(r.id);
    };
    const panel = h('section', { class: 'panel' }, h('div', { class: 'row' }, h('h2', null, S.symptomsTitle), h('span', { class: 'spacer' }),
      h('span', { class: 'chip plain' }, tpl(S.selectedCount, { n: r.symptoms.length }))), h('p', { class: 'muted' }, S.symptomsHint));
    const groups = h('div', { class: 'sym-groups', style: 'margin-top:12px' });
    REF.groups.forEach(g => {
      groups.append(h('div', { class: 'sym-group' }, h('h3', null, I.group(g.id, g.name)), h('div', { class: 'sym-grid' },
        REF.symptoms.filter(s => s.group === g.id).map(s => h('button', { class: 'sym', 'aria-pressed': r.symptoms.includes(s.id) ? 'true' : 'false', onclick: () => toggle(s.id) },
          h('span', { class: 'sym-ic' }, icon(R.symptomIcons[s.id] || 'info')), h('span', { class: 'sym-name' }, SN(s.id)), h('span', { class: 'box' }))))));
    });
    groups.append(h('div', { class: 'sym-group' }, h('h3', null, S.otherGroup), h('div', { class: 'sym-grid' },
      h('button', { class: 'sym other', 'aria-pressed': r.uncovered ? 'true' : 'false', onclick: () => { r.uncovered = !r.uncovered; r.changeLog.push(Object.assign({ field: 'uncovered', to: r.uncovered }, stamp())); afterChange(r); renderFlow(r.id); } },
        h('span', { class: 'sym-ic' }, icon('unsure')), h('span', { class: 'sym-name' }, S.notInList), h('span', { class: 'box' })))));
    panel.append(groups);
    return panel;
  }

  function onsetPanel(r, onChange) {
    const done = onChange || (() => renderFlow(r.id));
    const set = (o) => { if (r.onset) r.changeLog.push(Object.assign({ field: 'onset', from: r.onset, to: o }, stamp())); r.onset = Object.assign(o, { entered: stamp() }); afterChange(r); done(); };
    const o = r.onset;
    return h('div', { class: 'qrow' }, h('div', { class: 'qtext' }, S.onsetTitle), h('p', { class: 'muted small' }, S.onsetHint),
      h('div', { class: 'seg' },
        h('button', { class: 'opt', 'aria-pressed': o && o.kind === 'now' ? 'true' : 'false', onclick: () => set({ kind: 'now' }) }, icon('now'), S.onsetNow),
        h('button', { class: 'opt', 'aria-pressed': o && o.kind === 'ago' ? 'true' : 'false', onclick: () => numberModal(S.onsetEnter, S.minUnit, false, o && o.kind === 'ago' ? o.minutes : null, v => set({ kind: 'ago', minutes: v })) },
          icon('history'), o && o.kind === 'ago' ? o.minutes + ' ' + S.onsetAgo.toLowerCase() : S.onsetAgo),
        h('button', { class: 'opt v-unsure', 'aria-pressed': o && o.kind === 'unknown' ? 'true' : 'false', onclick: () => set({ kind: 'unknown' }) }, icon('unsure'), S.onsetUnknown)));
  }

  /* ---------- Tuş takımı ---------- */
  function keypad(onKey, allowDecimal) {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', allowDecimal ? I.decimalSep() : '', '0', '⌫'];
    return h('div', { class: 'keypad', role: 'group', 'aria-label': S.keypadAria }, keys.map(k => k === '' ? h('span') :
      h('button', { class: 'key' + (k === '⌫' ? ' fn' : ''), 'aria-label': k === '⌫' ? S.del : k, onclick: () => onKey(k) }, k)));
  }
  function applyKey(str, k, allowDecimal) {
    if (k === '⌫') return str.slice(0, -1);
    if (k === ',' || k === '.') return !allowDecimal || /[.,]/.test(str) ? str : (str || '0') + k;
    if (str.replace(/[.,]/, '').length >= 5) return str;
    return str + k;
  }
  function numberModal(title, unit, decimals, initial, onOk) {
    let str = initial !== null && initial !== undefined ? String(initial).replace('.', I.decimalSep()) : '';
    let err = '';
    const disp = h('div', { class: 'field', 'aria-live': 'polite' });
    const errEl = h('div', { class: 'err' });
    const draw = () => { disp.replaceChildren(h('div', { class: 'lbl' }, title), h('div', { class: 'v' }, str ? str : h('span', { class: 'ph' }, '0'), h('span', { class: 'u' }, unit))); errEl.textContent = err; };
    const onKey = k => { str = applyKey(str, k, decimals); err = ''; draw(); };
    const kd = e => { if (/^[0-9]$/.test(e.key)) onKey(e.key); else if (e.key === ',' || e.key === '.') onKey(I.decimalSep()); else if (e.key === 'Backspace') onKey('⌫'); else if (e.key === 'Enter') ok(); };
    const ok = () => { const p = E.parseTrNumber(str, decimals); if (!p.ok) { err = decimals ? S.formatDec : S.formatInt; draw(); return; } close(); onOk(p.value); };
    draw();
    const close = modal(h('div', null, h('h2', null, title), h('div', { class: 'display', style: 'margin-top:12px' }, disp), errEl, keypad(onKey, decimals),
      h('div', { class: 'row', style: 'margin-top:12px' }, h('button', { class: 'btn', onclick: () => close() }, S.cancel), h('span', { class: 'spacer' }), h('button', { class: 'btn primary', onclick: ok }, S.confirm))),
      { noClose: true, onClose: () => document.removeEventListener('keydown', kd) });
    document.addEventListener('keydown', kd);
  }

  /* ---------- Kabin adımı ---------- */
  function snapshotTable(snap) {
    return h('div', { class: 'tblwrap' }, h('table', { class: 'tbl' },
      h('thead', null, h('tr', null, h('th', null, S.colMeasure), h('th', null, S.colValue), h('th', null, S.colStatus), h('th', null, S.colReadAt))),
      h('tbody', null, R.cabin.order.map(id => {
        const m = CM(id), rd = snap.readings[id];
        return h('tr', null, h('td', null, m.name), h('td', { class: 'num' }, rd.value === null ? '—' : fmtNum(rd.value, m.decimals) + ' ' + m.unit),
          h('td', null, rd.status === 'ok' ? S.stOk : rd.status === 'stale' ? S.stStale : S.stMissing),
          h('td', { class: 'num' }, rd.tReal ? clock(rd.tReal) + ' · sim ' + simClock(rd.tSim) : '—'));
      }))),
      h('p', { class: 'small muted' }, 'ppCO₂ ' + (snap.co2.complete ? S.co2Avg.toLowerCase() : tpl(S.co2AvgPartial, { m: fmtNum(Math.min(60, snap.co2.coverageMin), 0) }).toLowerCase()) + ': ' +
        (snap.co2.value === null ? '—' : fmtNum(snap.co2.value, 2) + ' mmHg') + ' · ' + tpl(S.co2Coverage, { p: fmtNum(Math.min(100, snap.co2.coverage * 100), 0) }) +
        (snap.co2.complete ? (snap.co2.exceeds ? ' · ' + S.co2Over : ' · ' + S.co2Under) : ' · ' + S.hourlyNotEval) +
        ' · ' + tpl(S.sessionOf, { s: 'S-' + snap.sessionNo }) + (snap.rate === 60 ? ' · ' + S.timeX60 : '')),
      snap.pio2 ? h('p', { class: 'small muted' }, S.pio2Label + ': ' + (snap.pio2.value === null ? '—' : fmtNum(snap.pio2.value, 1) + ' mmHg') + ' · ' +
        (snap.pio2.avg.complete ? S.pio2Avg1h : tpl(S.co2AvgPartial, { m: fmtNum(Math.min(60, snap.pio2.avg.coverageMin), 0) })) + ': ' + (snap.pio2.avg.value === null ? '—' : fmtNum(snap.pio2.avg.value, 1) + ' mmHg')) : null);
  }
  /* Sonuç ekranında: bu belirtilerle ilgili kabin ölçümleri (bildirim başlangıcındaki okumaya göre) */
  function cabinContextBox(r, ev) {
    const links = ev.cabinLinks; if (!links.length) return null;
    const init = r.snapshots[0];
    const byM = {};
    links.forEach(l => (byM[l.measure] = byM[l.measure] || []).push(l));
    return h('div', null, Object.entries(byM).map(([mid, ls]) => {
      const m = CM(mid);
      return h('div', { class: 'panel tight', style: 'margin-top:8px' }, h('div', { style: 'font-weight:700' }, m.name),
        ls.map(l => h('p', { class: 'small' }, h('b', null, l.card + ': '), l.source === 'B' ? h('span', { class: 'tag uv' }, S.researchNote) : null, ' ', [l.when, l.effect].filter(Boolean).join(' '))),
        cabinContextNote(mid, init), sparkline(mid));
    }));
  }
  function cabinContextNote(mid, snap) {
    if (mid === 'cabin_ppco2' && snap.co2.complete && snap.co2.exceeds) return h('p', { class: 'small lvl warn' }, S.co2Over + '. ' + S.alertCo2Action);
    if (mid === 'cabin_ppco2' && !snap.co2.complete) return h('p', { class: 'small muted' }, S.cabinNoHourly);
    if (mid === 'cabin_ppo2' && snap.pio2 && snap.pio2.status === 'ok' && (snap.pio2.absLow || snap.pio2.lowAvg || snap.pio2.high))
      return h('p', { class: 'small lvl warn' }, S.pio2Label + ' ' + fmtNum(snap.pio2.value, 1) + ' mmHg: ' + (snap.pio2.high ? S.pio2HighTitle : S.pio2AbsLowTitle) + '. ' + S.pio2Action);
    if (snap.range && snap.range[mid] === 'outside' && snap.readings[mid].status === 'ok') return h('p', { class: 'small lvl warn' }, CM(mid).name + ': ' + S.rangeOut.toLowerCase() + '. ' + S.alertRangeAction);
    if (snap.readings[mid].status !== 'ok') return h('p', { class: 'small lvl info' }, S.stStale + ': ' + S.cabinStaleNote);
    return h('p', { class: 'small muted' }, S.cabinNoRuleNote);
  }

  /* ---------- Kişisel ölçüm ekranı (tek ölçüm) ---------- */
  function measurePanel(r, ev, mid, remeasure, onSaved) {
    const def = MD(mid);
    const need = ev.neededMeasures.find(x => x.id === mid);
    r.ui.draft = r.ui.draft || {};
    const d = r.ui.draft[mid] = r.ui.draft[mid] || { f: {}, active: def.fields[0].key, unit: 'mg/dL', ctx: null, flag: null, err: '' };
    const prevList = r.measurements.filter(m => m.measure === mid);
    const persistDraft = () => { ST.saveReport(r); };
    const wrap = h('section', { class: 'panel' });
    const draw = () => {
      wrap.innerHTML = '';
      wrap.append(h('div', { class: 'row' }, h('h2', null, (remeasure ? S.remeasureTitle + ': ' : '') + def.name), h('span', { class: 'spacer' }), h('span', { class: 'chip plain' }, S.unitLabel + ': ' + (mid === 'glucose' ? d.unit : def.unit))));
      if (remeasure) wrap.append(h('p', { class: 'muted' }, S.remeasureNote));
      if (ev.urgent.length) wrap.append(h('p', { class: 'lvl urgent' }, S.measUrgentNote));
      if (prevList.length) wrap.append(h('p', { class: 'small muted' }, S.previous + ': ' + prevList.map(m => E.describeMeasurement(m).split(': ')[1] + ' (' + clock(m.tReal) + ')').join(' · ')));
      const grid = h('div', { class: 'meas', style: 'margin-top:12px' });
      // Sol: neden/nasıl
      const left = h('div');
      if (need) left.append(h('h3', null, S.measureWhy), h('ul', { class: 'info-list' }, need.reasons.map(rs => h('li', null, h('b', null, rs.card + ': '), rs.why, rs.when ? h('div', { class: 'small muted' }, S.measureWhen + ': ' + rs.when) : null))));
      const how = def.how.flatMap(x => E.resolveSteps(x).map(s => s.text));
      left.append(h('h3', { style: 'margin-top:12px' }, S.measureHow), h('ul', { class: 'info-list' }, how.slice(0, 2).map(t => h('li', null, t))));
      if (how.length > 2) left.append(h('details', { class: 'more' }, h('summary', null, S.moreInfo), h('ul', { class: 'info-list' }, how.slice(2).map(t => h('li', null, t)))));
      left.append(h('details', { class: 'more' }, h('summary', null, S.measureInterp), h('ul', { class: 'info-list' }, def.interpret.map(t => h('li', null, t)))));
      // Sağ: giriş
      const right = h('div');
      if (def.ctx) right.append(h('div', { class: 'qtext', style: 'font-weight:600;margin-bottom:6px' }, def.ctx.label), h('div', { class: 'seg' }, def.ctx.options.map(o =>
        h('button', { class: 'opt', 'aria-pressed': d.ctx === o.v ? 'true' : 'false', onclick: () => { d.ctx = o.v; persistDraft(); draw(); } }, icon(CTX_ICON[o.v] || 'info'), o.label))));
      if (def.units) right.append(h('div', { class: 'seg', style: 'margin-top:10px' }, def.units.map(u =>
        h('button', { class: 'opt', 'aria-pressed': d.unit === u.v ? 'true' : 'false', onclick: () => { d.unit = u.v; persistDraft(); draw(); } }, u.v))));
      const disp = h('div', { class: 'display', style: 'margin-top:10px' }, def.fields.map(f => h('button', { class: 'field', 'aria-pressed': d.active === f.key ? 'true' : 'false', onclick: () => { d.active = f.key; draw(); } },
        h('div', { class: 'lbl' }, f.label), h('div', { class: 'v' }, d.f[f.key] ? d.f[f.key] : h('span', { class: 'ph' }, '—'), h('span', { class: 'u' }, mid === 'glucose' ? d.unit : f.unit)))));
      right.append(disp);
      if (mid === 'glucose' && d.unit === 'mmol/L' && d.f.v) { const p = E.parseTrNumber(d.f.v, true); if (p.ok) right.append(h('div', { class: 'conv' }, tpl(S.convApprox, { v: fmtNum(p.value * 18, 0) }))); }
      if (d.err) right.append(h('div', { class: 'err', role: 'alert' }, d.err));
      const fdef = def.fields.find(f => f.key === d.active);
      right.append(keypad(k => { d.f[d.active] = applyKey(d.f[d.active] || '', k, fdef.decimals); d.flag = null; d.err = ''; persistDraft(); draw(); }, fdef.decimals));
      if (def.deviceFlags) right.append(h('div', { class: 'seg', style: 'margin-top:10px' }, def.deviceFlags.map(fl =>
        h('button', { class: 'opt', 'aria-pressed': d.flag === fl.v ? 'true' : 'false', onclick: () => { d.flag = d.flag === fl.v ? null : fl.v; d.f = {}; persistDraft(); draw(); } }, icon(fl.v === 'HI' ? 'up' : 'down'), fl.label))));
      right.append(h('div', { class: 'row', style: 'margin-top:12px' },
        h('button', { class: 'btn primary', onclick: save }, icon('check'), S.saveMeasure),
        h('button', { class: 'btn', onclick: cant }, icon('no'), S.cantMeasure)));
      grid.append(right, left);
      wrap.append(grid);
    };
    const save = () => {
      if (def.ctx && !d.ctx) { d.err = S.chooseCtx + ': ' + def.ctx.label.toLowerCase(); draw(); return; }
      const rec = Object.assign({ id: ST.uid('M'), measure: mid, values: {}, ctx: d.ctx, seq: prevList.length + 1 }, stamp());
      if (d.flag) rec.deviceFlag = d.flag;
      else {
        for (const f of def.fields) {
          const p = E.parseTrNumber(d.f[f.key], f.decimals);
          if (!p.ok) { d.err = (p.error === 'empty' ? S.enterValue + ': ' + f.label : (f.decimals ? S.formatDec : S.formatInt)); d.active = f.key; draw(); return; }
          rec.values[f.key] = p.value;
        }
        if (mid === 'glucose') { const u = def.units.find(x => x.v === d.unit); rec.unitOriginal = d.unit; rec.valueOriginal = rec.values.v; rec.values.mgdl = rec.values.v * u.factor; }
      }
      commitMeasurement(r, rec);
    };
    const cant = () => {
      let reason = null;
      const close = modal(h('div', null, h('h2', null, S.cantMeasure + ': ' + def.name), h('p', { class: 'muted' }, S.cantReasonTitle),
        h('div', { class: 'seg' }, S.cantReasons.map((t, i) => h('button', { class: 'opt', 'aria-pressed': 'false', onclick: e => { reason = t; e.currentTarget.parentNode.querySelectorAll('.opt').forEach(b => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); } }, icon(['tool', 'alert', 'unsure'][i] || 'info'), t))),
        h('div', { class: 'row', style: 'margin-top:14px' }, h('button', { class: 'btn', onclick: () => close() }, S.cancel), h('span', { class: 'spacer' }),
          h('button', { class: 'btn primary', onclick: () => { close(); commitMeasurement(r, Object.assign({ id: ST.uid('M'), measure: mid, values: {}, cant: true, cantReason: reason, seq: prevList.length + 1 }, stamp())); } }, S.cantSave))), { noClose: true });
    };
    const commitMeasurement = (rep, rec) => {
      rep.measurements.push(rec);
      delete rep.ui.draft[mid];
      // Bekleyen yeniden ölçüm hatırlatmasını tamamla
      rep.reminders.forEach(x => { if (x.kind === 'remeasure' && x.measure === mid && x.status !== 'done' && x.createdReal <= rec.tReal) { x.status = 'done'; x.doneReal = rec.tReal; x.doneBy = rec.id; } });
      afterChange(rep);
      if (onSaved) onSaved(); else { const ev2 = E.evaluate(rep); const f2 = flowSteps(rep, ev2); const i = f2.steps.indexOf('m:' + mid); rep.step = f2.steps[Math.min(f2.steps.length - 1, i + 1)]; saveReport(rep); renderFlow(rep.id, true); }
    };
    draw();
    return wrap;
  }

  /* ================= Sonuç ================= */
  function finishReport(r, ev) {
    let changed = false;
    // Eski kural sürümüyle oluşturulmuş bildirim: oluşturma sürümü korunur, yeni sürümle yeniden değerlendirme ayrıca kaydedilir
    if (r.rulesVersion !== R.version && !(r.reevaluations || []).some(x => x.rulesVersion === R.version)) {
      (r.reevaluations = r.reevaluations || []).push(Object.assign({ rulesVersion: R.version, fromRulesVersion: r.rulesVersion }, stamp()));
      changed = true;
    }
    if (r.status === 'draft') { r.status = 'active'; r.resultAt = stamp(); changed = true; delete app.flowUi[r.id + ':editing']; }
    // Kurala bağlı hatırlatmalar (tekrar ölçüm) — anahtar ile tekil
    ev.reminderProposals.forEach(p => { if (addReminder(r, p)) changed = true; });
    ev.items.forEach(it => { if (!r.shown[it.key]) { r.shown[it.key] = Object.assign({ title: it.title, level: it.level, steps: it.steps.map(s => s.text) }, stamp()); changed = true; } });
    if (changed) afterChange(r);
  }
  function addReminder(r, p) {
    if (r.reminders.some(x => x.key === p.key)) return false;
    const n = now();
    if (r.sessionId !== n.sessionId) return false; // önceki oturumdaki bildirim yeni oturumdan zamanlanmaz
    r.reminders.push({ id: ST.uid('H'), key: p.key, ruleKey: p.ruleKey, kind: p.kind, measure: p.measure, text: p.text, measurementId: p.measurementId,
      createdReal: n.real, createdSim: n.sim, dueSim: n.sim + p.afterMin * 60000, rateAtCreate: n.rate, sessionId: n.sessionId, status: 'pending' });
    return true;
  }

  function actionButtons(r, step, item) {
    const log = (r.actions[step.key] || []);
    const last = log[log.length - 1];
    const rec = (result) => {
      delete app.flowUi[r.id + ':cursor'];
      if (last && last.result === result) return;
      (r.actions[step.key] = r.actions[step.key] || []).push(Object.assign({ result, text: step.text, item: item && item.key }, stamp()));
      if (result === 'done' && item && item.doneReminders && step.key === item.steps[0].key) item.doneReminders.forEach(x => addReminder(r, { key: x.id + ':' + item.measurementId, ruleKey: x.id, kind: x.kind, measure: x.measure, afterMin: x.afterMin, text: x.text, measurementId: item.measurementId }));
      afterChange(r); rerenderResult(r);
    };
    return h('div', { class: 'acts' },
      last ? h('span', { class: 'tag ' + (last.result === 'done' ? 'done' : 'nd') }, (last.result === 'done' ? S.didAt : S.couldNotAt) + ' ' + clock(last.tReal)) : null,
      h('button', { class: 'btn sm', 'aria-pressed': last && last.result === 'done' ? 'true' : 'false', onclick: () => rec('done') }, icon('check'), S.didIt),
      h('button', { class: 'btn sm', 'aria-pressed': last && last.result === 'not_done' ? 'true' : 'false', onclick: () => rec('not_done') }, icon('no'), S.couldNot));
  }
  function stepsList(r, steps, item, withActions) {
    return h('ol', { class: 'steps' }, steps.map(st => {
      const na = st.cond === 'not_applicable', uv = st.cond === 'unverified';
      return h('li', { class: na ? 'na' : '' }, h('span', { class: 'stext' }, st.text),
        na ? h('span', { class: 'tag na' }, S.resNA) : uv ? h('span', { class: 'tag uv' }, S.resUnverified) : null,
        withActions && !na ? actionButtons(r, st, item) : null);
    }));
  }
  function rerenderResult(r) {
    if (location.hash.startsWith('#/kayit/')) renderRecord(r.id); else renderFlow(r.id);
  }

  function resultView(r, ev, inFlow) {
    const root = h('div', { class: 'stack' });
    const sec = (n, title, ...kids) => h('section', { class: 'panel res-section' }, h('h2', null, h('span', { class: 'n' }, n), title), ...kids);

    // 1. Dikkat gerektiren
    const att = h('ul', { class: 'info-list', style: 'margin-top:10px' });
    ev.urgent.forEach(i => att.append(h('li', null, h('span', { class: 'lvl urgent' }, S.lvlUrgent), i.title)));
    ev.checks.forEach(i => att.append(h('li', null, h('span', { class: 'lvl check' }, S.checkTitle + ': '), i.title)));
    ev.priority.forEach(i => att.append(h('li', null, h('span', { class: 'lvl ' + (i.level === 'info' ? 'info' : 'warn') }, i.level === 'info' ? S.lvlInfo : S.lvlPriority), i.title)));
    Object.values(ev.vitals).forEach(v => { v.matches.filter(m => ['out', 'invalid', 'info', 'in'].includes(m.rule.level) && !m.rule.silent).forEach(m => att.append(h('li', null, h('span', { class: 'lvl ' + m.rule.level }, MD(v.measure).short + ': '), VL(m.rule)))); });
    ev.notEvaluable.forEach(t => att.append(h('li', null, h('span', { class: 'lvl check' }, S.resInsufficient + ': '), t)));
    if (r.uncovered) att.append(h('li', null, h('b', null, S.uncoveredTitle + '. '), S.uncoveredText));
    if (!ev.urgent.length && !ev.checks.length) att.append(h('li', null, S.resNoUrgent));
    root.append(sec(1, S.resAttention, att, h('p', { class: 'muted small' }, S.resNoDiag)));

    // 2. Şimdi yap: tek seferde tek adım
    const queue = actionQueue(r, ev);
    root.append(sec(2, S.resNow, stepCard(r, ev, queue),
      ev.items.some(i => i.kind === 'glucose') ? h('div', { class: 'state-update' }, h('p', { class: 'small', style: 'font-weight:700' }, S.gluStateTitle), h('p', { class: 'small muted' }, S.gluStateHint),
        questionPanel(r, ['q_awake', 'q_swallow'], null, null, () => rerenderResult(r))) : null,
      allStepsBox(r, ev)));

    // 3. Ölçümler: akışı durdurmaz
    const mBox = measuresBox(r, ev);
    if (mBox) root.append(sec(3, S.measTitle, mBox));

    // 4. Takip
    root.append(sec(mBox ? 4 : 3, S.resFollow, followView(r, ev)));

    // Kabin bağlamı (ilgili ölçümler)
    const cab = cabinContextBox(r, ev);
    if (cab) root.append(h('section', { class: 'panel' }, h('h2', null, S.cabinRelevant), h('p', { class: 'muted small' }, S.cabinHint + ' ' + S.cabinSnapshotScope), cab));

    // Ek bilgi (isteğe bağlı): kararı şimdi değiştirmeyen sorular
    const deferred = ev.neededQuestions.filter(isDeferred);
    const extraDone = deferred.filter(q => r.answers[q]).length + (r.onset ? 1 : 0);
    root.append(h('section', { class: 'panel' }, h('details', { class: 'more', open: !!app.flowUi[r.id + ':extraOpen'], ontoggle: e => { app.flowUi[r.id + ':extraOpen'] = e.currentTarget.open; } },
      h('summary', null, h('h2', { style: 'display:inline' }, S.extraTitle), h('span', { class: 'chip plain', style: 'margin-left:10px' }, extraDone + '/' + (deferred.length + 1))),
      h('p', { class: 'muted small' }, S.extraHint),
      onsetPanel(r, () => { app.flowUi[r.id + ':extraOpen'] = true; rerenderResult(r); }),
      deferred.length ? questionPanel(r, deferred, null, null, () => { app.flowUi[r.id + ':extraOpen'] = true; rerenderResult(r); }) : null)));

    // 5. Neden
    root.append(h('section', { class: 'panel' }, h('details', { class: 'more' }, h('summary', null, h('h2', { style: 'display:inline' }, S.resWhy)), whyView(r, ev))));
    root.append(h('p', { class: 'muted' }, S.resOpen));
    if (inFlow || r.status !== 'draft') root.append(h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => { app.flowUi[r.id + ':editing'] = true; r.step = 'symptoms'; saveReport(r); location.hash = '#/bildirim/' + r.id; renderFlow(r.id, true); } }, S.editAnswers)));
    return root;
  }

  /* Uygulanacak adımlar sırası: acil → dışlanamadı → öncelikli → kart ilk adımları (kaynaklarda kartlar arası öncelik yok: seçim sırası) */
  function actionQueue(r, ev) {
    const q = []; const seen = new Set();
    const push = (st, item, label, level) => { if (!st || seen.has(st.key) || st.cond === 'not_applicable') return; seen.add(st.key); q.push({ st, item, label, level }); };
    ev.urgent.concat(ev.checks, ev.priority.filter(i => i.level !== 'info'), ev.priority.filter(i => i.level === 'info'))
      .forEach(it => it.steps.forEach(st => push(st, it, it.title, it.level)));
    ev.cards.forEach(c => c.first.forEach(st => push(st, null, c.name + ' ' + S.resCardSteps, 'card')));
    if (!q.length && r.uncovered) E.resolveSteps('common:cs_tum_kartlar:first').forEach(st => push(st, null, S.uncoveredTitle, 'card'));
    return q;
  }
  function stepCard(r, ev, queue) {
    if (!queue.length) return h('p', { class: 'muted' }, '—');
    const undone = queue.findIndex(x => !(r.actions[x.st.key] || []).length);
    let cur = app.flowUi[r.id + ':cursor'];
    if (typeof cur !== 'number' || cur < 0 || cur >= queue.length) cur = undone;
    if (cur < 0) return h('div', { class: 'step-card done' }, icon('yes'), h('div', null, h('h3', null, S.allStepsDone), h('p', { class: 'small' }, S.resOpen)),
      h('button', { class: 'btn sm', onclick: () => { app.flowUi[r.id + ':cursor'] = 0; rerenderResult(r); } }, icon('back'), S.reviewSteps));
    const x = queue[cur];
    const lvl = x.level === 'urgent' ? 'urgent' : x.level === 'check' ? 'check' : x.level === 'card' ? 'card' : 'warn';
    const log = r.actions[x.st.key] || []; const last = log[log.length - 1];
    const move = d => { app.flowUi[r.id + ':cursor'] = Math.max(0, Math.min(queue.length - 1, cur + d)); rerenderResult(r); };
    return h('div', { class: 'step-card lv-' + lvl },
      h('div', { class: 'row' }, h('span', { class: 'step-from' }, x.level === 'urgent' ? icon('alert') : x.level === 'check' ? icon('unsure') : icon('next'), x.label),
        h('span', { class: 'spacer' }), h('span', { class: 'chip plain' }, tpl(S.stepNofM, { a: cur + 1, b: queue.length }))),
      x.level === 'check' ? h('p', { class: 'small' }, S.checkNote) : null,
      h('p', { class: 'step-text' }, x.st.text, x.st.cond === 'unverified' ? h('span', { class: 'tag uv' }, S.resUnverified) : null),
      last ? h('p', { class: 'small' }, h('span', { class: 'tag ' + (last.result === 'done' ? 'done' : 'nd') }, (last.result === 'done' ? S.didAt : S.couldNotAt) + ' ' + clock(last.tReal))) : null,
      h('div', { class: 'step-acts' }, actionButtons(r, x.st, x.item)),
      h('div', { class: 'row', style: 'margin-top:8px' },
        h('button', { class: 'btn sm ghost', disabled: cur === 0, onclick: () => move(-1) }, icon('back'), S.prevStep),
        h('span', { class: 'spacer' }),
        h('button', { class: 'btn sm ghost', disabled: cur === queue.length - 1, onclick: () => move(1) }, S.skipStep, icon('next'))));
  }
  function allStepsBox(r, ev) {
    const box = h('div');
    const levelCls = l => (l === 'urgent' ? 'urgent' : l === 'check' ? 'check' : l === 'info' ? 'info' : 'warn');
    const seen = new Set();
    ev.urgent.concat(ev.checks, ev.priority).forEach(it => {
      const steps = it.steps.filter(st => !seen.has(st.key)); steps.forEach(st => seen.add(st.key));
      box.append(h('div', { class: 'cardblock' }, h('h3', { class: 'lvl ' + levelCls(it.level) }, it.title), steps.length ? stepsList(r, steps, it, true) : h('p', { class: 'small muted' }, S.stepsAboveShort)));
    });
    ev.cards.forEach(c => {
      const firsts = c.first.filter(st => !seen.has(st.key));
      box.append(h('div', { class: 'cardblock' },
        h('h3', null, icon(R.symptomIcons[c.id] || 'info'), c.name + ' ' + S.resCardSteps, c.origin === 'added' ? h('span', { class: 'chip plain' }, S.addedByRule) : null),
        firsts.length ? stepsList(r, firsts, null, true) : null,
        c.next.length ? h('div', { class: 'caution' }, h('div', { class: 'small', style: 'font-weight:700' }, icon('alert'), S.resIfChanges), stepsList(r, c.next, null, false)) : null));
    });
    if (ev.cards.length > 1) box.prepend(h('p', { class: 'small muted' }, S.noCardPriority));
    return h('details', { class: 'more', open: !!app.flowUi[r.id + ':allOpen'], ontoggle: e => { app.flowUi[r.id + ':allOpen'] = e.currentTarget.open; } },
      h('summary', null, S.allSteps), box);
  }
  /* Ölçümden sonra bir müdahale (adım «Yaptım») veya kişinin durumuna ilişkin yanıt değişikliği oldu mu?
     Evrensel bir geçerlilik süresi yoktur (Kişisel ölçümler K03/K04); yalnızca «daha sonra olay oldu» bilgisi gösterilir. */
  function laterEventAfter(r, tReal) {
    const acts = Object.values(r.actions || {}).flat().filter(a => a.result === 'done').map(a => a.tReal);
    const changes = (r.changeLog || []).filter(c => /^answer:(t_|q_|f_)/.test(c.field)).map(c => c.tReal);
    return acts.concat(changes).some(t => t > tReal);
  }

  /* Önerilen ve kaydedilmiş ölçümler: her biri tek dokunuşla açılır veya ertelenir */
  function measuresBox(r, ev) {
    const ids = R.measureOrder.filter(m => ev.neededMeasures.some(x => x.id === m) || r.measurements.some(x => x.measure === m));
    if (!ids.length) return null;
    r.deferredMeasures = r.deferredMeasures || {};
    const list = h('div', { class: 'meas-list' });
    ids.forEach(mid => {
      const def = MD(mid); const v = ev.vitals[mid]; const need = ev.neededMeasures.find(x => x.id === mid);
      const deferred = r.deferredMeasures[mid] && !v;
      let status, cls, acts;
      if (v && v.cant) { status = S.measCant; cls = 'check'; acts = [h('a', { class: 'btn sm primary', href: '#/bildirim/' + r.id + '/olc/' + mid }, icon('keypad'), S.measTryAgain)]; }
      else if (v) {
        const older = laterEventAfter(r, v.last.tReal);
        const top = v.matches.filter(m => !m.rule.silent).map(m => ({ lvl: m.escalated ? 'urgent' : m.rule.level, label: VL(m.rule) }))
          .sort((a, b) => E.LEVEL_RANK[a.lvl] - E.LEVEL_RANK[b.lvl])[0];
        status = E.describeMeasurement(v.last).split(': ').slice(1).join(': ') + ' · ' + clock(v.last.tReal) + (v.count > 1 ? ' · ' + tpl(S.nthMeasure, { n: v.count }) : '');
        cls = top ? top.lvl : 'info';
        acts = [top ? h('span', { class: 'lvl ' + top.lvl + ' small' }, top.label) : null, older ? h('span', { class: 'tag uv' }, S.measOlder) : null, h('a', { class: 'btn sm', href: '#/bildirim/' + r.id + '/olc/' + mid }, icon('keypad'), S.remeasure)];
      } else if (deferred) {
        status = S.measDeferred + ' · ' + clock(r.deferredMeasures[mid].tReal); cls = 'pending';
        acts = [h('a', { class: 'btn sm primary', href: '#/bildirim/' + r.id + '/olc/' + mid }, icon('keypad'), S.measNow)];
      } else {
        status = need ? need.reasons[0].card + (need.reasons[0].when ? ' · ' + need.reasons[0].when : '') : ''; cls = 'todo';
        acts = [h('a', { class: 'btn sm primary', href: '#/bildirim/' + r.id + '/olc/' + mid }, icon('keypad'), S.measDo),
                h('button', { class: 'btn sm', onclick: () => { r.deferredMeasures[mid] = stamp(); r.changeLog.push(Object.assign({ field: 'deferMeasure', to: mid }, stamp())); afterChange(r); rerenderResult(r); } }, icon('clock'), S.measLater)];
      }
      list.append(h('div', { class: 'meas-row st-' + cls }, h('div', { class: 'meas-ic' }, icon(MEAS_ICON[mid] || 'keypad')),
        h('div', { class: 'meas-main' }, h('div', { style: 'font-weight:700' }, def.name), h('div', { class: 'small muted' }, status)),
        h('div', { class: 'meas-acts' }, acts)));
    });
    return h('div', null, h('p', { class: 'small muted' }, ev.urgent.length ? S.measUrgentFirst : S.measHint), list);
  }

  function followView(r, ev) {
    const box = h('div');
    const n = now();
    const rems = r.reminders.slice().sort((a, b) => a.dueSim - b.dueSim);
    if (rems.length) box.append(h('ul', { class: 'alist' }, rems.map(x => {
      const other = x.sessionId !== n.sessionId;
      const st = x.status === 'done' ? S.reminderDone : other ? S.reminderOtherSession : x.status === 'due' ? S.reminderDue : S.reminderPending;
      const kids = [h('div', { style: 'font-weight:700' }, RT(x)), h('div', { class: 'small muted num' }, st + ' · ' + tpl(S.reminderAt, { t: simClock(x.dueSim) }) + (other ? '' : ' · ' + S.remaining + ' ' + (x.status === 'pending' ? simClock(Math.max(0, x.dueSim - n.sim)) : '—')))];
      if (x.kind === 'remeasure' && x.status !== 'done') kids.push(h('div', { class: 'acts' }, h('a', { class: 'btn sm primary', href: '#/bildirim/' + r.id + '/olc/' + x.measure }, S.remeasure)));
      if (x.kind === 'check' && x.status !== 'done' && x.status !== 'pending') kids.push(h('div', { class: 'acts' }, h('span', null, S.improved), ['yes', 'no', 'unsure'].map(v => h('button', { class: 'btn sm', onclick: () => { x.response = v; x.status = 'done'; x.doneReal = Date.now(); afterChange(r); rerenderResult(r); } }, qLabel[v]))));
      if (x.kind === 'check' && x.response) kids.push(h('div', { class: 'small' }, S.improved + ' → ' + qLabel[x.response]));
      return h('li', { class: x.status === 'due' ? 'warn' : x.status === 'done' ? 'stale' : 'info' }, h('div', { class: 'ico' }, icon(x.status === 'done' ? 'check' : 'bell')), h('div', null, kids));
    })));
    else box.append(h('p', { class: 'muted' }, S.noReminders));
    // Burun kanaması süre sayacı (kaynak: 10–15 dakika)
    if (ev.active.includes('burun_kanamasi') && !r.reminders.some(x => x.ruleKey === 'nose_10')) {
      box.append(h('div', { class: 'row', style: 'margin-top:12px' }, h('button', { class: 'btn sm', onclick: () => {
        addReminder(r, { key: 'nose_10', ruleKey: 'nose_10', kind: 'timer', afterMin: 10, text: 'Burun sıkma: 10 dakika doldu (kart: 10–15 dakika kesintisiz).' });
        addReminder(r, { key: 'nose_15', ruleKey: 'nose_15', kind: 'timer', afterMin: 15, text: 'Burun sıkma: 15 dakika doldu.' });
        afterChange(r); rerenderResult(r);
      } }, icon('clock'), S.noseStart)));
    }
    box.append(h('div', { class: 'row', style: 'margin-top:12px' }, h('button', { class: 'btn sm', onclick: () => { r.snapshots.push(snapshot('followup')); afterChange(r); rerenderResult(r); } }, icon('plus'), S.cabinAddFollow)));
    box.append(h('p', { class: 'small muted' }, S.remindersNote));
    return box;
  }

  function whyView(r, ev) {
    const box = h('div', { class: 'stack', style: 'margin-top:10px' });
    box.append(h('div', null, h('h3', null, S.whySymptoms), h('p', null, ev.selected.map(id => SN(id)).join(', ') || '—', r.uncovered ? ' + ' + S.notInList : '')));
    const added = ev.active.filter(id => !ev.selected.includes(id));
    if (added.length) box.append(h('div', null, h('h3', null, S.whyAdded), h('ul', { class: 'info-list' }, added.map(id => h('li', null, SN(id))))));
    box.append(h('div', null, h('h3', null, S.onsetLabel), h('p', null, !r.onset ? '—' : r.onset.kind === 'now' ? S.onsetNow : r.onset.kind === 'ago' ? tpl(S.onsetAgoDuring, { m: r.onset.minutes }) : S.onsetUnknown)));
    const ans = Object.entries(r.answers);
    box.append(h('div', null, h('h3', null, S.whyAnswers), h('div', { class: 'tblwrap' }, h('table', { class: 'tbl' }, h('tbody', null, ans.map(([q, a]) => h('tr', null, h('td', null, QD(q) ? QD(q).text : q),
      h('td', null, a.v === 'num' ? fmtNum(a.extra.num, 1) + ' ' + QD(q).unit : qLabel[a.v] || a.v), h('td', { class: 'small muted num' }, clock(a.tReal)))))))));
    if (r.measurements.length) box.append(h('div', null, h('h3', null, S.whyMeasures), h('div', { class: 'tblwrap' }, h('table', { class: 'tbl' }, h('tbody', null, r.measurements.map(m => {
      const v = ev.vitals[m.measure]; const isLast = v && v.last.id === m.id;
      const ctx = m.ctx && MD(m.measure).ctx ? MD(m.measure).ctx.options.find(o => o.v === m.ctx) : null;
      return h('tr', null, h('td', null, E.describeMeasurement(m) + (ctx ? ' · ' + ctx.label : '') + (m.seq > 1 ? ' · ' + tpl(S.nthMeasure, { n: m.seq }) : '') + (m.cantReason ? ' · ' + m.cantReason : '')),
        h('td', null, isLast ? v.matches.filter(x => !x.rule.silent).map(x => h('div', { class: 'lvl ' + (x.escalated ? 'urgent' : x.rule.level) }, VL(x.rule))) : h('span', { class: 'muted small' }, S.prevMeasurement)),
        h('td', { class: 'small muted num' }, clock(m.tReal) + ' · sim ' + simClock(m.tSim)));
    }))))));
    box.append(h('div', null, h('h3', null, S.whyCabin), r.snapshots.map(s => h('div', null, h('p', { class: 'small' }, h('b', null, (s.kind === 'initial' ? S.initialSnap : S.followSnap) + ' · ' + clock(s.tReal))), snapshotTable(s)))));
    const rules = ev.items.map(i => h('li', null, i.title + (i.reasons.length ? ' — ' + i.reasons.join('; ') : '')));
    box.append(h('div', null, h('h3', null, S.whyRules), rules.length ? h('ul', { class: 'info-list' }, rules) : h('p', { class: 'muted' }, '—')));
    if (ev.notEvaluable.length) box.append(h('div', null, h('h3', null, S.whyNotEval), h('ul', { class: 'info-list' }, ev.notEvaluable.map(t => h('li', null, t)))));
    const acts = Object.entries(r.actions);
    if (acts.length) box.append(h('div', null, h('h3', null, S.stepLog), h('ul', { class: 'info-list' }, acts.flatMap(([k, l]) => l.map(a => h('li', null, (a.result === 'done' ? S.didAt : S.couldNotAt) + ' ' + clock(a.tReal) + ': ' + stepTextByKey(k, a.text)))))));
    if (r.evaluations.length) box.append(h('div', null, h('h3', null, S.evalHistory), h('p', { class: 'small muted' }, S.evalHistoryNote),
      h('ul', { class: 'info-list' }, r.evaluations.slice(-10).map(e => h('li', { class: 'small' }, clock(e.tReal) + ': ' + (e.items.map(i => itemTitleByKey(i.key, i.title)).join(' · ') || S.noRuleTriggered))))));
    box.append(h('p', { class: 'small muted' }, tpl(S.rulesVersion, { v: r.rulesVersion }) + ' · ' + tpl(S.sessionOf, { s: 'S-' + r.sessionNo })));
    (r.reevaluations || []).forEach(x => box.append(h('p', { class: 'small muted' }, tpl(S.reevaluatedWith, { v: x.rulesVersion, old: x.fromRulesVersion, t: dateTime(x.tReal) }))));
    return box;
  }

  /* ================= Kayıtlar ================= */
  function renderReports() {
    document.body.classList.remove('in-flow');
    renderTop('reports'); document.getElementById('fab').innerHTML = '';
    const main = document.getElementById('main'); main.innerHTML = '';
    const list = ST.listReports();
    main.append(h('div', { class: 'section-title' }, h('h1', null, S.reportsTitle), h('button', { class: 'btn report', id: 'btn-report', onclick: startReport }, icon('plus'), S.reportProblem)));
    if (!list.length) { main.append(h('p', { class: 'muted' }, S.reportsEmpty)); return; }
    main.append(h('ul', { class: 'rlist' }, list.map(r => {
      const pend = r.reminders.filter(x => x.status !== 'done').length;
      const ev = E.evaluate(r);
      return h('li', { class: 'ritem' },
        h('div', { class: 'meta' }, h('div', { class: 'title' }, tpl(S.reportNo, { n: r.no }) + ' · ' + dateTime(r.createdReal)),
          h('div', null, (r.symptoms.map(id => SN(id)).concat(r.uncovered ? [S.notInList] : [])).join(', ') || '—'),
          h('div', { class: 'row', style: 'margin-top:6px;gap:6px' },
            h('span', { class: 'chip ' + (r.status === 'draft' ? 'warn' : 'plain') }, r.status === 'draft' ? S.statusDraft : S.statusActive),
            ev.urgent.length ? h('span', { class: 'chip urgent' }, icon('alert'), tpl(S.urgentCount, { n: ev.urgent.length })) : null,
            pend ? h('span', { class: 'chip plain' }, icon('bell'), tpl(S.remCount, { n: pend })) : null,
            h('span', { class: 'chip plain' }, tpl(S.sessionOf, { s: 'S-' + r.sessionNo })))),
        h('div', { class: 'ritem-acts' },
          h('a', { class: 'btn', href: r.status === 'draft' ? '#/bildirim/' + r.id : '#/kayit/' + r.id }, r.status === 'draft' ? S.continue : S.open),
          h('button', { class: 'btn sm ghost del', 'aria-label': tpl(S.deleteReportAria, { n: r.no }), onclick: () => confirmDelete(r) }, icon('trash'), S.del)));
    })));
  }

  function confirmDelete(r) {
    let busy = false;
    const items = [tpl(S.deleteCounts, { m: r.measurements.length, s: r.snapshots.length, r: r.reminders.length })];
    const close = modal(h('div', null,
      h('h2', null, tpl(S.deleteTitle, { n: r.no })),
      h('p', null, dateTime(r.createdReal) + ' · ' + ((r.symptoms.map(id => SN(id)).concat(r.uncovered ? [S.notInList] : [])).join(', ') || '—')),
      h('p', null, S.deleteText),
      h('p', { class: 'small muted' }, S.deleteIncludes + ': ' + items.join(', ') + '.'),
      r.status === 'draft' ? h('p', { class: 'small lvl warn' }, S.deleteDraftNote) : null,
      h('div', { class: 'row', style: 'margin-top:14px' },
        h('button', { class: 'btn', onclick: () => close() }, S.cancel), h('span', { class: 'spacer' }),
        h('button', { class: 'btn danger', onclick: e => {
          if (busy) return; busy = true; e.currentTarget.disabled = true;
          const ok = ST.deleteReport(r.id);
          close();
          if (!ok) { bannerArea(); modal(h('div', null, h('h2', null, S.deleteFailed), h('p', null, S.deleteFailedText))); }
          dueCache = []; checkReminders(); renderReports(); bannerArea();
        } }, icon('trash'), S.deleteConfirm))), { noClose: true });
  }
  function renderRecord(id) {
    const r = ST.getReport(id); if (!r) { location.hash = '#/kayitlar'; return; }
    if (r.status === 'draft') { location.hash = '#/bildirim/' + id; return; }
    document.body.classList.remove('in-flow');
    renderTop('reports'); document.getElementById('fab').innerHTML = '';
    const main = document.getElementById('main'); const y = window.scrollY; main.innerHTML = '';
    const ev = E.evaluate(r);
    finishReport(r, ev);
    main.append(h('div', { class: 'flow' }, h('div', { class: 'row', style: 'margin-bottom:12px' }, h('a', { class: 'btn sm ghost', href: '#/kayitlar' }, icon('back'), S.reportsTitle)),
      h('div', { class: 'row' }, h('h1', null, tpl(S.reportNo, { n: r.no })), h('span', { class: 'chip plain' }, S.statusActive), h('span', { class: 'spacer' }), h('span', { class: 'muted small' }, dateTime(r.createdReal))),
      h('div', { style: 'margin-top:12px' }, resultView(r, E.evaluate(r), false))));
    window.scrollTo(0, y);
  }
  function renderRemeasure(id, mid) {
    const r = ST.getReport(id); if (!r || !MD(mid)) { location.hash = '#/kayitlar'; return; }
    document.body.classList.remove('in-flow');
    renderTop('reports'); document.getElementById('fab').innerHTML = '';
    const main = document.getElementById('main'); main.innerHTML = '';
    const ev = E.evaluate(r);
    const back = r.status === 'draft' ? '#/bildirim/' + id : '#/kayit/' + id;
    const again = r.measurements.some(m => m.measure === mid);
    main.append(h('div', { class: 'flow' }, h('div', { class: 'row', style: 'margin-bottom:12px' }, h('a', { class: 'btn sm ghost', href: back }, icon('back'), tpl(S.reportNo, { n: r.no }))),
      urgentBox(r, ev), measurePanel(r, ev, mid, again, () => { location.hash = nextFollowup(id) || back; })));
  }
  /* Ölçümün gerektirdiği, henüz yanıtlanmamış ilk takip sorusu (ör. düşük glukozda uyanıklık/yutma) */
  function nextFollowup(id) {
    const r = ST.getReport(id); if (!r) return null;
    const ev = E.evaluate(r);
    for (const m of Object.keys(ev.followupByMeasure || {})) {
      const q = (ev.followupByMeasure[m] || []).find(x => !r.answers[x]);
      if (q) return '#/bildirim/' + id + '/soru/' + q;
    }
    return null;
  }
  function renderFollowQ(id, qid) {
    const r = ST.getReport(id); if (!r || !QD(qid)) { location.hash = '#/kayitlar'; return; }
    document.body.classList.remove('in-flow');
    renderTop('reports'); document.getElementById('fab').innerHTML = '';
    const main = document.getElementById('main'); main.innerHTML = '';
    const ev = E.evaluate(r);
    const back = r.status === 'draft' ? '#/bildirim/' + id : '#/kayit/' + id;
    main.append(h('div', { class: 'flow' }, h('div', { class: 'row', style: 'margin-bottom:12px' }, h('a', { class: 'btn sm ghost', href: back }, icon('back'), tpl(S.reportNo, { n: r.no }))),
      urgentBox(r, ev), singleQuestion(r, qid, ev, () => { location.hash = nextFollowup(id) || back; })));
  }

  /* ================= Simülatör paneli ================= */
  const simUi = { pick: null, sensor: 'cabin_ppco2', manual: null };
  function renderSim() {
    document.body.classList.remove('in-flow');
    renderTop('sim'); document.getElementById('fab').innerHTML = '';
    const main = document.getElementById('main'); main.innerHTML = '';
    const st = SIM.state;
    const curScen = st.mode === 'manual' ? 'manual' : (S.scenarios[st.scenario] ? st.scenario : 'normal');
    if (!S.scenarios[simUi.pick]) simUi.pick = curScen;
    if (!simUi.manual) simUi.manual = Object.assign({}, st.manualTargets);
    const pn = SIM.pauseNote;
    main.append(h('div', { class: 'section-title' }, h('h1', null, S.simTitle)),
      h('p', { class: 'muted' }, S.simWarn),
      h('div', { class: 'grid2', style: 'margin-top:12px' },
        h('section', { class: 'panel' }, h('h2', null, S.simSession),
          h('dl', { class: 'kv', style: 'margin-top:10px' }, h('dt', null, S.session), h('dd', null, 'S-' + st.sessionNo),
            h('dt', null, S.simStarted), h('dd', null, dateTime(st.startedReal)),
            h('dt', null, S.simElapsed), h('dd', { id: 'sim-elapsed' }, simClock(st.simMs)),
            h('dt', null, S.simScenario), h('dd', null, S.scenarios[curScen].name + (st.recovering ? ' · ' + S.simRecovering : '') + (st.failSensor ? ' · ' + (st.failSensor === 'all' ? S.simAllStop : CM(st.failSensor).name) : ''))),
          pn ? h('p', { class: 'small muted' }, tpl(S.simPaused, { m: fmtNum((pn.toReal - pn.fromReal) / 60000, 1) })) : null,
          SIM.lastError ? h('p', { class: 'small lvl urgent', role: 'alert' }, S.simError + ' (' + clock(SIM.lastError.tReal) + ')') : null,
          h('h3', { style: 'margin-top:14px' }, S.simSpeed),
          h('div', { class: 'seg', style: 'margin-top:6px' }, [[1, S.simX1], [60, S.simX60]].map(([v, l]) => h('button', { class: 'opt', 'aria-pressed': st.rate === v ? 'true' : 'false', onclick: () => { SIM.setRate(v); renderSim(); } }, l))),
          h('div', { class: 'row', style: 'margin-top:16px' },
            h('button', { class: 'btn', disabled: st.recovering || (curScen === 'normal' && !st.failSensor), onclick: () => { SIM.startRecovery(); simUi.pick = null; renderSim(); } }, S.simRecover),
            h('button', { class: 'btn', onclick: () => {
              const close = modal(h('div', null, h('h2', null, S.simReset), h('p', null, S.simResetConfirm), h('div', { class: 'row', style: 'margin-top:12px' }, h('button', { class: 'btn', onclick: () => close() }, S.cancel), h('span', { class: 'spacer' }),
                h('button', { class: 'btn danger', onclick: () => { close(); const n0 = now(); const old = SIM.reset(); C.closeSession(app.alerts, old, n0.sim, n0.real); ST.set('alerts', app.alerts.slice(-300)); simUi.pick = null; simUi.manual = null; app.assess = C.assess(SRC.samples, now().sim, Date.now()); renderSim(); } }, S.confirm))), { noClose: true });
            } }, S.simReset))),
        h('section', { class: 'panel' }, h('h2', null, S.simCurrent), h('div', { id: 'sim-values', style: 'margin-top:10px' }))),
      h('section', { class: 'panel', style: 'margin-top:16px' }, h('h2', null, S.simScenario), h('p', { class: 'muted small' }, S.simOneScenario),
        h('div', { class: 'scen', style: 'margin-top:10px' }, Object.keys(S.scenarios).map(k => h('button', { class: 'opt', 'aria-pressed': simUi.pick === k ? 'true' : 'false', onclick: () => { simUi.pick = k; renderSim(); } },
          h('span', { class: 'scen-name' }, icon(({ normal: 'yes', co2_rise: 'trendup', depress: 'gauge', heat_humid: 'thermo', sensor: 'off', manual: 'sliders' })[k]), S.scenarios[k].name, curScen === k ? h('span', { class: 'chip ok', style: 'margin-left:8px' }, S.simActive) : null), h('span', { class: 'd' }, S.scenarios[k].desc)))),
        simUi.pick === 'sensor' ? h('div', { style: 'margin-top:12px' }, h('h3', null, S.simSensorPick), h('div', { class: 'seg', style: 'margin-top:6px' },
          R.cabin.order.concat('all').map(id => h('button', { class: 'opt', 'aria-pressed': simUi.sensor === id ? 'true' : 'false', onclick: () => { simUi.sensor = id; renderSim(); } }, id === 'all' ? S.simAllStop : CM(id).name)))) : null,
        simUi.pick === 'manual' ? h('div', { style: 'margin-top:12px' }, h('h3', null, S.simManual), h('div', { class: 'seg', style: 'margin-top:6px' },
          [['pressure', 'cabin_pressure'], ['co2', 'cabin_ppco2'], ['rh', 'cabin_relative_humidity'], ['temp', 'cabin_temperature']].map(([k, id]) => {
            const m = CM(id);
            return h('button', { class: 'opt', onclick: () => numberModal(tpl(S.targetOf, { name: m.name }), m.unit, true, simUi.manual[k], v => { simUi.manual[k] = v; renderSim(); }) }, m.name + ': ' + fmtNum(simUi.manual[k], 1) + ' ' + m.unit);
          })), h('p', { class: 'small muted' }, S.ppo2Formula)) : null,
        h('div', { class: 'row', style: 'margin-top:14px' }, h('button', { class: 'btn primary', onclick: () => {
          const pick = simUi.pick;
          const ok = pick === 'manual' ? (SIM.setManual(simUi.manual), true) : SIM.runScenario(pick, { sensor: simUi.sensor });
          if (!ok) console.error('Bilinmeyen senaryo', pick);
          renderSim();
        } }, simUi.pick === 'manual' ? S.simManualApply : S.simRun + ': ' + S.scenarios[simUi.pick].name))));
    updateSim();
  }
  function updateSim() {
    const el = document.getElementById('sim-values'); if (!el || !app.assess) return;
    const e2 = document.getElementById('sim-elapsed'); if (e2) e2.textContent = simClock(SIM.state.simMs);
    el.replaceChildren(h('table', { class: 'tbl' }, h('tbody', null, R.cabin.order.map(id => { const m = CM(id), r = app.assess.readings[id];
      return h('tr', null, h('td', null, m.name), h('td', { class: 'num' }, r.value === null ? '—' : fmtNum(r.value, m.decimals + 1) + ' ' + m.unit), h('td', null, r.status === 'ok' ? S.stOk : r.status === 'stale' ? S.stStale : S.stMissing)); }))));
  }

  /* ================= Hatırlatmalar ================= */
  let dueCache = [];
  function dueReminders() { return dueCache; }
  function checkReminders() {
    const n = now(); const due = [];
    let anyChange = false;
    ST.listReports().forEach(r => {
      let ch = false;
      r.reminders.forEach(x => {
        if (x.status === 'pending' && x.sessionId === n.sessionId && x.dueSim <= n.sim) { x.status = 'due'; x.dueReal = n.real; ch = true; }
        if (x.status === 'due') due.push({ r, rem: x });
      });
      if (ch) { ST.saveReport(r); anyChange = true; }
    });
    const sig = due.map(d => d.rem.id).join();
    if (sig !== dueCache.map(d => d.rem.id).join() || anyChange) { dueCache = due; bannerArea(); if (anyChange && (location.hash.startsWith('#/kayit/'))) route(); }
  }

  /* Dil değişimi: tüm görünüm seçili dilde yeniden çizilir; kayıtlar değişmez */
  /* Açık ↔ koyu: şu an görünen temanın tersine geçer ve seçimi saklar */
  function toggleTheme() {
    const next = effectiveTheme() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, JSON.stringify(next)); } catch (e) { /* saklanamazsa yalnızca bu oturumda */ }
    document.documentElement.setAttribute('data-theme', next);
    const y = window.scrollY; app.lastAlertSig = ''; route(); window.scrollTo(0, y);
  }

  function setLanguage(l) {
    if (I.lang === l) return;
    I.setLang(l);
    document.title = S.appName;
    app.lastAlertSig = '';
    const y = window.scrollY;
    route();
    window.scrollTo(0, y);
  }

  /* ================= Yönlendirme ve döngü ================= */
  function route() {
    const hsh = location.hash || '#/';
    document.body.classList.remove('urgent-mode');
    const m = hsh.match(/^#\/bildirim\/([^/]+)(?:\/(olc|soru)\/([^/]+))?$/);
    document.querySelectorAll('.modal-bg').forEach(x => x.remove());
    if (m && m[2] === 'olc') { app.view = 'remeasure'; renderRemeasure(m[1], m[3]); }
    else if (m && m[2] === 'soru') { app.view = 'followq'; renderFollowQ(m[1], m[3]); }
    else if (m) { app.view = 'flow'; renderFlow(m[1]); }
    else if (hsh.startsWith('#/kayit/')) { app.view = 'record'; renderRecord(hsh.slice(8)); }
    else if (hsh === '#/kayitlar') { app.view = 'reports'; renderReports(); }
    else if (hsh === '#/simulator') { app.view = 'sim'; if (hsh !== app.lastHash) simUi.pick = null; renderSim(); }
    else { app.view = 'home'; renderHome(); }
    if (hsh !== app.lastHash) { window.scrollTo(0, 0); app.lastHash = hsh; }
    dueCache = []; checkReminders(); bannerArea();
  }

  function onTick() {
    const n = now();
    app.assess = C.assess(SRC.samples, n.sim, n.real);
    if (C.updateAlerts(app.alerts, app.assess, { sessionId: n.sessionId, nowSim: n.sim, nowReal: n.real })) ST.set('alerts', app.alerts.slice(-300));
    updateStatusLine();
    if (app.view === 'home') updateHome();
    if (app.view === 'sim') updateSim();
    checkReminders();
  }

  function boot() {
    document.title = S.appName;
    document.documentElement.lang = I.lang;
    ST.onChange(() => bannerArea());
    SRC.start();
    const n = now();
    app.assess = C.assess(SRC.samples, n.sim, n.real);
    SRC.subscribe(onTick);
    window.addEventListener('hashchange', route);
    route();
    checkReminders();
  }
  document.addEventListener('DOMContentLoaded', boot);
})();
