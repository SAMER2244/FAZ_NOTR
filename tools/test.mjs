// Kural verisi ve motor testleri. Çalıştırma: node tools/test.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { console };
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ['app/js/i18n/tr.js', 'app/js/i18n/en.js', 'app/js/i18n/content-en.js', 'app/js/i18n/content-tr.js', 'app/js/i18n/i18n.js', 'app/js/icons.js', 'app/js/data/reference.js', 'app/js/data/rules.js', 'app/js/engine.js', 'app/js/cabin.js'])
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
const { CM_RULES: R, CM_ENGINE: E, CM_CABIN: C, CM_ICONS: IC, CM_I18N: L } = ctx;

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log('  ✗ ' + msg); } };
const norm = s => String(s).toLocaleLowerCase('tr').replace(/\s+/g, ' ');
const md = fs.readFileSync(path.join(root, 'Kabin_Olcumleri_ve_Simulasyon.md'), 'utf8');

const userTextsExtra = [];
console.log('1) Kaynak alıntıları kaynakta aynen geçiyor mu?');
function checkSrc(list, where) {
  (list || []).forEach(s => {
    const text = s.ref.startsWith('md:') ? md : s.ref.startsWith('std:') ? fs.readFileSync(path.join(root, 'data/sources', s.ref.slice(4)), 'utf8') : E.sourceText(s.ref);
    ok(text != null, `${where}: kaynak bulunamadı ${s.ref}`);
    if (text != null) ok(norm(text).includes(norm(s.quote)), `${where}: alıntı "${s.quote}" ${s.ref} içinde yok`);
  });
}
Object.entries(R.questions).forEach(([id, q]) => { ok(q.src && q.src.length, `${id}: kaynak yok`); checkSrc(q.src, id); });
R.escalations.forEach(e => { checkSrc(e.src, e.id); e.show.forEach(s => ok(E.resolveSteps(s).length > 0, `${e.id}: adım çözümlenemedi ${JSON.stringify(s)}`)); });
R.vitalRules.forEach(r => checkSrc(r.src, r.id));
Object.values(R.glucoseAid).forEach(a => { checkSrc(a.src, a.title); (a.reminders || []).forEach(x => checkSrc(x.src, x.id)); });
Object.entries(R.measures).forEach(([id, m]) => { checkSrc(m.ctx && m.ctx.src, id); checkSrc(m.unitsSrc, id); m.how.forEach(h => ok(E.resolveSteps(h).length, `${id}: nasıl ölçülür çözümlenemedi ${h}`)); });
checkSrc(R.cabin.co2.src, 'co2');
checkSrc(R.cabin.pio2.src, 'pio2');
Object.keys(R.linkGates).forEach(k => ok(E.index().links[k], `linkGate ${k} eşleştirme satırı yok`));
Object.entries(R.cardQuestions).forEach(([c, qs]) => { ok(E.index().sym[c], `kart yok ${c}`); qs.forEach(q => ok(R.questions[q], `${c}: soru yok ${q}`)); });
Object.keys(R.stepConditions).forEach(k => ok(E.resolveSteps(k).length === 1, `stepCondition ${k} tek cümle değil`));

console.log('1b) Kontrol listesi etiketleri ve simgeler');
Object.entries(R.questions).filter(([, q]) => q.group === 'assoc' && !q.recordOnly).forEach(([id]) => ok(R.chips[id], `${id}: kontrol listesi etiketi yok`));
Object.entries(R.chips).forEach(([id, c]) => { ok(R.questions[id], `etiket için soru yok: ${id}`); ok(IC[c.icon], `${id}: simge yok ${c.icon}`); ok(!c.when || ['yes', 'no'].includes(c.when), `${id}: geçersiz when`); });
E.index().ref.symptoms.forEach(s => ok(IC[R.symptomIcons[s.id]], `${s.id}: belirti simgesi yok`));
Object.values(R.chips).forEach(c => userTextsExtra.push(c.label));

console.log('2) Kullanıcı metinlerinde kaynak adı / bağlantı yok');
const userTexts = [];
Object.values(R.questions).forEach(q => { userTexts.push(q.text); (q.options || []).forEach(o => userTexts.push(o.label)); });
R.escalations.forEach(e => { userTexts.push(e.title); e.show.forEach(s => E.resolveSteps(s).forEach(x => userTexts.push(x.text))); });
R.vitalRules.forEach(r => { userTexts.push(r.label || '', r.text || ''); });
Object.values(R.measures).forEach(m => { userTexts.push(...m.interpret); m.how.forEach(h => E.resolveSteps(h).forEach(x => userTexts.push(x.text))); });
Object.values(R.cabin.measures).forEach(m => userTexts.push(m.what, m.note));
E.index().ref.symptoms.forEach(s => ['first', 'next'].forEach(p => E.resolveSteps('card:' + s.id + ':' + p).forEach(x => userTexts.push(x.text))));
userTexts.push(...userTextsExtra);
userTexts.forEach(t => ok(!E.SOURCE_NAMES.test(t), `kaynak adı içeren metin: ${t}`));

console.log('3) Motor davranışı');
let seq = 0;
const T = () => ({ tReal: Date.now(), tSim: 0 });
const rep = (symptoms, answers = {}, measurements = []) => ({ symptoms, answers: Object.fromEntries(Object.entries(answers).map(([k, v]) => [k, { v, ...T() }])), measurements: measurements.map(m => ({ id: 'm' + (++seq), ...m })), reminders: [] });
const triageNo = { t_alarm: 'no', t_unresponsive: 'no', t_consciousness: 'no', t_breathing: 'no' };
const levels = r => r.items.map(i => i.ruleId + ':' + i.level);

// Önce hızlı güvenlik soruları
let r = E.evaluate(rep(['bas_agrisi']));
ok(r.pendingQuestions.slice(0, 4).join() === 't_alarm,t_unresponsive,t_consciousness,t_breathing', 'ilk sorular güvenlik kontrolü olmalı');

// Emin değilim ≠ hayır
r = E.evaluate(rep(['bas_agrisi'], { ...triageNo, f_headache_sudden: 'yes', f_headache_severe: 'unsure' }));
ok(r.urgent.length === 0 && r.checks.some(i => i.ruleId === 'E_HEADACHE'), 'emin değilim: acil kesinleşmez ama dışlanamadı görünür');
r = E.evaluate(rep(['bas_agrisi'], { ...triageNo, f_headache_sudden: 'yes', f_headache_severe: 'yes' }));
ok(r.urgent.some(i => i.ruleId === 'E_HEADACHE'), 'ani+şiddetli baş ağrısı acil');
r = E.evaluate(rep(['bas_agrisi'], { ...triageNo, f_headache_sudden: 'yes', f_headache_severe: 'no', f_vision_new: 'no', f_speech: 'no', f_strength_change: 'no' }));
ok(!r.items.some(i => i.ruleId === 'E_HEADACHE'), 'ani ama şiddetli değil → acil değil');

// Acil kural tüm ölçümler bitmeden görünür
r = E.evaluate(rep(['gogus_agrisi'], { t_alarm: 'no', f_sweating: 'yes' }));
ok(r.urgent.some(i => i.ruleId === 'E_CHEST'), 'terleme ile göğüs ağrısı: diğer sorular yanıtlanmadan acil görünür');

// Çoklu belirti: tekrarlayan soru tek kez
r = E.evaluate(rep(['bas_donmesi', 'denge_kaybi', 'bas_agrisi'], triageNo));
const counts = {}; r.neededQuestions.forEach(q => counts[q] = (counts[q] || 0) + 1);
ok(Object.values(counts).every(c => c === 1), 'soru tekrarı yok');
ok(r.neededQuestions.filter(q => q === 'f_speech').length === 1, 'konuşma sorusu bir kez');
const mm = r.neededMeasures.map(m => m.id);
ok(new Set(mm).size === mm.length, 'ölçüm tekrarı yok');

// Seçilen kart ilgili "eşlik ediyor mu" sorusunu çıkarır
r = E.evaluate(rep(['carpinti', 'gogus_agrisi'], triageNo));
ok(!r.neededQuestions.includes('f_assoc_chest_pain'), 'göğüs ağrısı seçiliyse "eşlik ediyor mu" sorulmaz');
ok(r.urgent.some(i => i.ruleId === 'E_PALP_ASSOC'), 'çarpıntı + göğüs ağrısı seçimi acil');

// Yanıtsız + solunum yok → resüsitasyon
r = E.evaluate(rep([], { t_alarm: 'no', t_unresponsive: 'yes', t_consciousness: 'no', t_breathing: 'no', q_breathing: 'gasping' }));
ok(r.active.includes('bayilma') && r.urgent.some(i => i.ruleId === 'E_BAY_CPR'), 'iç çekme → resüsitasyon adımı');
r = E.evaluate(rep([], { t_alarm: 'no', t_unresponsive: 'yes', t_consciousness: 'no', t_breathing: 'no' }));
ok(r.pendingQuestions.includes('q_breathing'), 'yanıtsızda solunum sorusu istenir');

// Ölçüm sınırları
const v = (measure, values, extra = {}) => ({ measure, values, ...extra, ...T() });
const lvl = (measure, values, extra, ans = triageNo) => { const x = E.evaluate(rep([], ans, [v(measure, values, extra)])); return x.vitals[measure]; };
ok(lvl('spo2', { v: 88 }).level === 'urgent', 'SpO₂ 88 acil (≤88)');
ok(lvl('spo2', { v: 89 }).level === 'warn', 'SpO₂ 89 uyarı');
ok(lvl('spo2', { v: 92 }).level === 'warn', 'SpO₂ 92 uyarı (≤92)');
ok(lvl('spo2', { v: 93 }).level === 'out', 'SpO₂ 93 referans dışı');
ok(lvl('spo2', { v: 95 }).level === 'in', 'SpO₂ 95 referans içi');
ok(lvl('spo2', { v: 101 }).level === 'invalid', 'SpO₂ 101 geçersiz');
ok(lvl('spo2', { v: 90 }, {}, { ...triageNo, f_cyanosis: 'yes' }).level === 'urgent', 'SpO₂ 90 + morarma acil');
ok(lvl('pulse', { v: 100 }, { ctx: 'rest' }).level === 'in', 'nabız 100 dinlenme referans içi');
ok(lvl('pulse', { v: 101 }, { ctx: 'rest' }).level === 'out', 'nabız 101 referans dışı');
ok(lvl('pulse', { v: 59 }, { ctx: 'rest' }).level === 'out', 'nabız 59 referans dışı');
ok(lvl('pulse', { v: 140 }, { ctx: 'attack' }).level === 'info', 'atak sırasında nabız referansla karşılaştırılmaz');
ok(lvl('bp', { sys: 80, dia: 50 }).matches.some(m => m.rule.id === 'P03') && !lvl('bp', { sys: 80, dia: 50 }).matches.some(m => m.rule.id === 'P01'), '80/50 normal gösterilmez, düşük');
ok(!lvl('bp', { sys: 90, dia: 60 }).matches.some(m => m.rule.id === 'P03'), '90/60 düşük değil (<90 / <60)');
ok(lvl('bp', { sys: 89, dia: 70 }).matches.some(m => m.rule.id === 'P03'), '89/70 düşük');
ok(lvl('bp', { sys: 181, dia: 80 }).level === 'warn', '181 çok yüksek uyarı');
ok(lvl('bp', { sys: 180, dia: 120 }).matches.some(m => m.rule.id === 'P02_S2') && !lvl('bp', { sys: 180, dia: 120 }).matches.some(m => m.rule.id === 'P05'), '180/120 >180 değil');
ok(lvl('bp', { sys: 190, dia: 90 }, {}, { ...triageNo, f_assoc_chest_pain: 'yes' }).level === 'urgent', '190 + göğüs ağrısı acil');
ok(lvl('bp', { sys: 135, dia: 70 }).matches.some(m => m.rule.id === 'P02_S1'), '135/70 evre 1');
ok(lvl('bp', { sys: 125, dia: 79 }).matches.some(m => m.rule.id === 'P02_EL'), '125/79 yükselmiş');
ok(lvl('bp', { sys: 125, dia: 80 }).matches.some(m => m.rule.id === 'P02_S1'), '125/80 evre 1');
ok(lvl('bp', { sys: 119, dia: 79 }).matches.some(m => m.rule.id === 'P01'), '119/79 normal kategori');
ok(lvl('body_temp', { v: 38 }).level === 'warn', '38,0 ateş (≥38)');
ok(lvl('body_temp', { v: 37.9 }).level === 'info', '37,9 ateş değil');
ok(lvl('body_temp', { v: 34.9 }).level === 'urgent', '34,9 acil');
ok(lvl('body_temp', { v: 35 }).level === 'info', '35,0 acil değil (<35)');
ok(lvl('resp_rate', { v: 25 }, { ctx: 'rest' }).level === 'out', 'solunum 25 referans dışı, >25 uyarısı yok');
ok(lvl('resp_rate', { v: 26 }, { ctx: 'rest' }).level === 'warn', 'solunum 26 uyarı');
ok(lvl('resp_rate', { v: 20 }, { ctx: 'rest' }).level === 'in', 'solunum 20 referans içi');
ok(lvl('resp_rate', { v: 22 }, { ctx: 'post_exercise' }).level === 'info', 'egzersiz sonrası referansla karşılaştırılmaz');
ok(lvl('glucose', { v: 69, mgdl: 69 }).level === 'warn', 'glukoz 69 düşük');
ok(lvl('glucose', { v: 70, mgdl: 70 }).level === 'info', 'glukoz 70 düşük değil');
ok(lvl('glucose', { v: 53, mgdl: 53 }).level === 'urgent', 'glukoz 53 acil');
ok(lvl('glucose', { v: 3.8, mgdl: 68.4 }, { unitOriginal: 'mmol/L', valueOriginal: 3.8 }).level === 'warn', '3,8 mmol/L ≈ 68 mg/dL düşük');
ok(lvl('glucose', {}, { deviceFlag: 'LO' }).level === 'info', 'LO sayıya çevrilmez');

// Düşük glukoz: uyanıklık/yutma
let g1 = E.evaluate(rep([], { ...triageNo, q_awake: 'yes', q_swallow: 'yes' }, [v('glucose', { v: 60, mgdl: 60 })]));
ok(g1.items.some(i => i.ruleId === 'G03'), 'uyanık+yutabilir → G03');
g1 = E.evaluate(rep([], { ...triageNo, q_awake: 'yes', q_swallow: 'no' }, [v('glucose', { v: 60, mgdl: 60 })]));
ok(g1.urgent.some(i => i.ruleId === 'G04'), 'yutamıyor → G04 acil');
g1 = E.evaluate(rep([], { ...triageNo, q_awake: 'unsure', q_swallow: 'yes' }, [v('glucose', { v: 60, mgdl: 60 })]));
ok(g1.checks.some(i => i.ruleId === 'G_VERIFY') && !g1.items.some(i => i.ruleId === 'G03' || i.ruleId === 'G04'), 'emin değilim → G03 açılmaz, G04 (hayır) da sayılmaz; doğrulama istenir');
g1 = E.evaluate(rep([], triageNo, [v('glucose', { v: 60, mgdl: 60 })]));
ok(g1.pendingQuestions.includes('q_awake') && g1.pendingQuestions.includes('q_swallow'), 'düşük glukoz → uyanıklık/yutma soruları');

// Ölçülemedi ≠ normal
const c1 = E.evaluate(rep(['carpinti'], triageNo, [{ measure: 'pulse', cant: true, values: {}, ...T() }]));
ok(c1.vitals.pulse.level === 'check' && c1.notEvaluable.length === 1, 'ölçülemedi değerlendirilemedi olarak kalır');

// Yeniden ölçüm iki kaydı korur
const two = E.evaluate(rep([], triageNo, [v('pulse', { v: 110 }, { ctx: 'rest' }), v('pulse', { v: 112 }, { ctx: 'rest' })]));
ok(two.vitals.pulse.count === 2 && two.vitals.pulse.notes.length === 1, 'iki dinlenme ölçümü + izlem notu');

// Biçim kontrolü
ok(E.parseTrNumber('37,5', true).value === 37.5, '37,5 → 37.5');
ok(E.parseTrNumber('37.5', true).value === 37.5, '37.5 → 37.5');
ok(!E.parseTrNumber('37,5', false).ok, 'tam sayı alanında ondalık reddedilir');
ok(E.parseTrNumber('250', false).value === 250, 'aykırı ama mümkün değer reddedilmez');

// Aynı girdi aynı sonuç (senaryo adı yok)
const a1 = JSON.stringify(E.evaluate(rep(['oksuruk'], triageNo)).signature);
const a2 = JSON.stringify(E.evaluate(rep(['oksuruk'], triageNo)).signature);
ok(a1 === a2, 'deterministik');

// Ölçüm koşulu: ateş şüphesi yoksa vücut sıcaklığı istenmez
ok(!E.evaluate(rep(['oksuruk'], { ...triageNo, q_fever_suspect: 'no' })).neededMeasures.some(m => m.id === 'body_temp'), 'ateş şüphesi yok → sıcaklık istenmez');
ok(E.evaluate(rep(['oksuruk'], { ...triageNo, q_fever_suspect: 'unsure' })).neededMeasures.some(m => m.id === 'body_temp'), 'ateş şüphesi emin değil → sıcaklık istenir');

// Listede olmayan belirti: güvence verilmez
const u = E.evaluate({ ...rep([], triageNo), uncovered: true });
ok(u.notEvaluable.some(t => t.includes('değerlendirilmedi')) && u.cards.length === 0, 'listede yok → değerlendirilmedi olarak gösterilir');
// Resmî alarm her bildirimde öncelikli
ok(E.evaluate(rep(['oksuruk'], { t_alarm: 'yes' })).urgent[0].ruleId === 'E_ALARM', 'resmî alarm acil ve en üstte');
// Kulak: resmî alarm varken yutkunma adımı uygulanmaz
const ear = E.evaluate(rep(['kulak_agrisi'], { ...triageNo, t_alarm: 'yes', f_ear_mild: 'yes', f_ear_transition: 'yes' }));
ok(ear.cards[0].first[0].cond === 'not_applicable', 'resmî alarm varken kulak yutkunma adımı uygulanmaz');
const ear2 = E.evaluate(rep(['kulak_agrisi'], { ...triageNo, f_ear_mild: 'unsure', f_ear_transition: 'yes' }));
ok(ear2.cards[0].first[0].cond === 'unverified', 'emin değilim → koşul doğrulanmadı');
// Takip soruları ölçüme bağlı ayrı ekranda
const fu = E.evaluate(rep(['bas_agrisi'], triageNo, [v('glucose', { v: 60, mgdl: 60 })]));
ok(fu.followupByMeasure.glucose.join() === 'q_awake,q_swallow', 'glukoz takip soruları ölçüme bağlı');
// Kaynakta kullanıcıya gösterilen metinler: neden-isteniyor açıklamaları kaynak adı içermez
E.index().ref.symptoms.forEach(s => { const ev = E.evaluate(rep([s.id], { ...triageNo, q_fever_suspect: 'yes', f_infection_sign: 'yes', f_chest_breath: 'yes', f_assoc_dizziness: 'yes' }));
  ev.neededMeasures.forEach(m => m.reasons.forEach(r => ok(!E.SOURCE_NAMES.test(r.why + ' ' + r.when), `kaynak adı: ${s.id} ${r.why}`)));
  ev.cabinLinks.forEach(l => ok(!E.SOURCE_NAMES.test(l.when + ' ' + l.effect), `kaynak adı kabin: ${s.id}`)); });

if (C) {
  console.log('4) Kabin değerlendirmesi');
  const mk = (n, dtSim, v) => Array.from({ length: n }, (_, i) => ({ tSim: (i + 1) * dtSim * 1000, tReal: i * 1000, dtSim, values: { cabin_ppco2: typeof v === 'function' ? v(i) : v } }));
  let st = C.co2Average(mk(30, 60, 4), 30 * 60 * 1000);
  ok(!st.complete && Math.abs(st.coverageMin - 30) < 0.01, '30 dk veri → saatlik değil');
  st = C.co2Average(mk(60, 60, 3), 60 * 60 * 1000);
  ok(st.complete && st.value === 3 && !st.exceeds, 'tam saat 3,0 → sınır aşılmadı (≤3)');
  st = C.co2Average(mk(60, 60, 3.01), 60 * 60 * 1000);
  ok(st.complete && st.exceeds, 'tam saat 3,01 → aşıldı');
  // PᵢO₂ — NASA-STD-3001 Cilt 2 Rev. F, Tablo 6.2-1
  const P = 100, pb = P / 0.133322;
  const o2For = target => (target / (pb - 47)) * P; // istenen PᵢO₂ için ppO₂ (kPa)
  ok(Math.abs(C.pio2Of({ cabin_pressure: 101.3, cabin_ppo2: 101.3 * 0.21 }) - (101.3 / 0.133322 - 47) * 0.21) < 1e-9, 'PᵢO₂ formülü: (PB − 47) × FIO2');
  ok(Math.abs(C.pio2Of({ cabin_pressure: 101.3, cabin_ppo2: 101.3 * 0.21 }) - 149.69) < 0.05, 'nominal kabin PᵢO₂ ≈ 149,7 mmHg (hedef aralıkta)');
  ok(C.pio2Of({ cabin_pressure: null, cabin_ppo2: 21 }) === null && C.pio2Of({ cabin_pressure: 100, cabin_ppo2: null }) === null, 'eksik veride PᵢO₂ hesaplanmaz');
  const okR = { cabin_pressure: { status: 'ok' }, cabin_ppo2: { status: 'ok' } };
  const pa = (target, n = 1, dt = 60) => C.pio2Assess(Array.from({ length: n }, (_, i) => ({ tSim: (i + 1) * dt * 1000, tReal: i, dtSim: dt, values: { cabin_pressure: P, cabin_ppo2: o2For(typeof target === 'function' ? target(i) : target) } })), n * dt * 1000, okR);
  ok(pa(121.99).absLow && !pa(122.01).absLow, 'mutlak alt sınır: <122');
  ok(pa(356.01).high && !pa(355.99).high, 'süresiz üst sınır: >356');
  ok(pa(791.01).veryHigh && !pa(790.99).veryHigh, 'kısa süreli üst sınır: >791');
  ok(pa(145.01).target === 'inside' && pa(154.99).target === 'inside' && pa(144.99).target === 'outside' && pa(155.01).target === 'outside', 'hedef aralık 145–155');
  ok(pa(126.9, 60).lowAvg && !pa(127.1, 60).lowAvg, '1 saatlik ortalama alt sınır: <127');
  ok(!pa(100, 30).lowAvg && !pa(100, 30).avg.complete, 'kapsama yetersizse 1 saatlik ortalama değerlendirilmez');
  ok(Math.abs(pa(i => (i < 30 ? 150 : 100), 60).avg.value - 125) < 0.01 && pa(i => (i < 30 ? 150 : 100), 60).lowAvg, 'zaman ağırlıklı ortalama 125 → alt sınırın altında');
  const staleR = { cabin_pressure: { status: 'stale' }, cabin_ppo2: { status: 'ok' } };
  ok(C.pio2Assess([{ tSim: 1000, tReal: 0, dtSim: 1, values: { cabin_pressure: P, cabin_ppo2: o2For(100) } }], 1000, staleR).status === 'stale', 'basınç güncel değilse PᵢO₂ durumu güncel değil');
  { const al2 = []; const ctxA = t => ({ sessionId: 's', nowSim: t, nowReal: t });
    const asA = (target, st) => ({ readings: { cabin_pressure: { status: st, value: P }, cabin_ppo2: { status: st, value: o2For(target) }, cabin_ppco2: { status: 'ok', value: 2 }, cabin_relative_humidity: { status: 'ok', value: 45 }, cabin_temperature: { status: 'ok', value: 22 } },
      co2: { complete: false }, comfort: {}, range: {}, pio2: Object.assign(pa(target), { status: st === 'ok' ? 'ok' : 'stale' }) });
    C.updateAlerts(al2, asA(110, 'ok'), ctxA(1));
    ok(al2.some(x => x.key === 'pio2_abs_low' && x.status === 'active' && x.kind === 'alert'), 'PᵢO₂ <122 → uyarı açılır');
    ok(al2.some(x => x.key === 'pio2_target' && x.kind === 'target'), 'hedef aralık dışı → bilgi (alarm değil)');
    C.updateAlerts(al2, asA(110, 'stale'), ctxA(2));
    ok(al2.find(x => x.key === 'pio2_abs_low').status === 'active' && al2.find(x => x.key === 'pio2_abs_low').unevaluable, 'veri durunca PᵢO₂ uyarısı kapanmaz, değerlendirilemiyor');
    C.updateAlerts(al2, asA(150, 'ok'), ctxA(3));
    const x = al2.find(z => z.key === 'pio2_abs_low');
    ok(x.status === 'ended' && x.endReasonKey === 'endPio2Abs' && x.valueAtStart < 122, 'PᵢO₂ normale dönünce uyarı nedeniyle kapanır, başlangıç değeri korunur'); }

  // Kabin basıncı tanımlı aralığı (proje sahibi kararı, uç değerler dahil)
  const rs = v => C.rangeState('cabin_pressure', { value: v });
  // NASA-STD-3001 V2 6006: 34,5 kPa < P ≤ 103 kPa (kabul testleri P-T01…P-T06)
  ok(rs(34.49) === 'outside', 'P-T01: 34,49 kPa aralık dışı');
  ok(rs(34.5) === 'outside', 'P-T02: 34,50 kPa aralık dışı (alt sınır hariç)');
  ok(rs(34.51) === 'inside', 'P-T03: 34,51 kPa aralıkta');
  ok(rs(103) === 'inside', 'P-T04: 103,00 kPa aralıkta (üst sınır dahil)');
  ok(rs(103.01) === 'outside', 'P-T05: 103,01 kPa aralık dışı');
  ok(rs(null) === null && rs(undefined) === null, 'P-T06: veri yok → değerlendirilmez (normal veya sıfır sayılmaz)');
  ok(C.rangeState('cabin_ppo2', { value: 5 }) === null, 'ppO₂ için aralık kuralı yok');
  const al = []; const mkA = (val, status) => ({ readings: { cabin_pressure: { status, value: val }, cabin_ppo2: { status: 'ok', value: 1 }, cabin_ppco2: { status: 'ok', value: 2 }, cabin_relative_humidity: { status: 'ok', value: 45 }, cabin_temperature: { status: 'ok', value: 22 } },
    co2: { complete: false }, comfort: {}, range: { cabin_pressure: C.rangeState('cabin_pressure', { value: val }) } });
  C.updateAlerts(al, mkA(104, 'ok'), { sessionId: 's', nowSim: 1, nowReal: 1 });
  ok(al.some(x => x.key === 'range_cabin_pressure' && x.status === 'active'), 'aralık dışı → uyarı açılır');
  C.updateAlerts(al, mkA(110, 'ok'), { sessionId: 's', nowSim: 1.5, nowReal: 1.5 });
  ok(al.find(x => x.key === 'range_cabin_pressure').valueAtStart === 104, 'açık uyarının başlangıç değeri sonraki okumalarla değişmez');
  C.updateAlerts(al, mkA(104, 'stale'), { sessionId: 's', nowSim: 2, nowReal: 2 });
  ok(al.find(x => x.key === 'range_cabin_pressure').status === 'active' && al.find(x => x.key === 'range_cabin_pressure').unevaluable, 'veri durunca uyarı kapanmaz, değerlendirilemiyor');
  C.updateAlerts(al, mkA(101, 'ok'), { sessionId: 's', nowSim: 3, nowReal: 3 });
  ok(al.find(x => x.key === 'range_cabin_pressure').endReasonKey === 'endRange', 'aralığa dönünce kapanır ve neden kaydedilir');
  st = C.co2Average(mk(60, 60, i => (i >= 10 && i < 20 ? null : 4)), 60 * 60 * 1000);
  ok(!st.complete && st.gapMin > 9, 'boşluk varsa kapsama yetersiz, gizlenmez');
}

console.log('6) İngilizce çeviri kapsamı');
{
  const TRL = /[çğıöşüÇĞİÖŞÜ]/;
  const trS = ctx.CM_STRINGS, enS = ctx.CM_STRINGS_EN;
  const flat = (o, pre = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? flat(v, pre + k + '.') : [[pre + k, v]]));
  const trK = new Map(flat(trS)), enK = new Map(flat(enS));
  trK.forEach((v, k) => { ok(enK.has(k), `en.js anahtarı eksik: ${k}`); if (Array.isArray(v)) ok(Array.isArray(enK.get(k)) && enK.get(k).length === v.length, `dizi uzunluğu farklı: ${k}`); });
  enK.forEach((v, k) => { ok(trK.has(k), `tr.js anahtarı eksik: ${k}`); [].concat(v).forEach(t => ok(!TRL.test(t) || k === 'langLabel', `en.js içinde Türkçe harf: ${k}`)); });
  const CE = ctx.CM_CONTENT_EN;
  const need = (cond, msg) => ok(cond, 'İngilizce içerik eksik: ' + msg);
  E.index().ref.groups.forEach(g => need(CE.groups[g.id], 'grup ' + g.id));
  E.index().ref.symptoms.forEach(sy => { need(CE.symptoms[sy.id], 'belirti ' + sy.id); ['first', 'next'].forEach(pp => E.resolveSteps('card:' + sy.id + ':' + pp).forEach(x => need(CE.steps[x.key], x.key))); });
  Object.entries(R.questions).forEach(([id, q]) => { need(CE.questions[id] && CE.questions[id].text, 'soru ' + id); (q.options || []).forEach(o => need(CE.questions[id].options && CE.questions[id].options[o.v], `seçenek ${id}.${o.v}`)); if (q.unit) need(CE.questions[id].unit, 'birim ' + id); });
  Object.keys(R.chips).forEach(id => need(CE.chips[id], 'etiket ' + id));
  R.escalations.forEach(e => { need(CE.escalations[e.id], 'kural başlığı ' + e.id); e.show.forEach(sp => E.resolveSteps(sp).forEach(x => need(CE.steps[x.key], x.key))); });
  R.vitalRules.forEach(v => { if (v.label) need(CE.vitals[v.id] && CE.vitals[v.id].label, 'ölçüm kuralı ' + v.id); if (v.text) need(CE.vitals[v.id] && CE.vitals[v.id].text, 'ölçüm metni ' + v.id);
    (v.show || []).concat(v.escalateShow || []).forEach(sp => E.resolveSteps(sp).forEach(x => need(CE.steps[x.key], x.key))); if (v.reminder) need(CE.reminders[v.id], 'hatırlatma ' + v.id); });
  Object.entries(R.measures).forEach(([id, m]) => { const e = CE.measures[id]; need(e && e.name && e.short, 'ölçüm adı ' + id); m.fields.forEach(f => need(e.fields[f.key], `alan ${id}.${f.key}`));
    if (m.ctx) { need(e.ctxLabel, 'koşul ' + id); m.ctx.options.forEach(o => need(e.ctx[o.v], `koşul ${id}.${o.v}`)); } (m.deviceFlags || []).forEach(f => need(e.flags[f.v], 'cihaz ' + f.v));
    need(e.interpret && e.interpret.length === m.interpret.length, 'yorum ' + id); m.how.forEach(sp => E.resolveSteps(sp).forEach(x => need(CE.steps[x.key], x.key))); m.fields.forEach(f => need(CE.units[f.unit], 'birim ' + f.unit)); });
  Object.keys(R.cabin.measures).forEach(id => need(CE.cabin[id] && CE.cabin[id].name && CE.cabin[id].what && CE.cabin[id].note, 'kabin ' + id));
  Object.entries(R.glucoseAid).forEach(([id, a]) => { need(CE.glucose[id] && CE.glucose[id].title && CE.glucose[id].steps.length === a.steps.length, 'glukoz ' + id); (a.reminders || []).forEach(x => need(CE.reminders[x.id], 'hatırlatma ' + x.id)); });
  ['nose_10', 'nose_15'].forEach(k => need(CE.reminders[k], 'hatırlatma ' + k));
  const flatCE = flat(CE);
  flatCE.forEach(([k, v]) => { ok(!TRL.test(v), `İngilizce içerikte Türkçe harf: ${k}`); ok(!E.SOURCE_NAMES.test(v), `İngilizce içerikte kaynak adı: ${k}`); });

  // Motor İngilizce modda: tüm belirtiler, farklı yanıt ve ölçüm birleşimleri; çıktıda Türkçe kalmamalı
  L.setLang('en'); L.missing.clear();
  const scan = (ev, tag) => {
    const texts = [];
    ev.items.forEach(i => { texts.push(i.title); i.steps.forEach(x => texts.push(x.text)); i.reasons.forEach(x => texts.push(x)); });
    ev.cards.forEach(c => { texts.push(c.name); c.first.concat(c.next).forEach(x => texts.push(x.text)); });
    ev.neededMeasures.forEach(m => m.reasons.forEach(r => texts.push(r.card, r.why, r.when)));
    ev.cabinLinks.forEach(l => texts.push(l.card, l.when, l.effect));
    ev.notEvaluable.forEach(t => texts.push(t));
    Object.values(ev.vitals).forEach(v => { texts.push(E.describeMeasurement(v.last)); v.notes.forEach(n => texts.push(n.text)); });
    texts.filter(Boolean).forEach(t => ok(!TRL.test(t), `İngilizce çıktıda Türkçe (${tag}): ${t}`));
  };
  const allQ = Object.keys(R.questions);
  const mk = v => Object.fromEntries(allQ.map(q => [q, { v }]));
  E.index().ref.symptoms.forEach(sy => ['yes', 'no', 'unsure'].forEach(v => scan(E.evaluate({ symptoms: [sy.id], answers: mk(v), measurements: [], reminders: [], uncovered: true }), sy.id + '/' + v)));
  let n = 0; const ms = [];
  const add = (measure, values, extra = {}) => ms.push({ id: 'x' + (++n), measure, values, ...extra });
  [[50], [60], [89], [93], [97], [101]].forEach(([v]) => add('spo2', { v }));
  [[8, 'rest'], [16, 'rest'], [22, 'rest'], [30, 'post_exercise'], [31, 'rest']].forEach(([v, c]) => add('resp_rate', { v }, { ctx: c }));
  [[50, 'rest'], [80, 'rest'], [120, 'attack'], [130, 'rest']].forEach(([v, c]) => add('pulse', { v }, { ctx: c }));
  [[80, 50], [125, 75], [135, 85], [150, 95], [190, 130]].forEach(([a, b]) => add('bp', { sys: a, dia: b }));
  [[34], [37], [39]].forEach(([v]) => add('body_temp', { v }, { ctx: 'oral' }));
  add('glucose', { v: 3, mgdl: 54 }, { unitOriginal: 'mmol/L', valueOriginal: 3 }); add('glucose', { v: 50, mgdl: 50 }); add('glucose', {}, { deviceFlag: 'LO' }); add('glucose', { v: 90, mgdl: 90 });
  add('pulse', {}, { cant: true });
  for (let i = 1; i <= ms.length; i++) ['yes', 'no', 'unsure'].forEach(v => scan(E.evaluate({ symptoms: ['nefes_darligi', 'bas_donmesi', 'carpinti'], answers: mk(v), measurements: ms.slice(0, i), reminders: [] }), 'ölçüm ' + i + '/' + v));
  ok(L.missing.size === 0, 'Eksik İngilizce çeviri: ' + [...L.missing].join(', '));
  L.setLang('tr');
  const trEv = E.evaluate({ symptoms: ['bas_agrisi'], answers: {}, measurements: [], reminders: [] });
  ok(trEv.cards[0].name === 'Baş ağrısı', 'Türkçe moda dönüş');
}

console.log('7) Türkçe sade anlatım katmanı');
{
  const CT = ctx.CM_CONTENT_TR;
  Object.entries(CT.steps).forEach(([k, v]) => {
    const inline = k.includes('#');
    ok(inline ? E.resolveSteps({ ref: k.split('#')[0], t: k.split('#')[1] }).length === 1 : E.resolveSteps(k).length === 1, `sade metin anahtarı geçersiz: ${k}`);
    ok(!E.SOURCE_NAMES.test(v), `sade metinde kaynak adı: ${k}`);
    ok(ctx.CM_CONTENT_EN.steps[k], `sade metnin İngilizce karşılığı yok: ${k}`);
  });
  Object.keys(CT.vitals).forEach(id => ok(R.vitalRules.some(r => r.id === id && r.text), `sade ölçüm metni geçersiz: ${id}`));
  Object.entries(CT.glucose).forEach(([id, gl]) => Object.keys(gl.steps).forEach(i => ok(R.glucoseAid[id] && R.glucoseAid[id].steps[+i], `sade glukoz adımı geçersiz: ${id}.${i}`)));
  // Türkçe modda motor sade metni gösterir; kaynak metin ve alıntı denetimi değişmez
  L.setLang('tr');
  const evB = E.evaluate({ symptoms: ['bayilma'], answers: { t_unresponsive: { v: 'yes' }, q_breathing: { v: 'no' } }, measurements: [], reminders: [] });
  const txt = evB.items.flatMap(i => i.steps.map(x => x.text)).join(' | ');
  ok(txt.includes('KPR’a (kalp masajı ve solunum desteği)'), 'Türkçe modda sade metin gösterilir');
  ok(E.sourceText('card:bayilma:next').includes('Tansiyon veya SpO₂ ölçümü için resüsitasyonu geciktirme.'), 'kaynak metin değişmedi');
}

console.log('8) Düzeltme kabul testleri (Claude_Corrections_Research_AR.md)');
{
  L.setLang('tr');
  const T = () => ({ tReal: Date.now(), tSim: 0 });
  const mkR = (symptoms, answers, measurements = [], reminders = []) => ({ symptoms, answers: Object.fromEntries(Object.entries(answers).map(([k, v]) => [k, { v, ...T() }])),
    measurements: measurements.map((m, i) => ({ id: 'mm' + i, ...m, ...T() })), reminders });
  const tri = { t_alarm: 'no', t_unresponsive: 'no', t_consciousness: 'no', t_breathing: 'no' };
  const glu = v => ({ measure: 'glucose', values: { v, mgdl: v } });
  const ids = ev => ev.items.map(i => i.ruleId);
  const noImp = [{ id: 'rem1', ruleKey: 'glu_10', kind: 'check', response: 'no', status: 'done', doneReal: 1 }];
  // G — düşük glukoz: tırmanma ile ağızdan uygunluk ayrı
  let e = E.evaluate(mkR(['bas_donmesi'], { ...tri, q_awake: 'yes', q_swallow: 'yes' }, [glu(60)], noImp));
  ok(ids(e).includes('G_NOIMP') && ids(e).includes('G03') && !ids(e).includes('G04'), 'G-T01: düzelme yok → ayrı tırmanma; yalnızca süre nedeniyle ağızdan yasak yok');
  ok(e.urgent.some(i => i.ruleId === 'G_NOIMP'), 'G-T01: tırmanma acil düzeyde');
  e = E.evaluate(mkR(['bas_donmesi', 'mide_bulantisi'], { ...tri, q_awake: 'yes', q_swallow: 'no' }, [glu(60)], noImp));
  ok(ids(e).includes('G04') && !ids(e).includes('G03'), 'G-T02: yutma hayır → ağızdan adım kalkar (G04)');
  const card = id => e.cards.find(c => c.id === id);
  ok(card('bas_donmesi').first.find(x => x.ref === 'card:bas_donmesi:first:3').cond === 'not_applicable' && card('mide_bulantisi').first.find(x => x.ref === 'card:mide_bulantisi:first:1').cond === 'not_applicable', 'G-T08: ağızdan yasak varken sıvı/yiyecek adımları uygulanmaz');
  e = E.evaluate(mkR([], { ...tri, q_awake: 'no', q_swallow: 'yes' }, [glu(60)]));
  ok(e.urgent.some(i => i.ruleId === 'G04') && !ids(e).includes('G03'), 'G-T03: uyanıklık kaybı → uygun adım hemen (zamanlayıcı beklenmez)');
  e = E.evaluate(mkR([], { ...tri, q_awake: 'yes', q_swallow: 'unsure' }, [glu(60)]));
  ok(ids(e).includes('G_VERIFY') && !ids(e).includes('G03') && !ids(e).includes('G04'), 'G-T04: yutma emin değilim → ağızdan uygunluk yok, "hayır"a da çevrilmez');
  ok(e.oralUnverified && !e.oralBlocked, 'G-T04: bilinmeyen durum engel değil, doğrulanmamış');
  // G-T10: düşük glukoz, uyanıklık/yutma hiç cevaplanmadı → G_VERIFY; koşulu açıkça yazılmamış ağızdan adım da «uygulanır» görünmez
  const oc = (ev, c, r) => ev.cards.find(x => x.id === c).first.find(x => x.ref === r).cond;
  e = E.evaluate(mkR(['bas_agrisi', 'istahsizlik'], { ...tri }, [glu(60)]));
  ok(ids(e).includes('G_VERIFY') && !ids(e).includes('G03') && !ids(e).includes('G04'), 'G-T10: cevapsız uygunluk → G_VERIFY');
  ok(e.oralUnverified && !e.oralBlocked, 'G-T10: cevapsız uygunluk doğrulanmamış sayılır, engel sayılmaz');
  ok(oc(e, 'bas_agrisi', 'card:bas_agrisi:first:1') === 'unverified' && oc(e, 'istahsizlik', 'card:istahsizlik:first:1') === 'unverified', 'G-T10: koşulsuz ağızdan kart adımları «koşul doğrulanmadı»');
  // G-T11: glukoz düşük değilse cevapsız soru koşulsuz ağızdan adımı değiştirmez; uygunluk doğrulanınca adım uygulanır
  e = E.evaluate(mkR(['bas_agrisi'], { ...tri }, []));
  ok(!e.oralUnverified && oc(e, 'bas_agrisi', 'card:bas_agrisi:first:1') === 'applies', 'G-T11: glukoz düşük değil → önceki davranış korunur');
  e = E.evaluate(mkR(['bas_agrisi'], { ...tri, q_awake: 'yes', q_swallow: 'yes' }, [glu(60)]));
  ok(!e.oralUnverified && oc(e, 'bas_agrisi', 'card:bas_agrisi:first:1') === 'applies', 'G-T11: uygunluk doğrulanınca ağızdan adım uygulanır');
  e = E.evaluate(mkR([], { ...tri, q_awake: 'yes', q_swallow: 'yes' }, [glu(60)]));
  ok(!e.reminderProposals.some(p => /glu_/.test(p.ruleKey)) && e.items.find(i => i.ruleId === 'G03').doneReminders.length === 2, 'G-T05: glukoz zamanlayıcıları yalnızca «Yaptım» ile başlar (kart görünmesi yetmez)');
  e = E.evaluate(mkR([], { ...tri, q_awake: 'yes', q_swallow: 'yes' }, [glu(60), glu(90)], noImp));
  ok(ids(e).includes('G_NOIMP') && !ids(e).includes('G03'), 'G-T07: sonraki ölçüm tırmanmayı sessizce kaldırmaz; yeni değer normalse ağızdan adım yeniden açılmaz');
  L.setLang('en');
  const eEn = E.evaluate(mkR([], { ...tri, q_awake: 'yes', q_swallow: 'yes' }, [glu(60)], noImp));
  L.setLang('tr');
  const eTr = E.evaluate(mkR([], { ...tri, q_awake: 'yes', q_swallow: 'yes' }, [glu(60)], noImp));
  ok(JSON.stringify(eEn.items.map(i => [i.ruleId, i.level, i.steps.length])) === JSON.stringify(eTr.items.map(i => [i.ruleId, i.level, i.steps.length])), 'G-T09: TR ve EN aynı kurallar, düzeyler ve adım sayısı');
  ok(eEn.items.find(i => i.ruleId === 'G_NOIMP').steps[0].text.startsWith('No improvement') && eTr.items.find(i => i.ruleId === 'G_NOIMP').steps[0].text.startsWith('Glukoz alındıktan'), 'G-T09: iki dilde karşılık gelen metin');
  // P-T07: basınç aralıkta + oksijen uyarısı birlikte
  { const al3 = []; const P = 100, pb = P / 0.133322; const o2 = t => (t / (pb - 47)) * P;
    const pi = C.pio2Assess([{ tSim: 1000, tReal: 0, dtSim: 1, values: { cabin_pressure: P, cabin_ppo2: o2(110) } }], 1000, { cabin_pressure: { status: 'ok' }, cabin_ppo2: { status: 'ok' } });
    C.updateAlerts(al3, { readings: { cabin_pressure: { status: 'ok', value: P }, cabin_ppo2: { status: 'ok', value: o2(110) }, cabin_ppco2: { status: 'ok', value: 2 }, cabin_relative_humidity: { status: 'ok', value: 45 }, cabin_temperature: { status: 'ok', value: 22 } },
      co2: { complete: false }, comfort: {}, range: { cabin_pressure: C.rangeState('cabin_pressure', { value: P }) }, pio2: pi }, { sessionId: 's', nowSim: 1, nowReal: 1 });
    ok(!al3.some(x => x.key === 'range_cabin_pressure') && al3.some(x => x.key === 'pio2_abs_low' && x.status === 'active'), 'P-T07: basınç aralıkta olsa da oksijen uyarısı görünür kalır'); }
  // I — eski/yeni glukoz kuralları
  ok(!Object.keys(R.questions).some(q => /plan/i.test(q)) && ids(E.evaluate(mkR([], { ...tri, q_awake: 'yes', q_swallow: 'yes' }, [glu(60)]))).includes('G03'), 'I-T01: kişisel plan olmaması genel ilk yardımı engellemez');
  const oldTxt = E.index().common.cs_dusuk_glukoz.first;
  const allOut = []; ['tr', 'en'].forEach(lg => { L.setLang(lg); E.index().ref.symptoms.forEach(sy => ['yes', 'no', 'unsure'].forEach(vv => {
    const ev = E.evaluate(mkR([sy.id], Object.fromEntries(Object.keys(R.questions).map(q => [q, vv])), [glu(60), glu(50), glu(90)], noImp));
    ev.items.forEach(i => { allOut.push(i.title); i.steps.forEach(x => allOut.push(x.text)); }); ev.cards.forEach(c => c.first.concat(c.next).forEach(x => allOut.push(x.text))); })); });
  L.setLang('tr');
  ok(!allOut.some(t => /insülin|insulin|glukagon|glucagon|\bIV\b/i.test(t)), 'I-T02: çıktıda ilaç/insülin/glukagon adımı yok');
  ok(!allOut.some(t => t.includes(oldTxt.slice(0, 40))) && !allOut.some(t => /hipoglisemi planı|plandaki sürede/i.test(t)), 'I-T04: eski kural metni (plan zorunlu) hiçbir çıktıda yok (TR/EN)');
  e = E.evaluate(mkR(['halsizlik', 'bas_donmesi'], { ...tri, q_awake: 'yes', q_swallow: 'yes' }, []));
  ok(!ids(e).some(x => /^G0|G_/.test(x)), 'I-T03: özgül olmayan belirti tek başına düşük glukoz adımı açmaz (ölçüm gerekir)');
  const mm = v => E.evaluate(mkR([], tri, [{ measure: 'glucose', values: { v, mgdl: v * 18 }, unitOriginal: 'mmol/L', valueOriginal: v }])).vitals.glucose.level;
  ok(mm(3.88) === 'warn' && mm(3.89) === 'info', 'I-T05: 3,88 mmol/L (69,84) düşük; 3,89 (70,02) düşük değil — yuvarlamadan önce');
  ok(!ids(E.evaluate(mkR([], { ...tri, q_awake: 'yes', q_swallow: 'yes' }, [{ measure: 'glucose', values: {}, deviceFlag: 'LO' }]))).includes('G03'), 'I-T06: LO sayıya çevrilmez, düşük glukoz adımı açmaz');
  ok(R.supersededGlucose.length === 3 && R.glucoseSupersededBy.id === 'K07' && R.glucoseSupersededBy.sheet === 'Ortak kurallar', 'I: yerine geçilen eski kayıtlar dosya/sayfa/satır ile belgelendi');
  // M — B/M farkları
  const twelve = ['bas_donmesi', 'bayilma', 'bilinc_bulanikligi', 'asiri_yorgunluk', 'uyku_bozuklugu', 'mide_bulantisi', 'kusma', 'istahsizlik', 'bas_agrisi', 'nefes_darligi', 'carpinti', 'bulanik_gorme'];
  const dup = arr => arr.length !== new Set(arr).size;
  twelve.forEach(sy => { const ev = E.evaluate(mkR([sy], tri)); ok(!dup(ev.neededQuestions) && !dup(ev.neededMeasures.map(m => m.id)), 'M-T01: tekrar yok — ' + sy); });
  const evAll = E.evaluate(mkR(twelve, tri));
  ok(!dup(evAll.neededQuestions) && !dup(evAll.neededMeasures.map(m => m.id)) && evAll.neededMeasures.every(m => m.reasons.length >= 1), 'M-T02: çoklu belirtide her ölçüm bir kez, gerekçeleriyle');
  ok(E.evaluate(mkR(['bas_agrisi'], { ...tri, f_headache_sudden: 'yes', f_headache_severe: 'yes' })).urgent.some(i => i.ruleId === 'E_HEADACHE'), 'M-T03: acil bulgu bağlam/ölçüm beklemez');
  const nd = E.evaluate(mkR(['nefes_darligi'], tri)).cabinLinks.map(l => l.measure);
  ok(nd.includes('cabin_ppo2') && nd.includes('cabin_pressure') && nd.includes('cabin_ppco2'), 'Nefes darlığı kabin bağlamı oksijen + basınç + CO₂ içerir (B notları dahil)');
  ok(E.evaluate(mkR(['nefes_darligi'], tri)).neededMeasures.every(m => E.PERSONAL_IDS.includes(m.id)), 'Kabin bağlamı kişisel ölçüm/soru eklemez');
  ok(!allOut.concat(E.evaluate(mkR(twelve, tri)).cabinLinks.map(l => l.effect)).some(t => /sebebidir|nedeni budur|is the cause/i.test(t)), 'M-T07: olası ilişki «nedeni budur» diye sunulmaz');
}

console.log('5) Simülatör dayanıklılığı');
{
  const mem = {};
  const sctx = { console, Date, Math, setInterval: fn => { sctx.__tick = fn; return 1; }, clearInterval: () => {}, localStorage: { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } } };
  sctx.globalThis = sctx; vm.createContext(sctx);
  for (const f of ['app/js/store.js', 'app/js/sim.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), sctx);
  // Önceki hatanın bıraktığı bozuk kayıt: senaryo null
  mem['cm1.sim.state'] = JSON.stringify({ sessionId: 'S-x', sessionNo: 1, simMs: 0, rate: 60, mode: 'scenario', scenario: null, failSensor: null, recovering: false, o2frac: 0.21,
    mean: { pressure: 101.3, co2: 2, rh: 45, temp: 22 }, values: { pressure: 101.3, co2: 2, rh: 45, temp: 22 }, manualTargets: { pressure: 101.3, co2: 2, rh: 45, temp: 22 }, events: [] });
  const SIMX = sctx.CM_SIM; SIMX.start();
  ok(SIMX.state.scenario === 'normal', 'bozuk kayıtlı senaryo normal\'e onarılır');
  ok(SIMX.runScenario(null) === false && SIMX.state.scenario === 'normal', 'geçersiz senaryo reddedilir, durum korunur');
  ok(SIMX.runScenario(undefined) === false, 'tanımsız senaryo reddedilir');
  ok(SIMX.runScenario('depress') === true && SIMX.state.scenario === 'depress', 'basınç düşüşü başlar');
  SIMX.setRate(60);
  const p0 = SIMX.state.values.pressure;
  const sub = []; SIMX.subscribe(e => sub.push(e.sample));
  for (const sc of ['depress', 'co2_rise', 'heat_humid', 'sensor', 'normal']) {
    SIMX.runScenario(sc, { sensor: 'all' });
    let threw = null; try { for (let i = 0; i < 30; i++) sctx.__tick ? sctx.__tick() : null; } catch (e) { threw = e; }
    ok(!threw, sc + ': adım hatasız');
  }
  ok(typeof sctx.__tick === 'function', 'tick yakalandı');
  ok(SIMX.lastError === null, 'simülatör adımlarında hata yok');
  SIMX.runScenario('depress'); const pa = SIMX.state.values.pressure; for (let i = 0; i < 20; i++) sctx.__tick();
  ok(SIMX.state.values.pressure < pa - 1, 'basınç düşüşü: basınç azalır');
  const last = sub.filter(Boolean).at(-1); ok(Math.abs(last.values.cabin_ppo2 / last.values.cabin_pressure - 0.21) < 1e-9, 'ppO₂ = basınç × 0,21');
  SIMX.state.scenario = 'yok'; sctx.__tick();
  ok(SIMX.lastError !== null && SIMX.state.scenario === 'normal', 'adım hatası durumu onarır, döngü sürer');
}

console.log(`\n${pass} başarılı, ${fail} başarısız`);
process.exit(fail ? 1 : 0);
