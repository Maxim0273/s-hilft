# Meter für Meter: Regeln für neue Videos

Lies diese Datei, bevor du ein Video oder einen Short baust. Nach jedem fertigen Video unter "Lernprotokoll" ergänzen, was funktioniert hat und was nicht. Echte Zahlen aus YouTube Studio gehen vor Faustregeln aus dem Netz.

## Schnitt und Übergänge
- Übergang nur, wenn das Motiv wechselt. Bleibt das Motiv gleich, fährt die Kamera. Eine Überblendung zwischen zwei Ansichten desselben Objekts gibt Doppelbilder.
- Der Übergang hat einen Sinn: `tauch`/`steig` für tiefer/höher, `auge` (Bullauge) für "schau genauer hin", `zoom` für Ortswechsel, `quer` für das nächste Beispiel.
- Dauer etwa 0,56 s, weich an und aus, höchste Geschwindigkeit genau auf dem Schnitt.
- Bewegungsunschärfe ist Pflicht: 12 bis 22 Teilbilder pro Bild, Verschluss halb offen.
- Blendet eine Szene ihr Motiv selbst erst ein, das Bild vorlaufen lassen (`vor`), sonst zeigt der Übergang ins Leere.
- Nie mitten im Wort schneiden. `plan.py` prüft das.

## Kamera
- Nie ganz stillstehen, aber ruhig: federnde Fahrten mit kaum Überschwingen, dazwischen leichtes Atmen.
- Zeigt immer auf das, worüber gerade gesprochen wird. Fahrt etwa 0,2 s vor dem Wort starten.
- Nah ran bei Pointen, weit bei Größenvergleichen. Kleiner Kameraschlag auf Einschläge.
- Beschriftungen in der Szene nicht vom Bildrand abschneiden lassen.

## Shorts
- Das erste Bild zeigt sofort Motiv und Titel. Kein Schwarz, kein Einblenden.
- Titel nach 2 s verkleinern, eine große Zahl ("Stempel") pro Gedanke.
- Pointe ans Ende, danach etwa 0,3 s stehen lassen, dann Schleife in den Anfang. Bild und Ton laufen im Kreis.
- Untertitel bis Höhe 1400 von 1920, darunter liegt die Bedienleiste von YouTube.
- Ein Gedanke pro Short. Lieber zwei kurze als ein langer.

## Ton
- Rauschen: lauteste Stelle auf der schnellsten Stelle der Bewegung. Einschlag: auf der Landung.
- Stimme etwa 13 dB über der Musik, Endlautstärke -14 LUFS.

## Inhalt
- Eine durchgehende Geschichte statt Faktenliste. Jede Zahl braucht eine Quelle in `quellen.txt`.
- Lange Folgen: Ziel 10 bis 16 Minuten (Median des Vorbilds "Dinge Erklärt" lag im Dezember 2026 bei 12:28). Titel neugierig, aber wahr.

## Technik
- Shorts: `shorts/plan.py` (Schnittplan) > `plan.json`, `shorts.mjs` (Bild), `ton.py` (Ton), `scharf.js` (höhere Auflösung für nahe Fahrten).
- ElevenLabs kostet 1 Credit pro Zeichen. Vor dem Vertonen Guthaben prüfen, nie überziehen.

## Lernprotokoll
- 23.12.2026, Shorts Fassung 1: Kamera stand still, keine Übergänge, erstes Bild schwarz, Szene füllte nur die halbe Höhe. Fassung 2 mit eigenem Schnittsystem neu gebaut. Zuschauerzahlen fehlen noch.
