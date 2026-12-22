"""Untertitel (SRT) aus den Wort-Zeitstempeln, Zahlwörter als Ziffern: python3 subs.py timeline.json ausgabe.srt"""
import json, sys, re
tl = json.load(open(sys.argv[1]))
Z = {'dreihundertzweiunddreißig': '332', 'Zweihundert': '200', 'Achthundertachtundzwanzig': '828', 'Tausend': '1.000', 'dreitausend': '3.000', 'dreitausendsiebenhundert': '3.700', 'dreitausendachthundert': '3.800', 'vierhundert': '400', 'Dreiundsiebzig': '73', 'Viertausend': '4.000', 'Fünftausend': '5.000', 'Sechstausend': '6.000', 'Achttausenddreihundertsechsunddreißig': '8.336', 'Zehntausendneunhundertfünfunddreißig': '10.935', 'Neunzehnhundertsechzig': '1960', 'zehntausendachthundertachtundneunzig': '10.898', 'zwanzig': '20', 'vierzig': '40', 'zwölf': '12', 'dreizehn': '13', 'zweieinhalb': '2,5', 'sechstausend': '6.000', 'hundertachtzig': '180', 'fünfzig': '50', 'dreißig': '30', 'hundertfünfzig': '150', 'sechshundert': '600', 'Zweitausendneunhundert': '2.900', 'Fünftausendeinhundertfünfzig': '5.150', 'Sechstausenddreihunderteinundsiebzig': '6.371', 'Fünftausendeinhundert': '5.100', 'zehn': '10', 'Achttausendachthundertneunundvierzig': '8.849', 'elftausenddreihundert': '11.300', 'neunzehn': '19', 'Einundvierzig': '41', 'achtzig': '80', 'neunzig': '90', 'Einhundert': '100', 'Vierhundert': '400', 'achtundzwanzigtausend': '28.000', 'Dreihundertvierundachtzigtausend': '384.000', 'Zwölf': '12', 'sechshundertdreißigtausend': '630.000'}
def conv(w): m = re.match(r'^(\w[\w-]*)(\W*)$', w); return Z.get(m[1], m[1]) + m[2] if m else w
def pct(s): s = s.replace('eins Komma drei Kilometern', '1,3 Kilometern').replace('Zwei Komma zwei Kilometer', '2,2 Kilometer').replace('null Komma zwei Prozent', '0,2 Prozent').replace('null Komma vier Prozent', '0,4 Prozent').replace('null Komma null null eins Prozent', '0,001 Prozent'); return s[0].upper() + s[1:] if s[:5] == 'null ' else s
ts = lambda x: '%02d:%02d:%02d,%03d' % (x // 3600, x % 3600 // 60, x % 60, round(x % 1 * 1000) % 1000)
cues = []
for s in tl['sections']:
    cur = []; W = s['words']
    for i, w in enumerate(W):
        cur.append(w); n = len(pct(' '.join(conv(x['w']) for x in cur))); nx = W[i + 1]['w'] if i + 1 < len(W) else ''
        num = any(x['w'] in ('null', 'Komma', 'eins', 'Zwei') for x in cur[-2:]) and w['w'][-1] not in '.?:' and w['w'] not in ('Kilometern', 'Kilometer') and w['w'].rstrip('.') != 'Prozent'
        end = w['w'][-1] in '.?:' and n > 8 or (w['w'][-1] == ',' and n > 38) or n + len(nx) > 74
        if (end and not num) or not nx: cues.append((cur[0]['s'], cur[-1]['e'], pct(' '.join(conv(x['w']) for x in cur)))); cur = []
out = []
for i, (a, b, t) in enumerate(cues):
    b = min(b + .35, cues[i + 1][0] - .04) if i + 1 < len(cues) else b + .4
    if len(t) > 40:
        sp = [m.start() for m in re.finditer(' ', t)]; k = min(sp, key=lambda p: abs(p - len(t) / 2)); t = t[:k] + '\n' + t[k + 1:]
    out.append(f'{i + 1}\n{ts(a)} --> {ts(b)}\n{t}\n')
open(sys.argv[2], 'w', encoding='utf8').write('\n'.join(out)); print(len(out), 'Untertitel, längste Zeile', max(len(l) for c in out for l in c.split('\n')[2:]))
