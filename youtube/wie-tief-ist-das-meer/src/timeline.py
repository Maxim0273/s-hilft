"""Baut aus den Sprachabschnitten (s.json mit Wort-Zeitstempeln) die Gesamt-Timeline."""
import json, sys
src, out = sys.argv[1], sys.argv[2]
secs = json.load(open(src))
#        Pause vor jedem Abschnitt (Sekunden); vor Abschnitt 2 läuft der Titel
gaps = [0.8, 5.0, 2.4, 2.6, 2.8, 3.2, 2.8, 2.2, 2.8, 3.2, 1.6, 3.6, 2.2, 1.8]
t, tl = 0.0, []
for g, s in zip(gaps, secs):
    t += g
    tl.append(dict(start=round(t, 3), end=round(t + s['dur'], 3), text=s['prompt'],
                   words=[dict(w=w['text'], s=round(t + w['start'], 3), e=round(t + w['end'], 3)) for w in s['words']]))
    t += s['dur']
total = round(t + 9.0, 2)
json.dump(dict(total=total, sections=tl), open(out, 'w'), ensure_ascii=False)
open(out.replace('.json', '.js'), 'w').write('window.TL=' + json.dumps(dict(total=total, sections=tl), ensure_ascii=False))
print(total, [x['start'] for x in tl])
