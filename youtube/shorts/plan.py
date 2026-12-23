"""Plan der Shorts: Ausschnitte, Titel und wortgenaue Untertitel. python3 plan.py > plan.json"""
import json, re, os
B = os.path.dirname(os.path.abspath(__file__)) + '/../'
src = open(B + 'gemeinsam/subs.py', encoding='utf8').read(); Z = eval(re.search(r"^Z = (\{.*\})$", src, re.M).group(1))
F = {1: 'wie-tief-ist-das-meer', 2: 'zum-mittelpunkt-der-erde', 3: 'wo-hoert-die-erde-auf'}
#      Kennung, Folge, erster und letzter Abschnitt, Titelzeilen
P = [('1-was-liegt-am-tiefsten-punkt', 1, 12, 13, ['DAS LIEGT AM', 'TIEFSTEN PUNKT', 'DER ERDE']),
     ('2-teufelswurm', 2, 2, 2, ['DER TEUFELSWURM', 'LEBT 1,3 km', 'UNTER DER ERDE']),
     ('3-hier-wiegst-du-nichts', 2, 9, 10, ['HIER WIEGST', 'DU 0 kg', '']),
     ('4-wasser-kocht-bei-37-grad', 3, 4, 4, ['HIER KOCHT', 'WASSER BEI', '37 °C']),
     ('5-niemand-hat-die-atmosphaere-verlassen', 3, 9, 9, ['NOCH NIE HAT', 'EIN MENSCH DIE', 'ATMOSPHÄRE VERLASSEN']),
     ('6-tiefstes-loch-der-welt', 2, 4, 4, ['DAS TIEFSTE', 'LOCH DER', 'MENSCHHEIT']),
     ('7-leuchtende-tiefsee', 1, 5, 5, ['3 VON 4 TIEREN', 'LEUCHTEN', 'HIER UNTEN']),
     ('8-sprung-aus-41-km', 3, 5, 5, ['ER SPRANG AUS', '41 km HÖHE', ''])]
M = [(['null', 'Komma', 'null', 'null', 'eins'], '0,001'), (['null', 'Komma', 'zwei'], '0,2'), (['null', 'Komma', 'vier'], '0,4'), (['eins', 'Komma', 'drei'], '1,3'), (['Zwei', 'Komma', 'zwei'], '2,2')]
out = []
for kid, f, a, b, titel in P:
    S = json.load(open(B + F[f] + '/src/timeline.json'))['sections'][a - 1:b]; W = [dict(w) for s in S for w in s['words']]; i = 0; V = []
    while i < len(W):
        for pat, r in M:
            if [x['w'] for x in W[i:i + len(pat)]] == pat: V.append(dict(w=r, s=W[i]['s'], e=W[i + len(pat) - 1]['e'])); i += len(pat); break
        else:
            m = re.match(r'^(\w[\w-]*)(\W*)$', W[i]['w']); V.append(dict(w=(Z.get(m[1], m[1]) + m[2]) if m else W[i]['w'], s=W[i]['s'], e=W[i]['e'])); i += 1
    G, cur = [], []
    for j, w in enumerate(V):
        cur.append(w); n = len(' '.join(x['w'] for x in cur)); nx = V[j + 1] if j + 1 < len(V) else None
        if not nx or w['w'][-1] in '.?:!' or (w['w'][-1] == ',' and n > 10) or n + 1 + len(nx['w']) > 21: G.append(cur); cur = []
    out.append(dict(id=kid, folge=F[f], nr=f, a=round(max(0, S[0]['start'] - .35), 3), b=round(S[-1]['end'] + 1.1, 3), titel=[x for x in titel if x], gruppen=G))
print(json.dumps(out, ensure_ascii=False))
