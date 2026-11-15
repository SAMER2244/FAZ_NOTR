#!/usr/bin/env python3
"""Kaynak Excel dosyalarından yapılandırılmış referans verisi çıkarır.
Kaynak dosyalar DEĞİŞTİRİLMEZ. Çıktı: data/reference.json ve app/js/data/reference.js
Kullanım: python3 -I tools/extract.py <proje_klasörü>
"""
import zipfile, sys, re, json, hashlib, os
import xml.etree.ElementTree as ET

NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main',
      'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
REF_VERSION = 'ref-2026-11-15.1'

def read_xlsx(path):
    z = zipfile.ZipFile(path)
    ss = []
    if 'xl/sharedStrings.xml' in z.namelist():
        for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si', NS):
            ss.append(''.join(t.text or '' for t in si.iter('{%s}t' % NS['m'])))
    wb = ET.fromstring(z.read('xl/workbook.xml'))
    rels = ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))
    rmap = {r.get('Id'): r.get('Target') for r in rels}
    sheets = {}
    for sh in wb.find('m:sheets', NS):
        t = rmap[sh.get('{%s}id' % NS['r'])].lstrip('/')
        t = t if t.startswith('xl/') else 'xl/' + t
        rows = {}
        for row in ET.fromstring(z.read(t)).iter('{%s}row' % NS['m']):
            cells = {}
            for c in row.findall('m:c', NS):
                v = c.find('m:v', NS); ty = c.get('t')
                if ty == 's' and v is not None: val = ss[int(v.text)]
                elif ty == 'inlineStr': val = ''.join(x.text or '' for x in c.iter('{%s}t' % NS['m']))
                else: val = v.text if v is not None else ''
                if val != '':
                    cells[re.match(r'[A-Z]+', c.get('r')).group()] = val.strip()
            if cells: rows[int(row.get('r'))] = cells
        sheets[sh.get('name')] = rows
    return sheets

TR = str.maketrans('çğıöşüÇĞİÖŞÜâî', 'cgiosuCGIOSUai')
def slug(s):
    s = s.translate(TR).lower()
    return re.sub(r'[^a-z0-9]+', '_', s).strip('_')

MEASURE = {
    'Tansiyon': 'bp', 'Nabız': 'pulse', 'SpO₂': 'spo2', 'Solunum sayısı': 'resp_rate',
    'Vücut sıcaklığı': 'body_temp', 'Parmak ucu kan şekeri': 'glucose',
    'Uyku süresi ve kalitesi': 'log_sleep', 'Sıvı tüketimi': 'log_fluid', 'Son öğün saati': 'log_meal',
    'ppO₂': 'cabin_ppo2', 'ppCO₂': 'cabin_ppco2', 'Kabin basıncı': 'cabin_pressure',
}
def measures(cell):
    out = []
    for m in [x.strip() for x in cell.split('·')]:
        if not m or m == '—': continue
        if m not in MEASURE: raise SystemExit(f'Bilinmeyen ölçüm adı: {m!r}')
        out.append(MEASURE[m])
    return out

def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()

def main(root):
    F_CARDS = 'Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx'
    F_MAP = 'Astronot_Sagligi_Olcum_Haritasi.xlsx'
    F_SYM = 'Astronot_Sagligi_Belirti_Olcum.xlsx'
    F_PERS = 'Kisisel_Olcumler_Referans_ve_Kurallar.xlsx'
    F_HUM = 'Kabin_Nem_ve_Sicaklik.xlsx'
    files = [F_CARDS, F_MAP, F_SYM, F_PERS, F_HUM, 'Kabin_Olcumleri_ve_Simulasyon.md']
    src_files = {f: {'sha256': sha(os.path.join(root, f))} for f in files}
    cards_x = read_xlsx(os.path.join(root, F_CARDS))
    map_x = read_xlsx(os.path.join(root, F_MAP))
    sym_x = read_xlsx(os.path.join(root, F_SYM))
    pers_x = read_xlsx(os.path.join(root, F_PERS))

    def src(f, sheet, row, col=None):
        d = {'file': f, 'sheet': sheet, 'row': row}
        if col: d['col'] = col
        return d

    groups, symptoms, warnings = [], [], []
    sh = 'Belirti kartları'
    for r, c in sorted(cards_x[sh].items()):
        if r <= 3: continue
        g, s = c['A'], c['B']
        gid = slug(g)
        if gid not in [x['id'] for x in groups]: groups.append({'id': gid, 'name': g})
        symptoms.append({
            'id': slug(s), 'name': s, 'group': gid,
            'card': {
                'first': {'text': c['C'], 'src': src(F_CARDS, sh, r, 'C')},
                'next': {'text': c['D'], 'src': src(F_CARDS, sh, r, 'D')},
                'sourceUrls': [c[k] for k in 'EFGHI' if k in c],
            },
            'links': [], 'factors': [],
        })
    by_name = {s['name']: s for s in symptoms}

    sh = 'Belirti–ölçüm eşleştirmesi'
    for r, c in sorted(map_x[sh].items()):
        if r <= 3: continue
        s = by_name.get(c['B'])
        if not s: warnings.append(f'{F_MAP}/{sh}/R{r}: kart dosyasında olmayan belirti {c["B"]}'); continue
        s['links'].append({
            'id': f'lnk_{s["id"]}_{r}', 'measures': measures(c['C']), 'dataSource': c['D'],
            'where': c['E'], 'when': c['F'], 'role': c['G'], 'cardEffect': c['H'],
            'src': src(F_MAP, sh, r)})

    sh = 'Belirti ve ölçüm'
    for r, c in sorted(sym_x[sh].items()):
        if r <= 4: continue
        s = by_name.get(c['B'])
        if not s: warnings.append(f'{F_SYM}/{sh}/R{r}: kart dosyasında olmayan belirti {c["B"]}'); continue
        s['factors'].append({
            'id': f'fac_{s["id"]}_{r}', 'cause': c['C'], 'measures': measures(c['D']),
            'role': c['E'], 'interpretation': c['F'], 'evidence': c['G'], 'note': c.get('H', ''),
            'src': src(F_SYM, sh, r)})

    common = []
    sh = 'Ortak adımlar'
    for r, c in sorted(cards_x[sh].items()):
        if r <= 3: continue
        common.append({'id': 'cs_' + slug(c['A']), 'condition': c['A'], 'first': c['B'], 'next': c['C'],
                       'src': src(F_CARDS, sh, r)})

    decision = []
    sh = 'Karar kuralları'
    for r, c in sorted(map_x[sh].items()):
        if r <= 3: continue
        decision.append({'id': 'dr_' + c['A'], 'condition': c['B'], 'behaviour': c['C'], 'limit': c['D'],
                         'src': src(F_MAP, sh, r)})

    measure_map = []
    sh = 'Ölçüm haritası'
    for r, c in sorted(map_x[sh].items()):
        if r <= 3: continue
        measure_map.append({'measure': MEASURE.get(c['C'].split(' (')[0], c['C']), 'name': c['C'],
                            'dataSource': c['D'], 'usage': c['E'], 'src': src(F_MAP, sh, r)})

    personal = []
    sh = 'Ölçüm bilgileri'
    for r, c in sorted(pers_x[sh].items()):
        if r <= 5: continue
        personal.append({'id': c['A'], 'measure': c['B'], 'kind': c['C'], 'info': c['D'], 'app': c['E'],
                         'evidence': c.get('F', ''), 'src': src(F_PERS, sh, r)})
    pcommon = []
    sh = 'Ortak kurallar'
    for r, c in sorted(pers_x[sh].items()):
        if r <= 5: continue
        pcommon.append({'id': c['A'], 'topic': c['B'], 'info': c['C'], 'app': c['D'], 'basis': c.get('E', ''),
                        'src': src(F_PERS, sh, r)})

    out = {'version': REF_VERSION, 'files': src_files, 'groups': groups, 'symptoms': symptoms,
           'commonSteps': common, 'decisionRules': decision, 'measureMap': measure_map,
           'personal': personal, 'personalCommon': pcommon, 'warnings': warnings}
    os.makedirs(os.path.join(root, 'data'), exist_ok=True)
    js = json.dumps(out, ensure_ascii=False, indent=1)
    open(os.path.join(root, 'data', 'reference.json'), 'w', encoding='utf-8').write(js)
    open(os.path.join(root, 'app', 'js', 'data', 'reference.js'), 'w', encoding='utf-8').write(
        '/* OTOMATİK ÜRETİLDİ: tools/extract.py — elle düzenlemeyin. */\n'
        '(function (g) { g.CM_REFERENCE = ' + js + '; })(typeof window !== "undefined" ? window : globalThis);\n')
    print(f'{len(symptoms)} belirti, {len(groups)} grup, {sum(len(s["links"]) for s in symptoms)} eşleştirme, '
          f'{sum(len(s["factors"]) for s in symptoms)} etken satırı, {len(personal)} kişisel satır, uyarı: {len(warnings)}')
    for w in warnings: print('UYARI', w)

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '.')
