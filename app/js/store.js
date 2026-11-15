/*
 * Yerel kalıcı depolama (localStorage). Her yazma sonucu döndürülür; başarısızlık gizlenmez.
 * Bildirimler ayrı anahtarlarda tutulur; simülatör durumu ve örnekler ayrıdır (sıfırlama bildirimleri silmez).
 */
(function (g) {
  const P = 'cm1.';
  const listeners = [];
  const state = { ok: true, lastError: null, lastSaveReal: null };

  function ls() { try { return g.localStorage; } catch (e) { return null; } }

  function fail(err, key) {
    state.ok = false; state.lastError = { key, message: String(err && err.message || err), t: Date.now() };
    listeners.forEach(f => { try { f(state); } catch (e) { /* yoksay */ } });
    return false;
  }
  function succeed() {
    const was = state.ok; state.ok = true; state.lastSaveReal = Date.now();
    if (!was) listeners.forEach(f => { try { f(state); } catch (e) { /* yoksay */ } });
    return true;
  }

  function get(key, fallback) {
    const s = ls(); if (!s) { fail('Depolama kullanılamıyor', key); return fallback; }
    try { const v = s.getItem(P + key); return v === null ? fallback : JSON.parse(v); }
    catch (e) { fail(e, key); return fallback; }
  }
  function set(key, value) {
    const s = ls(); if (!s) return fail('Depolama kullanılamıyor', key);
    try {
      const txt = JSON.stringify(value);
      s.setItem(P + key, txt);
      if (s.getItem(P + key) !== txt) return fail('Yazılan veri doğrulanamadı', key);
      return succeed();
    } catch (e) { return fail(e, key); }
  }
  function remove(key) { const s = ls(); if (!s) return false; try { s.removeItem(P + key); return true; } catch (e) { return fail(e, key); } }

  /* ---------- Bildirimler ---------- */
  function reportIds() { return get('reports.index', []); }
  function getReport(id) { return get('report.' + id, null); }
  function listReports() { return reportIds().map(getReport).filter(Boolean).sort((a, b) => b.createdReal - a.createdReal); }
  function saveReport(r) {
    r.updatedReal = Date.now();
    if (!set('report.' + r.id, r)) return false;
    const ids = reportIds();
    if (!ids.includes(r.id)) { ids.push(r.id); if (!set('reports.index', ids)) return false; }
    return true;
  }
  /* Kalıcı silme: önce kayıt silinir ve doğrulanır, sonra dizinden çıkarılır.
     Kayıt silinemezse hiçbir şey değişmez; dizin güncellenemezse liste zaten eksik kaydı göstermez. */
  function deleteReport(id) {
    const s = ls(); if (!s) return fail('Depolama kullanılamıyor', 'report.' + id);
    try { s.removeItem(P + 'report.' + id); } catch (e) { return fail(e, 'report.' + id); }
    if (s.getItem(P + 'report.' + id) !== null) return fail('Silme doğrulanamadı', 'report.' + id);
    const ids = reportIds();
    if (ids.includes(id) && !set('reports.index', ids.filter(x => x !== id))) return false;
    return succeed();
  }
  function nextReportNo() {
    const n = get('reports.counter', 0) + 1;
    return set('reports.counter', n) ? n : null;
  }

  function uid(prefix) {
    const rnd = (g.crypto && g.crypto.getRandomValues) ? Array.from(g.crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, '0')).join('') : Math.random().toString(16).slice(2, 14);
    return prefix + '-' + Date.now().toString(36) + '-' + rnd;
  }

  g.CM_STORE = { get, set, remove, listReports, getReport, saveReport, deleteReport, nextReportNo, uid, state, onChange: f => listeners.push(f) };
})(typeof window !== 'undefined' ? window : globalThis);
