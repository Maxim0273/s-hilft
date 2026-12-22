// Gemeinsame Bibliothek der Reihe "Meter für Meter"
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
