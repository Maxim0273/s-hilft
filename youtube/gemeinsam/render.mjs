// OHNE_KORN=1 lässt das Filmkorn weg (kleinere Dateien)
// node render.mjs <folge/src> still <ausgabeordner> <t1> <t2> ...           Einzelbilder
// node render.mjs <folge/src> seg <ausgabe.mp4> <startbild> <endbild>       Abschnitt als Video (30 fps)
import { createRequire } from 'module'; import { spawn } from 'child_process'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const [folge, mode, dest, ...a] = process.argv.slice(2); const dir = path.resolve(folge);
const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
p.on('pageerror', e => { console.error('SEITENFEHLER', e.message); process.exitCode = 1; });
await p.goto('file://' + dir + '/index.html' + (process.env.OHNE_KORN ? '?ohnekorn' : '')); await p.evaluate(() => window.ready);
if (mode === 'still') { for (const t of a) { const d = await p.evaluate(t => window.frame(t, .85), +t); fs.writeFileSync(`${dest}/f${(+t).toFixed(2).padStart(7, '0')}.jpg`, Buffer.from(d, 'base64')); } }
else {
  const [s, e] = a.map(Number); const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-g', '60', '-threads', '1', dest], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = s; i < e; i++) { const d = await p.evaluate(t => window.frame(t), i / 30); if (!ff.stdin.write(Buffer.from(d, 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('fertig', dest, e - s);
}
await b.close();
