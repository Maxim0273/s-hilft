# Wie tief ist das Meer wirklich?

Folge 1 der Reihe "Meter für Meter". Motion-Graphics-Video (1920x1080, 30 fps, 4:45 min), komplett aus Code gerendert.
Video, Sprache, Musik und Effekte liegen nicht im Repo, sondern in Google Drive bzw. ElevenLabs.

- `publish/`: Thumbnail, Untertitel, YouTube-Texte mit Quellen
- `src/timeline.py`: Sprachabschnitte und Wort-Zeitstempel zur Gesamt-Timeline
- `src/core.js`, `creatures.js`, `scenes.js`: Tauchprofil, Figuren, Szenen (`render(t)` zeichnet genau ein Bild)
- `src/render.mjs`: Einzelbilder oder Videoabschnitte rendern (Playwright und ffmpeg)
- `src/mix.py`: Tonmischung
- `src/subs.py`: Untertitel

Beispiel: `node src/render.mjs still <ordner> 24.5 130` rendert zwei Prüfbilder.
