"""Untertitel (SRT) aus den Wort-Zeitstempeln, Zahlwörter als Ziffern: python3 subs.py timeline.json ausgabe.srt"""
import json, sys, re
tl = json.load(open(sys.argv[1]))
Z = {'dreihundertzweiunddreißig': '332', 'Zweihundert': '200', 'Achthundertachtundzwanzig': '828', 'Tausend': '1.000', 'dreitausend': '3.000', 'dreitausendsiebenhundert': '3.700', 'dreitausendachthundert': '3.800', 'vierhundert': '400', 'Dreiundsiebzig': '73', 'Viertausend': '4.000', 'Fünftausend': '5.000', 'Sechstausend': '6.000', 'Achttausenddreihundertsechsunddreißig': '8.336', 'Zehntausendneunhundertfünfunddreißig': '10.935', 'Neunzehnhundertsechzig': '1960', 'zehntausendachthundertachtundneunzig': '10.898', 'zwanzig': '20', 'vierzig': '40', 'zwölf': '12', 'dreizehn': '13', 'zweieinhalb': '2,5'}
def conv(w): m = re.match(r'^(\w[\w-]*)(\W*)$', w); return Z.get(m[1], m[1]) + m[2] if m else w
def pct(s): s = s.replace('null Komma vier Prozent', '0,4 Prozent').replace('null Komma null null eins Prozent', '0,001 Prozent'); return s[0].upper() + s[1:] if s[:5] == 'null ' else s
ts = lambda x: '%02d:%02d:%02d,%03d' % (x // 3600, x % 3600 // 60, x % 60, round(x % 1 * 1000) % 1000)
cues = []
for s in tl['sections']:
    cur = []; W = s['words']
    for i, w in enumerate(W):
        cur.append(w); n = len(pct(' '.join(conv(x['w']) for x in cur))); nx = W[i + 1]['w'] if i + 1 < len(W) else ''
        num = any(x['w'] in ('null', 'Komma') for x in cur[-2:]) and w['w'].rstrip('.') != 'Prozent'
        end = w['w'][-1] in '.?:' and n > 8 or (w['w'][-1] == ',' and n > 38) or n + len(nx) > 74
        if (end and not num) or not nx: cues.append((cur[0]['s'], cur[-1]['e'], pct(' '.join(conv(x['w']) for x in cur)))); cur = []
out = []
for i, (a, b, t) in enumerate(cues):
    b = min(b + .35, cues[i + 1][0] - .04) if i + 1 < len(cues) else b + .4
    if len(t) > 40:
        sp = [m.start() for m in re.finditer(' ', t)]; k = min(sp, key=lambda p: abs(p - len(t) / 2)); t = t[:k] + '\n' + t[k + 1:]
    out.append(f'{i + 1}\n{ts(a)} --> {ts(b)}\n{t}\n')
open(sys.argv[2], 'w', encoding='utf8').write('\n'.join(out)); print(len(out), 'Untertitel, längste Zeile', max(len(l) for c in out for l in c.split('\n')[2:]))
