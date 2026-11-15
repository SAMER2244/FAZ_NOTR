/*
 * Dil katmanı / Language layer.
 * - S: arayüz metinleri (seçili dil, eksikse Türkçe yedek + eksik listesi)
 * - c(path, tr): içerik çevirisi (kart, soru, kural); Türkçede kaynak metin döner
 * Seçim yerel olarak saklanır; kaynak metinler ve iç kaynak alıntıları Türkçe kalır.
 */
(function (g) {
  const KEY = 'cm1.lang';
  let lang = 'tr';
  try { const v = JSON.parse(g.localStorage.getItem(KEY)); if (v === 'en' || v === 'tr') lang = v; } catch (e) { /* varsayılan */ }
  const UI = { tr: g.CM_STRINGS || {}, en: g.CM_STRINGS_EN || {} };
  const missing = new Set();

  const S = new Proxy({}, {
    get(_, k) {
      if (typeof k !== 'string') return undefined;
      const tr = UI.tr[k];
      if (lang !== 'en') return tr;
      const en = UI.en[k];
      if (en === undefined) { missing.add('ui.' + k); return tr; }
      return en;
    },
  });

  // Türkçede: sade anlatım katmanında karşılığı varsa o, yoksa kaynak metin
  function plainTr(path, tr) {
    let v = g.CM_CONTENT_TR;
    for (const k of path) { v = v == null ? undefined : v[k]; }
    return typeof v === 'string' && v ? v : tr;
  }
  function c(path, tr) {
    if (lang !== 'en') return plainTr(path, tr);
    let v = g.CM_CONTENT_EN;
    for (const k of path) { v = v == null ? undefined : v[k]; }
    if (v === undefined || v === null || v === '') { missing.add(path.join(' › ')); return tr; }
    return v;
  }

  g.CM_I18N = {
    get lang() { return lang; },
    setLang(l) {
      if (l !== 'tr' && l !== 'en') return;
      lang = l;
      try { g.localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) { /* tarayıcı depolaması yoksa yalnızca bu oturumda */ }
      if (g.document) g.document.documentElement.lang = l;
    },
    S, c, missing,
    locale() { return lang === 'en' ? 'en-GB' : 'tr-TR'; },
    decimalSep() { return lang === 'en' ? '.' : ','; },
    // Kısayollar
    sym: (id, tr) => c(['symptoms', id], tr),
    group: (id, tr) => c(['groups', id], tr),
    q: (id, tr) => c(['questions', id, 'text'], tr),
    opt: (id, v, tr) => (lang === 'en' && g.CM_CONTENT_EN.questions[id] && g.CM_CONTENT_EN.questions[id].options ? c(['questions', id, 'options', v], tr) : tr),
    unit: (u) => (lang === 'en' ? c(['units', u], u) : u),
  };
  if (g.document) g.document.documentElement.lang = lang;
})(typeof window !== 'undefined' ? window : globalThis);
