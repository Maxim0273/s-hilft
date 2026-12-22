// Gemeinsamer Rahmen: Anzeige, Beschriftung, Titel, Abspann, Korn
const grain = mk(512, 512); { const g = grain.getContext('2d'), R = rng(9), d = g.createImageData(512, 512); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = R() * 255; d.data[i + 3] = 13; } g.putImageData(d, 0, 0); }
C.acc = C.sub; // Akzentfarbe der Beschriftung, darf je Bild wechseln
const pwl = KN => d => { for (let i = 1; i < KN.length; i++) if (d <= KN[i][0]) return lerp(KN[i - 1][1], KN[i][1], (d - KN[i - 1][0]) / (KN[i][0] - KN[i - 1][0])); return KN[KN.length - 1][1]; };
const profil = K => t => { for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const k = seg(t, K[i - 1][0], K[i][0]); return lerp(K[i - 1][1], K[i][1], k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); } return K[K.length - 1][1]; };
const de = (x, n = 1) => { const [a, b] = x.toFixed(n).split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (b ? ',' + b : ''); };
function cap(t, a, b, big, small, o = {}) {
  const sB = o.s || 88, y = o.y || 930, x = o.x || 96, L = [].concat(big), Sm = small ? [].concat(small) : [], smH = Sm.length * 46, y0 = y - smH - (L.length - 1) * sB * .98;
  L.forEach((s, i) => rise(s, x, y0 + i * sB * .98, t, a + i * .1, b, { s: sB, w: 700, c: o.c || C.ink }));
  Sm.forEach((s, i) => rise(s, x, y - smH + 52 + i * 46, t, a + .18 + i * .08, b, { s: 36, w: 500, f: 'b', c: C.ink, a: .85 }));
}
function levelLine(y, l1, l2, t, a, b, o = {}) {
  const k = vis(t, a, b, .7, .5); if (k <= 0) return;
  line(1770 - 1674 * k, y, 1770, y, { c: C.ink, w: 3, dash: [16, 12], a: .85 }); txt(l1, 1760, y - 20, { al: 'right', s: o.s || 50, w: 700, a: k }); if (l2) txt(l2, 1760, y + 52, { al: 'right', s: 38, w: 600, a: k * .85 });
}
function dim(x, y0, y1, k, l1, l2, c = C.ink) { if (k <= 0) return; const y = lerp(y1, y0, k); line(x, y1, x, y, { c, w: 4 }); line(x - 16, y1, x + 16, y1, { c, w: 4 }); line(x - 16, y, x + 16, y, { c, w: 4 }); if (k > .5) { const a = seg(k, .5, 1), m = (y0 + y1) / 2; txt(l1, x + 34, m + 14, { s: 92, w: 700, a, c }); if (l2) txt(l2, x + 36, m + 64, { s: 36, w: 500, f: 'b', a: a * .85, c }); } }
function progressBar(t, a, b, frac, label, end) {
  const k = vis(t, a, b, .6, .4); if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; const x = 96, y = 962, w = 1600, g = ctx.globalAlpha;
  ctx.globalAlpha = g * .25; rr(ctx, x, y, w, 20, 10, C.ink); ctx.globalAlpha = g; const f = w * frac * io(seg(t, a + .3, a + 1.3)); rr(ctx, x, y, Math.max(f, 4), 20, Math.min(10, f / 2), C.acc);
  txt(label, x, y - 28, { s: 64, w: 700, c: C.acc }); txt(end, x + w, y - 28, { s: 38, w: 600, al: 'right', a: .7 }); ctx.restore();
}
function hudText(a, zone, val, unit, sub) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; txt(zone.toUpperCase(), 98, 106, { s: 34, w: 600, tr: 5, c: C.acc }); const o = { s: 176, w: 700 }, w = tw(val, o); txt(val, 90, 256, o); txt(unit, 90 + w + 16, 256, { s: 84, w: 600, a: .65 }); txt(sub, 98, 314, { s: 32, w: 500, f: 'b', a: .85 }); ctx.restore(); }
function titleAnim(t, t0, t1, rows) {
  if (t < t0 || t > t1 + .9) return;
  rows.forEach(([s, sz, y, col], r) => { const o = { s: sz, w: 700, tr: 4 }; let x = 96; [...s].forEach((ch, i) => { const a = t0 + .25 + r * .22 + i * .035, k = seg(t, a, a + .75), z = seg(t, t1 - .1 + r * .05 + i * .012, t1 + .7 + r * .05), w = tw(ch, o); if (k > 0) { ctx.save(); ctx.translate(x + w / 2, y - 420 * (1 - back(k)) + inn(z) * 900); ctx.rotate((1 - k) * (i % 2 ? .3 : -.3)); txt(ch, 0, 0, { ...o, al: 'center', a: clamp(k * 3) * (1 - z), c: col || C.ink }); ctx.restore(); } x += w; }); });
}
function endcard(t, a, b, o) { // a = Start, b = Einblenden der Videoflächen
  if (t < a) return; const k = io(seg(t, a, a + .8)); ctx.save(); ctx.globalAlpha = k; const g = ctx.createLinearGradient(0, 0, 0, H); o.bg.forEach((c, i) => g.addColorStop(i / (o.bg.length - 1), c)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); if (o.deko) o.deko(t, k);
  C.ink = '#f4efe2'; o.h.forEach((s, i) => rise(s, 96, 170 + i * 104, t, a + .5 + i * .1, 1e9, { s: 104, w: 700 }));
  o.list.forEach(([d, l], i) => { const q = out(seg(t, a + 1.1 + i * .16, a + 1.7 + i * .16)); if (q <= 0) return; const y = 400 + i * 78; txt(d, 330 - (1 - q) * 50, y, { s: 62, w: 700, a: q, c: '#ffe08a', al: 'right' }); txt(l, 362, y - 3, { s: 44, w: 500, f: 'b', a: q }); });
  const u = out(seg(t, b, b + .7)); if (u > 0) { ctx.globalAlpha = k * u; for (const [y, l] of [[330, 'Nächstes Video'], [700, 'Empfohlen']]) { rr(ctx, 1240, y, 576, 324, 14, 'rgba(4,16,30,.55)'); ctx.strokeStyle = 'rgba(244,239,226,.85)'; ctx.lineWidth = 4; ctx.stroke(); txt(l, 1528, y + 176, { s: 44, w: 600, al: 'center', a: .7 }); } ctx.lineWidth = 5; const r = 104 + 5 * Math.sin(t * 3); ell(ctx, 960, 560, r, r); ctx.fillStyle = 'rgba(4,16,30,.55)'; ctx.fill(); ctx.stroke(); txt('Abonnieren', 960, 724, { s: 50, w: 700, al: 'center' }); }
  ctx.globalAlpha = k; if (o.held) o.held(t, a); ctx.restore();
}
function vignette(s) { const v = ctx.createRadialGradient(W / 2, H / 2, 520, W / 2, H / 2, 1180); v.addColorStop(0, 'rgba(0,4,10,0)'); v.addColorStop(1, `rgba(0,4,10,${s})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); }
function flushText() { const q = later || []; later = null; q.forEach(f => f()); }
function finish(t) {
  const n = Math.floor(t * 30), gx = (n * 173) % 512, gy = (n * 311) % 512; ctx.globalCompositeOperation = 'overlay'; if (!location.search.includes('ohnekorn')) for (let x = -gx; x < W; x += 512) for (let y = -gy; y < H; y += 512) ctx.drawImage(grain, x, y); ctx.globalCompositeOperation = 'source-over';
  const fo = 1 - seg(t, 0, .35) + io(seg(t, TL.total - 1.1, TL.total - .1)); if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${clamp(fo)})`; ctx.fillRect(0, 0, W, H); }
}
function start(render) {
  window.ready = Promise.all(['700 40px "BC"', '600 40px "BC"', '500 40px "BC"', '500 40px "BB"', '600 40px "BB"'].map(f => document.fonts.load(f, 'Äß0'))).then(() => true);
  window.frame = (t, q = .93) => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; later = []; render(t); return cv.toDataURL('image/jpeg', q).slice(23); };
}
// Kopf des Piloten in einer Glaskugel mit Radius 64
function pilot(g) {
  const gl = g.createRadialGradient(-14, -22, 8, 0, 0, 74); gl.addColorStop(0, '#d9fbf6'); gl.addColorStop(.5, '#7fd0d8'); gl.addColorStop(1, '#23657f'); ell(g, 0, 0, 64, 64, 0, gl);
  g.save(); ell(g, 0, 0, 60, 60); g.clip(); ell(g, -4, 56, 36, 34, 0, '#1d3a4a'); ell(g, -2, 8, 19, 21, 0, '#e9b48c'); P(g, c => { c.arc(-4, 2, 21, Math.PI, 0); }); g.fillStyle = '#c23f2c'; g.fill(); rr(g, -26, -1, 44, 7, 3, '#a53121'); ell(g, 7, 11, 2.4, 3, 0, '#182630'); g.restore();
  g.strokeStyle = '#ffcf6b'; g.lineWidth = 7; ell(g, 0, 0, 64, 64); g.stroke(); g.strokeStyle = 'rgba(120,52,0,.45)'; g.lineWidth = 2; ell(g, 0, 0, 60, 60); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 48, -2.5, -1.75); g.stroke();
}
function wiese(g, t, y) { // Himmel und Wiese, Boden bei y
  const s = g.createLinearGradient(0, y - 760, 0, y); s.addColorStop(0, '#5fb4dd'); s.addColorStop(1, '#d7f0ea'); g.fillStyle = s; g.fillRect(0, -5, W, Math.max(0, y + 5));
  ell(g, 430, y - 430, 74, 74, 0, '#fff2c4'); glow(g, 430, y - 430, 300, '#fff2c4', .6);
  for (const [x, yy, q, v] of [[250, -330, 1, 6], [900, -520, 1.3, 9], [1560, -400, 1.1, 7]]) { const X = (x + t * v) % 2200 - 100; ell(g, X, y + yy, 120 * q, 20 * q, 0, 'rgba(255,255,255,.85)'); ell(g, X + 34 * q, y + yy - 20 * q, 66 * q, 24 * q, 0, 'rgba(255,255,255,.85)'); }
  P(g, c => { c.moveTo(0, y + 5); for (let x = 0; x <= W; x += 40) c.lineTo(x, y - 90 - noise1(x * .003, 2) * 130); c.lineTo(W, y + 5); }); g.fillStyle = '#7fbf7a'; g.fill();
  P(g, c => { c.moveTo(0, y + 5); for (let x = 0; x <= W; x += 40) c.lineTo(x, y - 20 - noise1(x * .004, 7) * 70); c.lineTo(W, y + 5); }); g.fillStyle = '#4f9d57'; g.fill();
  for (const [x, q] of [[180, 1], [330, .7], [1560, 1.2], [1730, .8]]) { rr(g, x - 7 * q, y - 90 * q, 14 * q, 96 * q, 3, '#6b4a2e'); ell(g, x, y - 128 * q, 56 * q, 62 * q, 0, '#2f7f4a'); ell(g, x - 20 * q, y - 146 * q, 28 * q, 30 * q, 0, '#3f955a'); }
}
