// Arayüzde görünebilecek tüm içerik metinlerinin envanteri (çeviri kapsamı için): node tools/i18n-inventory.mjs
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = {}; ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['app/js/data/reference.js', 'app/js/data/rules.js', 'app/js/engine.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
const { CM_RULES: R, CM_ENGINE: E } = ctx; const ix = E.index();
const inv = { groups: {}, symptoms: {}, steps: {}, links: {}, factors: {} };
ix.ref.groups.forEach(g => inv.groups[g.id] = g.name);
ix.ref.symptoms.forEach(s => { inv.symptoms[s.id] = s.name; ['first', 'next'].forEach(p => E.resolveSteps('card:' + s.id + ':' + p).forEach(x => inv.steps[x.key] = x.text)); });
const addSpec = sp => E.resolveSteps(sp).forEach(x => inv.steps[x.key] = x.text);
R.escalations.forEach(e => e.show.forEach(addSpec));
R.vitalRules.forEach(v => (v.show || []).concat(v.escalateShow || []).forEach(addSpec));
Object.values(R.measures).forEach(m => m.how.forEach(addSpec));
addSpec('common:cs_tum_kartlar:first');
// Bağlantılar: ölçüm isteği ("Ne zaman") ve kabin bağlamı
ix.ref.symptoms.forEach(s => s.links.forEach(l => {
  const pers = l.measures.some(m => E.PERSONAL_IDS.includes(m)); const cab = l.measures.some(m => /^cabin_/.test(m));
  if (pers || cab) inv.links[l.id] = { when: E.sanitize(l.when), ...(cab ? { effect: E.sanitize(l.cardEffect) } : {}), ...(pers ? { effect_fallback: E.sanitize(l.cardEffect) } : {}) };
}));
// whyText: kart + ölçüm için ilk eşleşen etken satırı
ix.ref.symptoms.forEach(s => s.links.forEach(l => l.measures.filter(m => E.PERSONAL_IDS.includes(m)).forEach(m => {
  const f = s.factors.find(x => x.measures.includes(m)); if (f) inv.factors[f.id] = { cause: f.cause, interp: E.sanitize(f.interpretation) };
})));
process.stdout.write(JSON.stringify(inv, null, 1));
