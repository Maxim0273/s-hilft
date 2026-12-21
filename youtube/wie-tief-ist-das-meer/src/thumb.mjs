import { createRequire } from 'module'; import path from 'path'; import { fileURLToPath } from 'url'; const { chromium } = createRequire(import.meta.url)('playwright');
const d = path.dirname(fileURLToPath(import.meta.url)); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
await p.goto('file://' + d + '/thumb.html'); await p.waitForFunction(() => document.title === 'ok'); await p.screenshot({ path: process.argv[2] }); await b.close();
