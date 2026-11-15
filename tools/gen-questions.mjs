// Soru listesini (inceleme için) kural verisinden üretir: node tools/gen-questions.mjs > docs/Soru_Listesi.md
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = {}; ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['app/js/i18n/content-en.js', 'app/js/data/reference.js', 'app/js/data/rules.js', 'app/js/engine.js'])
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
const { CM_RULES: R, CM_ENGINE: E } = ctx;
const ix = E.index();

function where(ref) {
  const p = ref.split(':');
  const loc = s => `${s.file} › ${s.sheet} › satır ${s.row}${s.col ? ' › sütun ' + s.col : ''}`;
  switch (p[0]) {
    case 'card': { const s = ix.sym[p[1]]; return `Eylem kartı «${s.name}» ${p[2] === 'first' ? '(İlk adım)' : '(Sonraki adım)'} — ${loc(s.card[p[2]].src)}`; }
    case 'common': { const c = ix.common[p[1]]; return `Ortak adım «${c.condition}» — ${loc(c.src)}`; }
    case 'personal': { const c = ix.personal[p[1]]; return `Kişisel ölçüm ${c.id} (${p[2] === 'app' ? 'uygulama sütunu' : 'kaynaklı bilgi'}) — ${loc(c.src)}`; }
    case 'pcommon': { const c = ix.pcommon[p[1]]; return `Kişisel ortak kural ${c.id} — ${loc(c.src)}`; }
    case 'link': { const l = ix.links[p[1]]; return `Belirti–ölçüm eşleştirmesi «${ix.sym[l.symptom].name} / ${l.measures.join(', ') || '—'}» — ${loc(l.src)}`; }
    case 'factor': { const f = ix.factors[p[1]]; return `Belirti ve ölçüm «${ix.sym[f.symptom].name} / ${f.cause}» — ${loc(f.src)}`; }
    case 'decision': { const d = ix.decision[p[1]]; return `Karar kuralı ${d.id.replace('dr_', '')} — ${loc(d.src)}`; }
    default: return ref;
  }
}
const OPT = { tri: 'Evet · Hayır · Emin değilim', tri_ctx: 'Evet · Hayır · Hatırlamıyorum / emin değilim' };
const GROUP = { triage: 'A. Hızlı güvenlik kontrolü (her bildirimde ilk ekran)', state: 'B. Kişinin durumu', assoc: 'C. Eşlik eden bulgular (her satır ayrı yanıtlanır)', context: 'D. Bağlam — günlük kayıtlar (hazır seçenekler)' };

const usedBy = {};
Object.entries(R.cardQuestions).forEach(([c, qs]) => qs.forEach(q => (usedBy[q] = usedBy[q] || []).push(ix.sym[c].name)));
R.vitalRules.forEach(r => (r.followup || []).forEach(q => (usedBy[q] = usedBy[q] || []).push('ölçüm takibi ' + r.id)));
const effects = {};
function qsOf(e, acc = []) { if (!e) return acc; if (e.all) e.all.forEach(x => qsOf(x, acc)); else if (e.any) e.any.forEach(x => qsOf(x, acc)); else if (e.q) acc.push(e.q); return acc; }
const LV = { urgent: 'ACİL', priority: 'öncelikli', info: 'bilgi' };
R.escalations.forEach(e => qsOf(e.when).forEach(q => (effects[q] = effects[q] || []).push(`${e.id} → ${LV[e.level]}: ${e.title}${e.add ? ' (+ «' + ix.sym[e.add].name + '» kartı)' : ''}`)));
Object.entries(R.linkGates).forEach(([k, gt]) => qsOf(gt.any ? gt : { q: gt.q }).forEach(q => (effects[q] = effects[q] || []).push(`ölçüm isteği koşulu: ${ix.sym[ix.links[k].symptom].name} / ${ix.links[k].measures.join(', ')}`)));
Object.keys(R.stepConditions).forEach(k => qsOf(R.stepConditions[k]).forEach(q => (effects[q] = effects[q] || []).push(`adım koşulu: «${E.resolveSteps(k)[0].text}»`)));
effects.q_awake = (effects.q_awake || []).concat('düşük glukoz: G03 (ilk yardım) yalnızca uyanık ve güvenle yutabiliyorsa; aksi hâlde G04');
effects.q_swallow = (effects.q_swallow || []).concat('düşük glukoz: G03 yalnızca uyanık ve güvenle yutabiliyorsa; aksi hâlde G04');

let out = `# Soru listesi — inceleme için\n\n`;
out += `Kural sürümü: \`${R.version}\` · Referans sürümü: \`${ix.ref.version}\`  \n`;
out += `Bu dosya \`tools/gen-questions.mjs\` ile kural verisinden üretilir; elle düzenlemeyin.\n\n`;
out += `**Yöntem:** Sorular yalnızca eylem kartlarındaki ve kişisel ölçüm dosyasındaki koşullardan türetildi. Her sorunun altındaki “Kaynak alıntısı” kaynak metinde aynen geçer (\`node tools/test.mjs\` bunu denetler). Birden çok koşulu birleştiren ve tek yanıtı belirsiz olabilecek ifadeler ayrı sorulara bölündü (ör. «birden ve çok şiddetli» → iki soru). “Emin değilim” hiçbir zaman “Hayır” sayılmaz: acil bir kuralı kesinleştirmez, ancak “Dışlanamadı” olarak ayrıca gösterilir.\n\n`;
out += `**Kayıt amaçlı** işaretli sorular yalnızca kaydedilir; kaynakta bu bulgu için ayrı bir sonraki adım tanımlı olmadığından yeni bir kural tetiklemez.\n\n`;
out += `**Yorum gerektiren eşlemeler (onayınız gerekli):**\n`;
out += `- \`E_BASD_SPEECH\`: Baş dönmesi kartındaki «ilgili kartın acil adımına geç» ifadesinde konuşma bozukluğu için “ilgili kart” = Bilinç bulanıklığı (nörolojik kontroller) kabul edildi.\n`;
out += `- \`t_unresponsive / t_consciousness / t_breathing\`: Ortak adım «ilgili kartın ilk adımını hemen başlat» için ilgili kartlar sırasıyla Bayılma, Bilinç bulanıklığı, Nefes darlığı kabul edildi.\n`;
out += `- \`S02_88\`: «acil adımı hemen göster» için Nefes darlığı kartının ilk adımı ve S05 adımı gösterilir.\n`;
out += `- Ateş şüphesine bağlı sıcaklık ölçümü istekleri (\`q_fever_suspect\`) “Ateş şüphesinde / ateş düşünülüyorsa” koşullarını tek soruda toplar.\n\n`;
out += `**Gösterim (sürüm 2):** A grubu tek bir acil durum ekranında dokunmatik kutular olarak gösterilir; seçilmeyenler için «Acil durum yok» (= Hayır) veya «Emin değilim» seçilir. C grubu her belirti için tek ekranda kontrol listesidir: var olanlara dokunulur, ardından «Başka yok» (= Hayır) veya «Emin değilim». B grubu her ekranda tek soru olarak sorulur. D grubu ve kayıt amaçlı sorular akıştan çıkarılıp sonuçtaki «Ek bilgi» bölümüne taşındı. Acil bir kural tetiklenince sorular durur ve önce acil adımlar tam ekran gösterilir.\n\n`;
for (const grp of ['triage', 'state', 'assoc', 'context']) {
  out += `## ${GROUP[grp]}\n\n`;
  Object.entries(R.questions).filter(([, q]) => q.group === grp).forEach(([id, q]) => {
    const opts = q.type === 'choice' ? q.options.map(o => o.label).join(' · ') : q.type === 'number' ? `Sayı tuş takımı (${q.unit})${q.allowUnknown ? ' · Hatırlamıyorum / bilmiyorum' : ''}` : OPT[q.type];
    out += `### \`${id}\` — ${q.text}${q.recordOnly ? ' *(kayıt amaçlı)*' : ''}\n\n`;
    if (R.chips[id]) out += `- **Kontrol listesi etiketi:** «${R.chips[id].label}»${R.chips[id].when === 'no' ? ' (seçilirse yanıt = Hayır)' : ''} · simge \`${R.chips[id].icon}\`\n`;
    if (grp === 'context' || q.recordOnly) out += `- **Gösterim:** sonuç ekranındaki «Ek bilgi (isteğe bağlı)» bölümünde; akışı durdurmaz\n`;
    out += `- **Seçenekler:** ${opts}\n`;
    { const en = ctx.CM_CONTENT_EN.questions[id]; if (en) out += `- **İngilizce / English:** ${en.text}${ctx.CM_CONTENT_EN.chips[id] ? ` · chip: «${ctx.CM_CONTENT_EN.chips[id]}»` : ''}${en.options ? ' · ' + Object.values(en.options).join(' · ') : ''}\n`; }
    out += `- **Ne zaman sorulur:** ${grp === 'triage' ? 'her bildirimde' : (usedBy[id] || ['yalnızca ilgili kural tetiklenince']).join(', ')}\n`;
    if (q.impliedBy || q.impliedByCard) out += `- **Sorulmadan “Evet” sayılır:** ${[...(q.impliedBy || []).map(c => '`' + c.q + '` = Evet'), q.impliedByCard ? '«' + ix.sym[q.impliedByCard].name + '» seçildiyse' : ''].filter(Boolean).join(' veya ')}\n`;
    out += `- **Etkisi:** ${(effects[id] || ['kayıt ve “Neden bu öneriler?” bölümü']).join('; ')}\n`;
    q.src.forEach(s => { out += `- **Kaynak alıntısı:** «${s.quote}» — ${where(s.ref)}\n`; });
    out += `\n`;
  });
}
process.stdout.write(out);
