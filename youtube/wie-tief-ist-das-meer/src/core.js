// Grundfunktionen: Mathe, Text, Timeline, Tiefen-Mapping, Farben
const W = 1920, H = 1080;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d', { alpha: false });
const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const layer = mk(), lx = layer.getContext('2d');

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const out = k => 1 - Math.pow(1 - k, 4);
const inn = k => k * k * k;
const back = k => { const c = 1.4; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const TAU = Math.PI * 2;
// Ein- und Ausblenden: 0..1..0
const vis = (t, a, b, di = .5, dq = .4) => Math.min(out(seg(t, a, a + di)), 1 - io(seg(t, b - dq, b)));
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let r = Math.imul(s ^ s >>> 15, 1 | s); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
const noise1 = (x, s = 0) => { const h = n => { const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }; const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(h(i), h(i + 1), u); };
const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// ---- Timeline-Zugriff: Zeitpunkt eines Wortes in Abschnitt n (ab 1) ----
const S = i => TL.sections[i - 1];
function at(i, word, nth = 1) {
  let k = 0;
  for (const w of S(i).words) if (w.w.toLowerCase().startsWith(word.toLowerCase()) && ++k === nth) return w.s;
  throw new Error(`Wort "${word}" (${nth}) fehlt in Abschnitt ${i}`);
}

// ---- Farben ----
const C = { ink: '#f4efe2', dim: 'rgba(244,239,226,.62)', sub: '#ffae2b', subD: '#d97a12', coral: '#ff5d43', glow: '#6ff2d2', ice: '#8fc7ff', dark: '#05070d' };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const p = hex(a), q = hex(b); return `#${p.map((v, i) => Math.round(lerp(v, q[i], k)).toString(16).padStart(2, '0')).join('')}`; };
function ramp(stops, d) { for (let i = 1; i < stops.length; i++) if (d <= stops[i][0]) { const [d0, c0] = stops[i - 1], [d1, c1] = stops[i]; return mix(c0, c1, clamp((d - d0) / (d1 - d0))); } return stops[stops.length - 1][1]; }
const waterTop = d => ramp([[0, '#43c3c4'], [20, '#2bb0c0'], [40, '#1b9dba'], [200, '#0f6d9c'], [332, '#0b4f80'], [828, '#072c52'], [1000, '#04172f'], [3000, '#041226'], [6000, '#040c1a'], [10935, '#04070f']], d);
const waterBot = d => ramp([[0, '#1592ab'], [20, '#1088a6'], [40, '#0b729a'], [200, '#0a4674'], [332, '#07315a'], [828, '#041a36'], [1000, '#030d1e'], [3000, '#030a17'], [6000, '#02060f'], [10935, '#020409']], d);

// ---- Tiefe -> Bildschirm-Weltkoordinate (stückweise linear) ----
const KN = [[0, 0], [20, 760], [40, 1450], [200, 3500], [332, 5400], [828, 8000], [1000, 9700], [2992, 13200], [3682, 15600], [3800, 16700], [5600, 20900], [6000, 22600], [6600, 24600], [8336, 28000], [10800, 32600], [10898, 33560], [10935, 33630]];
function wy(d) { for (let i = 1; i < KN.length; i++) if (d <= KN[i][0]) return lerp(KN[i - 1][1], KN[i][1], (d - KN[i - 1][0]) / (KN[i][0] - KN[i - 1][0])); return KN[KN.length - 1][1]; }

// ---- Tauchprofil ----
const K = [
  [0, 0], [at(2, 'Doch'), 0], [at(2, 'zwanzig') + .5, 20], [at(2, 'Bei') - .2, 20], [at(2, 'vierzig') + .4, 40],
  [S(2).end + .2, 40], [S(3).start + .6, 200], [at(3, 'Bei'), 200], [at(3, 'Metern') + .1, 332],
  [S(3).end + .5, 332], [at(4, 'Meter'), 828], [S(4).end + .6, 828], [at(5, 'Meter'), 1000],
  [S(5).end + .3, 1000], [at(6, 'Meter'), 2992], [S(6).end + .2, 2992], [at(7, 'Meter'), 3682],
  [at(7, 'Und'), 3682], [at(7, 'Metern'), 3800], [S(7).end + .1, 3800], [at(8, 'Viertausend') + .3, 4000], [at(8, 'Fünftausend') + .4, 5000],
  [S(8).end, 5600], [at(9, 'Meter'), 6000], [at(9, 'Tiefer'), 6000], [S(9).end + .1, 6600], [at(10, 'Meter'), 8336],
  [S(11).end + .1, 8336], [at(12, 'Boden'), 10935], [S(12).end + .3, 10935], [at(13, 'fast'), 10898], [9999, 10898]];
function depth(t) { for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const k = seg(t, K[i - 1][0], K[i][0]); const lin = i === 22; return lerp(K[i - 1][1], K[i][1], lin ? k : (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)); } return 10898; }

// ---- Text ----
const FF = { bc: '"BC"', b: '"BB"' };
function txt(s, x, y, o = {}) {
  const g = o.g || ctx; g.save();
  g.globalAlpha *= o.a ?? 1; g.font = `${o.w || 600} ${o.s || 40}px ${FF[o.f || 'bc']}`;
  g.letterSpacing = (o.tr || 0) + 'px'; g.textAlign = o.al || 'left'; g.textBaseline = o.bl || 'alphabetic';
  g.fillStyle = o.c || C.ink; g.fillText(s, x, y); const w = g.measureText(s).width; g.restore(); return w;
}
const tw = (s, o = {}) => { ctx.save(); ctx.font = `${o.w || 600} ${o.s || 40}px ${FF[o.f || 'bc']}`; ctx.letterSpacing = (o.tr || 0) + 'px'; const w = ctx.measureText(s).width; ctx.restore(); return w; };
// Zeile, die von unten aus einer Maske hochfährt und nach oben verschwindet
let later = null; // Texte werden nach der Vignette gezeichnet
function rise(s, x, y, t, a, b, o = {}) {
  if (t < a || t > b) return; if (later) { later.push(() => rise(s, x, y, t, a, b, o)); return; }
  const sz = o.s || 40, ki = out(seg(t, a, a + .55)), ko = inn(seg(t, b - .35, b));
  ctx.save(); ctx.beginPath(); ctx.rect(0, y - sz * .98, W, sz * 1.28); ctx.clip();
  txt(s, x, y + sz * 1.3 * (1 - ki) - sz * 1.3 * ko, o); ctx.restore();
}
function line(x1, y1, x2, y2, o = {}) { const g = o.g || ctx; g.save(); g.globalAlpha *= o.a ?? 1; g.strokeStyle = o.c || C.ink; g.lineWidth = o.w || 2; g.lineCap = o.cap || 'butt'; if (o.dash) { g.setLineDash(o.dash); g.lineDashOffset = o.off || 0; } g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore(); }
function glow(g, x, y, r, c, a = 1) { const q = g.createRadialGradient(x, y, 0, x, y, r), [R, G, B] = hex(c); q.addColorStop(0, `rgba(${R},${G},${B},${a})`); q.addColorStop(.35, `rgba(${R},${G},${B},${a * .35})`); q.addColorStop(1, `rgba(${R},${G},${B},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
const P = (g, fn) => { g.beginPath(); fn(g); };
function ell(g, x, y, a, b, r = 0, c) { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); if (c) { g.fillStyle = c; g.fill(); } }
function rr(g, x, y, w, h, r, c) { g.beginPath(); g.roundRect(x, y, w, h, r); if (c) { g.fillStyle = c; g.fill(); } }
