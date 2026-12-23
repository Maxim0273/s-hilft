"""Schnittplan der Shorts. python3 plan.py > plan.json
Clip:  (Quelle von, bis, Übergang hinein, [(Startzeit, x, y, Breite[, Drehung°, Dauer]) ...][, (Bildvorlauf s, abgebaut nach s), Standbild am Ende s])   Zeiten = Sekunden in der Folge, x/y/Breite im 1920x1080-Bild
Übergänge: tauch (runter), steig (hoch), quer, zoom (Durchflug), auge (Bullauge), blende. Der Übergang des ersten Clips ist die Schleife vom Ende zum Anfang.
Regel: Übergänge nur zwischen verschiedenen Motiven. Bleibt das Motiv gleich, fährt die Kamera, sonst gibt es Doppelbilder."""
import json, re, os, sys
B = os.path.dirname(os.path.abspath(__file__)) + '/../'
Z = eval(re.search(r"^Z = (\{.*\})$", open(B + 'gemeinsam/subs.py', encoding='utf8').read(), re.M).group(1))
F = {1: 'wie-tief-ist-das-meer', 2: 'zum-mittelpunkt-der-erde', 3: 'wo-hoert-die-erde-auf'}
M = [(['null', 'Komma', 'null', 'null', 'eins'], '0,001'), (['null', 'Komma', 'zwei'], '0,2'), (['null', 'Komma', 'vier'], '0,4'), (['eins', 'Komma', 'drei'], '1,3'), (['Zwei', 'Komma', 'zwei'], '2,2')]
# rand: wie weit das Bild oben/unten gespiegelt weiterläuft (0 = nur Farbe). stempel: (Zeit, Dauer, Text, Unterzeile). wucht: Zeiten für Kameraschlag und Wumms. fx: (Klang, Zeit, dB)
P = [
 dict(id='1-was-liegt-am-tiefsten-punkt', f=1, titel=['DAS LIEGT AM', 'TIEFSTEN PUNKT', 'DER ERDE'], musik='tief', rand=(60, 40), staub='#cdbf9a', clips=[
   (211.22, 234.36, 'zoom', [(0, 800, 670, 720), (214.7, 960, 690, 1000), (217.3, 830, 715, 560), (221.25, 1310, 640, 820, 0, .7), (224.75, 1320, 670, 620), (227.1, 1200, 640, 1020), (229.6, 1400, 470, 880), (231.7, 1310, 660, 700)]),
   (236.5, 252.6, 'auge', [(0, 800, 640, 640), (238.2, 960, 650, 900), (240.35, 1375, 780, 640, 0, .75), (242.0, 1290, 740, 880), (246.2, 1375, 790, 660), (249.7, 1330, 770, 560)])],
   stempel=[(218.7, 2.2, '1.000 ×', 'so viel Druck wie oben'), (233.0, 1.3, '20 Min.', 'am Grund')], wucht=[212.28, 230.6, 241.0], fx=[('crack', 230.56, -8), ('groan', 217.8, -10), ('sonar', 236.6, -14), ('shimmer', 240.9, -13)]),
 dict(id='2-teufelswurm', f=2, titel=['DER TEUFELSWURM', 'LEBT 1,3 km', 'UNTER DER ERDE'], musik='tief', rand=(480, 480), staub='#d8c19a', clips=[
   (25.56, 29.2, 'tauch', [(0, 860, 400, 700), (26.6, 860, 480, 640)]),
   (29.2, 39.5, 'auge', [(0, 1390, 480, 760), (30.2, 1390, 480, 580), (32.5, 1200, 470, 900), (35.3, 1390, 480, 640), (37.5, 1530, 450, 420)])],
   stempel=[(31.0, 1.7, '0,5 mm', 'lang')], wucht=[37.95], fx=[('drill', 25.56, -10), ('shimmer', 29.3, -13), ('groan', 36.9, -10)]),
 dict(id='3-hier-wiegst-du-nichts', f=2, titel=['HIER WIEGST', 'DU 0 kg'], musik='hell', rand=(150, 150), staub='#ffffff', clips=[
   (170.2, 182.32, 'tauch', [(0, 860, 480, 660), (173.15, 870, 510, 860), (175.0, 1200, 515, 620, 0, 1.3), (177.6, 1200, 515, 860), (180.0, 1200, 515, 740)]),
   (182.32, 189.2, 'auge', [(0, 1200, 480, 440), (183.5, 1200, 520, 600, -9), (185.0, 1200, 520, 900, 5)])],
   stempel=[(183.75, 2.0, '0 kg', '')], wucht=[172.2, 183.85], fx=[('shimmer', 183.7, -10), ('sonar', 175.6, -15)]),
 dict(id='4-wasser-kocht-bei-37-grad', f=3, titel=['HIER KOCHT', 'WASSER BEI', '37 °C'], musik='hell', rand=(60, 60), staub='#ffffff', clips=[
   (61.12, 65.12, 'steig', [(0, 805, 250, 820), (62.75, 812, 480, 480)]),
   (65.12, 73.45, 'quer', [(0, 1450, 480, 820), (66.95, 1440, 450, 740), (69.3, 1372, 440, 430), (71.3, 1445, 460, 780)], (.8, 2))],
   stempel=[(67.9, 1.55, '37 °C', 'statt 100 °C')], wucht=[67.95], fx=[('luft', 61.2, -12), ('kochen', 67.2, -8), ('kochen', 70.6, -7)]),
 dict(id='5-niemand-hat-die-atmosphaere-verlassen', f=3, titel=['NOCH NIE HAT', 'EIN MENSCH DIE', 'ATMOSPHÄRE VERLASSEN'], musik='hell', rand=(60, 40), staub='#bcd0ff', clips=[
   (144.36, 150.4, 'steig', [(0, 920, 370, 760), (146.4, 1200, 620, 960), (147.2, 1450, 720, 780, 0, .7), (148.3, 1430, 720, 620)]),
   (150.4, 166.2, 'zoom', [(0, 1180, 540, 760), (152.2, 1180, 540, 420), (155.0, 1275, 540, 1110), (159.4, 1350, 520, 940), (161.2, 1275, 540, 1110)], (1.2, 3))],
   stempel=[], wucht=[147.35, 157.6, 164.3], fx=[('rakete', 144.4, -13), ('shimmer', 152.4, -11), ('sonar', 159.6, -14)]),
 dict(id='6-tiefstes-loch-der-welt', f=2, titel=['DAS TIEFSTE', 'LOCH DER', 'MENSCHHEIT'], musik='tief', rand=(480, 480), staub='#c9b6c4', clips=[
   (59.9, 74.76, 'tauch', [(0, 860, 370, 640), (61.4, 1388, 420, 640, 0, .7), (64.5, 1130, 450, 880), (66.4, 1388, 470, 480), (68.2, 1388, 520, 820), (70.0, 1388, 530, 580), (73.1, 1388, 500, 420)]),
   (74.76, 81.1, 'auge', [(0, 860, 440, 460), (76.3, 1130, 460, 880)])],
   stempel=[(70.0, 2.4, '180 °C', 'heißes Gestein'), (78.6, 1.9, '0,2 %', 'des Weges zum Mittelpunkt')], wucht=[62.0, 73.75, 78.6], fx=[('drill', 59.9, -9), ('lava', 69.4, -9), ('groan', 73.2, -12)]),
 dict(id='7-leuchtende-tiefsee', f=1, titel=['3 VON 4 TIEREN', 'LEUCHTEN', 'HIER UNTEN'], musik='tief', rand=(60, 60), staub='#6ff2d2', clips=[
   (82.1, 85.17, 'tauch', [(0, 900, 480, 860), (83.4, 800, 500, 560)]),
   (89.5, 96.45, 'auge', [(0, 900, 520, 700), (91.7, 1200, 560, 1000)], (1.2, 3)),
   (96.45, 99.17, 'quer', [(0, 1370, 510, 890)], (.7, 1.6)),
   (99.17, 100.05, 'tauch', [(0, 1330, 500, 780)], (.35, .7), .15),
   (100.05, 101.09, 'tauch', [(0, 1310, 520, 820)], (.35, .7), .15),
   (101.09, 103.9, 'tauch', [(0, 1350, 540, 640), (102.25, 1300, 540, 960)], (.35, .8))],
   stempel=[(97.0, 2.0, '3 von 4', 'leuchten selbst')], wucht=[84.75, 102.6], fx=[('sonar', 82.3, -13), ('shimmer', 89.7, -11), ('shimmer', 102.4, -8), ('groan', 99.2, -14)]),
 dict(id='8-sprung-aus-41-km', f=3, titel=['ER SPRANG AUS', '41 km HÖHE'], musik='hell', rand=(60, 40), staub='#bcd0ff', clips=[
   (75.16, 79.95, 'steig', [(0, 820, 310, 740), (77.0, 900, 480, 960)]),
   (80.25, 87.25, 'auge', [(0, 1395, 440, 540), (83.75, 1395, 440, 440), (85.1, 1440, 600, 600), (86.1, 1420, 830, 600)], (.7, 1.8)),
   (87.25, 90.75, 'tauch', [(0, 830, 330, 700), (88.6, 815, 420, 560)])],
   stempel=[(87.9, 2.2, '15 Min.', 'später am Boden')], wucht=[76.0, 86.75], fx=[('luft', 75.2, -13), ('rakete', 85.15, -12), ('stern', 85.9, -12)]),
 dict(id='9-warum-der-erdkern-fest-ist', f=2, titel=['6.000 °C HEISS', 'UND TROTZDEM', 'FEST'], musik='tief', rand=(120, 120), staub='#ffe2a0', clips=[
   (151.9, 159.95, 'tauch', [(0, 860, 380, 680), (154.6, 860, 470, 860), (156.6, 860, 470, 600), (158.6, 870, 490, 480)]),
   (159.95, 168.6, 'auge', [(0, 1400, 480, 870), (163.9, 1400, 480, 660), (166.2, 1400, 480, 540)], (1.3, 2.4))],
   stempel=[(155.3, 1.5, '6.000 °C', ''), (161.6, 2.4, '3 Mio. ×', 'so viel Druck wie oben')], wucht=[159.3, 161.65, 167.2], fx=[('lava', 152.0, -10), ('groan', 164.2, -8)]),
]
out, FEHLER = [], []
for p in P:
    S = json.load(open(B + F[p['f']] + '/src/timeline.json'))['sections']; W = [dict(w) for s in S for w in s['words']]; T, clips, G = 0, [], []
    for a, b, ue, cam, *ex in p['clips']:
        w0 = [x for x in W if a - .01 <= (x['s'] + x['e']) / 2 <= b]; i = 0; V = []
        cut = [x for x in W if x['s'] < a - .02 < x['e'] - .02 or x['s'] < b - .02 < x['e'] - .05]
        if cut: print(p['id'], 'Schnitt mitten im Wort', (a, b), cut, file=sys.stderr); FEHLER.append(1)
        while i < len(w0):
            for pat, r in M:
                if [x['w'].strip('.,:') for x in w0[i:i + len(pat)]] == pat: V.append(dict(w=r, s=w0[i]['s'], e=w0[i + len(pat) - 1]['e'])); i += len(pat); break
            else:
                m = re.match(r'^(\w[\w-]*)(\W*)$', w0[i]['w']); V.append(dict(w=(Z.get(m[1], m[1]) + m[2]) if m else w0[i]['w'], s=w0[i]['s'], e=w0[i]['e'])); i += 1
        cur = []
        for j, w in enumerate(V):
            cur.append(dict(w=w['w'], s=round(w['s'] - a + T, 3), e=round(w['e'] - a + T, 3))); n = len(' '.join(x['w'] for x in cur)); nx = V[j + 1] if j + 1 < len(V) else None
            if not nx or w['w'][-1] in '.?:!' or (w['w'][-1] == ',' and n > 8) or n + 1 + len(nx['w']) > 17: G.append(cur); cur = []
        clips.append(dict(a=a, b=b, t=round(T, 3), ue=ue, cam=cam, vor=ex[0] if ex else [0, 1], halt=ex[1] if len(ex) > 1 else 0)); T += b - a
    clips[0]['ue'] = p['clips'][0][2]; m = lambda t: next((round(c['t'] + t - c['a'], 3) for c in clips if c['a'] - .02 <= t <= c['b']), None)
    st = [(m(t), d, x, y) for t, d, x, y in p['stempel']]; wu = [m(t) for t in p['wucht']]; fx = [(n, m(t), g) for n, t, g in p['fx']]; assert None not in wu + [x[0] for x in st] + [x[1] for x in fx], p['id']
    out.append(dict(id=p['id'], folge=F[p['f']], nr=p['f'], T=round(round(T * 30) / 30, 4), titel=p['titel'], musik=p['musik'], rand=p['rand'], staub=p['staub'], clips=clips, gruppen=G, stempel=st, wucht=wu, fx=fx))
if FEHLER: sys.exit(1)
print(json.dumps(out, ensure_ascii=False))
