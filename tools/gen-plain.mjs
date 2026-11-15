// Sade anlatım önce/sonra listesi: node tools/gen-plain.mjs > docs/Sadelestirme_Listesi.md
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = {}; ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['app/js/i18n/content-en.js', 'app/js/i18n/content-tr.js', 'app/js/data/reference.js', 'app/js/data/rules.js', 'app/js/engine.js'])
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
const { CM_RULES: R, CM_ENGINE: E, CM_CONTENT_TR: T, CM_CONTENT_EN: EN } = ctx; const ix = E.index();
const where = k => { const p = k.split(':'); if (p[0] === 'card') return '«' + ix.sym[p[1]].name + '» kartı · ' + (p[2] === 'first' ? 'ilk adım' : 'sonraki adım') + ' ' + p[3];
  if (p[0] === 'common') return 'Ortak adım «' + ix.common[p[1]].condition + '»'; if (p[0] === 'personal') return 'Kişisel ölçüm ' + p[1]; return k; };
const orig = k => k.includes('#') ? k.split('#')[1] : E.splitSentences(E.sourceText(k.split(':').slice(0, 3).join(':')))[+k.split(':')[3] - 1];
let out = '# Sade anlatım listesi — önce / sonra\n\n';
out += 'Bu dosya `tools/gen-plain.mjs` ile üretilir. **Kaynak Excel metinleri ve iç kaynak alıntıları değişmedi**; uygulama Türkçede yalnızca aşağıdaki sade ifadeyi gösterir (`app/js/i18n/content-tr.js`). İngilizce karşılıklar da aynı ölçüde sadeleştirildi.\n\n';
out += '**İlkeler:** kısa cümle; teknik terim yerine günlük kelime (resüsitasyon → KPR (kalp masajı ve solunum desteği), mikro yerçekimi → ağırlıksız ortam, yanıt/solunum → tepki/nefes, glukoz → kan şekeri); uzun koşullu cümleleri ikiye bölme; anlamı, koşulu veya önceliği değiştirmemek, yeni bilgi eklememek.\n\n';
out += `Toplam: ${Object.keys(T.steps).length} adım cümlesi, ${Object.keys(T.vitals).length} ölçüm açıklaması, ${Object.values(T.glucose).reduce((n, g) => n + Object.keys(g.steps).length, 0)} kan şekeri adımı.\n\n`;
out += '## Adımlar\n\n';
Object.entries(T.steps).forEach(([k, v]) => { out += `### ${where(k)}\n- **Önce:** ${orig(k)}\n- **Sonra:** ${v}\n- **English:** ${EN.steps[k] || '—'}\n\n`; });
out += '## Ölçüm sonucu açıklamaları\n\n';
Object.entries(T.vitals).forEach(([id, v]) => { const r = R.vitalRules.find(x => x.id === id); out += `### ${id} — ${r.label}\n- **Önce:** ${r.text}\n- **Sonra:** ${v.text}\n\n`; });
out += '## Düşük kan şekeri adımları\n\n';
Object.entries(T.glucose).forEach(([id, g]) => Object.entries(g.steps).forEach(([i, v]) => { out += `### ${id} · adım ${+i + 1}\n- **Önce:** ${R.glucoseAid[id].steps[+i]}\n- **Sonra:** ${v}\n\n`; }));
process.stdout.write(out);
