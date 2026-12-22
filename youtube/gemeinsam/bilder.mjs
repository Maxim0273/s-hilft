// node bilder.mjs <folge/src> <zeichnung.js> <ausgabe.png> <breite> <hoehe>   Standbilder (Thumbnail, Kanalbild, Banner)
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; const { chromium } = createRequire(import.meta.url)('playwright');
const [folge, js, out, w, h] = process.argv.slice(2); const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage(); p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
await p.goto('file://' + path.resolve(folge) + '/index.html'); await p.evaluate(() => window.ready); await p.evaluate(([w, h]) => { cv.width = w; cv.height = h; later = null; }, [+w, +h]);
const f3 = fs.readFileSync(new URL('../wo-hoert-die-erde-auf/src/folge.js', import.meta.url), 'utf8'), extra = f3.slice(f3.indexOf('function drawKapsel'), f3.indexOf('function drawGeier')).replace('function drawKapsel', 'window.kapsel = function');
if (!folge.includes('wo-hoert')) await p.addScriptTag({ content: extra }); await p.addScriptTag({ content: fs.readFileSync(js, 'utf8') });
fs.writeFileSync(out, Buffer.from((await p.evaluate(() => cv.toDataURL('image/png'))).split(',')[1], 'base64')); await b.close();
