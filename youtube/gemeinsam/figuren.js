// Alle Figuren als Vektorformen. Jede Funktion zeichnet in Kontext g um den Ursprung (0,0).
const put = (g, x, y, s, r, fn, flip) => { g.save(); g.translate(x, y); g.rotate(r || 0); g.scale(flip ? -s : s, s); fn(g); g.restore(); };

// Tauchkugel, Hauptfigur. Bug zeigt nach rechts.
function drawSub(g, t, lamp = 1) {
  // Kufen
  g.strokeStyle = '#8d5414'; g.lineWidth = 7; g.lineCap = 'round';
  P(g, c => { c.moveTo(-52, 58); c.lineTo(-58, 82); c.moveTo(34, 60); c.lineTo(40, 82); }); g.stroke();
  P(g, c => { c.moveTo(-92, 84); c.lineTo(66, 84); c.quadraticCurveTo(84, 84, 88, 72); }); g.stroke();
  // Heckrumpf
  const bg = g.createLinearGradient(0, -60, 0, 66); bg.addColorStop(0, '#ffc452'); bg.addColorStop(.55, C.sub); bg.addColorStop(1, C.subD);
  P(g, c => { c.moveTo(10, -58); c.lineTo(-62, -52); c.quadraticCurveTo(-122, -40, -138, -6); c.quadraticCurveTo(-124, 40, -66, 58); c.lineTo(20, 64); c.closePath(); }); g.fillStyle = bg; g.fill();
  P(g, c => { c.moveTo(-138, -6); c.quadraticCurveTo(-124, 40, -66, 58); c.lineTo(20, 64); c.lineTo(20, 40); c.lineTo(-60, 36); c.quadraticCurveTo(-112, 24, -138, -6); }); g.fillStyle = 'rgba(120,52,0,.35)'; g.fill();
  // Turm
  rr(g, -58, -82, 62, 34, 10, '#ffbf45'); rr(g, -46, -94, 38, 14, 6, C.subD);
  // Flosse und Schraube
  P(g, c => { c.moveTo(-104, -40); c.lineTo(-150, -66); c.lineTo(-146, -18); c.closePath(); }); g.fillStyle = C.subD; g.fill();
  const pr = Math.abs(Math.cos(t * 14)); ell(g, -150, -4, 5, 34 * pr + 6, 0, '#e8dfc9'); ell(g, -146, -4, 9, 9, 0, '#7a4510');
  // Streifen
  g.fillStyle = C.ink; g.globalAlpha *= .92; P(g, c => { c.moveTo(-78, -50); c.lineTo(-60, -52.5); c.lineTo(-60, 58); c.lineTo(-78, 53); c.closePath(); }); g.fill(); g.globalAlpha /= .92;
  // Glaskugel
  const gl = g.createRadialGradient(10, -20, 8, 24, 0, 74); gl.addColorStop(0, '#d9fbf6'); gl.addColorStop(.5, '#7fd0d8'); gl.addColorStop(1, '#23657f');
  ell(g, 24, 2, 64, 64, 0, gl);
  // Pilot
  g.save(); ell(g, 24, 2, 60, 60); g.clip(); ell(g, 20, 58, 36, 34, 0, '#1d3a4a'); ell(g, 22, 10, 19, 21, 0, '#e9b48c'); P(g, c => { c.arc(20, 4, 21, Math.PI, 0); }); g.fillStyle = '#c23f2c'; g.fill(); rr(g, -2, 1, 44, 7, 3, '#a53121'); ell(g, 31, 13, 2.4, 3, 0, '#182630'); g.restore();
  g.strokeStyle = '#ffcf6b'; g.lineWidth = 7; ell(g, 24, 2, 64, 64); g.stroke(); g.strokeStyle = 'rgba(120,52,0,.45)'; g.lineWidth = 2; ell(g, 24, 2, 60, 60); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(24, 2, 48, -2.5, -1.75); g.stroke();
  // Lampe
  rr(g, 60, 50, 34, 20, 7, '#5b3a14'); ell(g, 95, 60, 6, 11, 0, lamp ? '#fff7d6' : '#8b8371');
  if (lamp) glow(g, 97, 60, 70, '#fff0b8', .9 * lamp);
}
function drawBoat(g) {
  P(g, c => { c.moveTo(-210, -36); c.lineTo(214, -52); c.quadraticCurveTo(196, 30, 150, 44); c.lineTo(-168, 44); c.quadraticCurveTo(-200, 20, -210, -36); }); g.fillStyle = '#c93f2b'; g.fill();
  P(g, c => { c.moveTo(-210, -36); c.lineTo(214, -52); c.lineTo(208, -30); c.lineTo(-206, -14); c.closePath(); }); g.fillStyle = C.ink; g.fill();
  rr(g, -120, -120, 150, 82, 8, C.ink); rr(g, -132, -132, 174, 16, 6, '#1f4858'); for (let i = 0; i < 3; i++) rr(g, -104 + i * 44, -102, 32, 28, 5, '#2f7f92');
  g.strokeStyle = '#1f4858'; g.lineWidth = 6; P(g, c => { c.moveTo(-60, -132); c.lineTo(-60, -208); c.moveTo(-84, -180); c.lineTo(-36, -180); }); g.stroke();
  P(g, c => { c.moveTo(-60, -208); c.lineTo(-18, -196); c.lineTo(-60, -184); }); g.fillStyle = C.sub; g.fill();
  g.strokeStyle = C.sub; g.lineWidth = 9; g.lineCap = 'round'; P(g, c => { c.moveTo(92, -46); c.lineTo(120, -150); c.lineTo(206, -136); }); g.stroke();
}
function drawFish(g, t, c1, c2, ph = 0) {
  const w = Math.sin(t * 7 + ph) * 9;
  P(g, c => { c.moveTo(-44, 0); c.lineTo(-80, -26 + w); c.quadraticCurveTo(-68, w * .5, -80, 26 + w); c.closePath(); }); g.fillStyle = c2; g.fill();
  P(g, c => { c.moveTo(-6, -24); c.quadraticCurveTo(-24, -48, -36, -14); c.closePath(); }); g.fill();
  P(g, c => { c.moveTo(62, 2); c.bezierCurveTo(36, -36, -18, -34, -52, 0); c.bezierCurveTo(-18, 34, 36, 34, 62, 2); }); g.fillStyle = c1; g.fill();
  P(g, c => { c.moveTo(56, 8); c.bezierCurveTo(30, 34, -18, 32, -52, 0); c.bezierCurveTo(-10, 16, 30, 14, 56, 8); }); g.fillStyle = 'rgba(255,255,255,.16)'; g.fill();
  P(g, c => { c.moveTo(12, 6); c.quadraticCurveTo(-10, 26, -14, 10 + w * .4); c.closePath(); }); g.fillStyle = c2; g.fill();
  ell(g, 38, -6, 7, 7, 0, '#fff'); ell(g, 40, -6, 3.6, 3.6, 0, '#0a1420');
}
function drawDiver(g, t, up = 0) {
  const k = Math.sin(t * 4) * 10; g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = '#10222e'; g.lineWidth = 20; P(g, c => { c.moveTo(-34, 6); c.lineTo(-84, 14 + k); c.lineTo(-124, 10 + k * 1.6); c.moveTo(-34, 0); c.lineTo(-86, -6 - k); c.lineTo(-126, -4 - k * 1.6); }); g.stroke();
  g.fillStyle = C.coral; P(g, c => { c.moveTo(-120, 4 + k * 1.6); c.lineTo(-184, -8 + k * 2.4); c.lineTo(-180, 26 + k * 2.4); c.closePath(); }); g.fill(); P(g, c => { c.moveTo(-122, -10 - k * 1.6); c.lineTo(-186, -24 - k * 2.4); c.lineTo(-182, 10 - k * 2.4); c.closePath(); }); g.fill();
  g.strokeStyle = '#17303f'; g.lineWidth = 34; P(g, c => { c.moveTo(-30, 2); c.lineTo(36, -2); }); g.stroke();
  rr(g, -34, -42, 74, 24, 11, C.sub); rr(g, 38, -36, 10, 12, 3, '#7a4510');
  g.strokeStyle = '#17303f'; g.lineWidth = 15; P(g, c => { c.moveTo(34, 8); c.lineTo(66, 32); c.lineTo(104, 26); }); g.stroke();
  ell(g, 66, -6, 20, 21, 0, '#17303f'); rr(g, 68, -17, 20, 18, 6, '#8fe3ea'); ell(g, 86, 8, 7, 6, 0, '#30424c');
}
function drawJelly(g, t, c = C.glow, ph = 0) {
  const p = Math.sin(t * 2.2 + ph), w = 62 + p * 8, h = 58 - p * 8; const [r, q, b] = hex(c);
  glow(g, 0, 0, 170, c, .28);
  g.strokeStyle = `rgba(${r},${q},${b},.55)`; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = -4; i <= 4; i++) { g.beginPath(); for (let k = 0; k <= 12; k++) { const y = 4 + k * (13 + (i % 2 ? 4 : 0)), x = i * 12 * (1 - k * .015) + Math.sin(t * 2 + k * .55 + i + ph) * k * 1.7; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  P(g, c => { c.moveTo(-w, 8); c.bezierCurveTo(-w, -h * 1.35, w, -h * 1.35, w, 8); for (let i = 0; i < 6; i++) { const x = w - (i + .5) * w / 3; c.quadraticCurveTo(x, 20, w - (i + 1) * w / 3, 8); } }); const gr = g.createLinearGradient(0, -70, 0, 16); gr.addColorStop(0, `rgba(${r},${q},${b},.75)`); gr.addColorStop(1, `rgba(${r},${q},${b},.22)`); g.fillStyle = gr; g.fill(); g.strokeStyle = c; g.lineWidth = 3; g.stroke();
  for (let i = -2; i <= 2; i++) ell(g, i * 17, -18 + Math.abs(i) * 5, 5, 8, 0, `rgba(255,255,255,.65)`);
}
function drawAngler(g, t, body = '#13232f') {
  const l = .75 + .25 * Math.sin(t * 5);
  const w = Math.sin(t * 3) * 8;
  P(g, c => { c.moveTo(-92, 4); c.lineTo(-146, -34 + w); c.lineTo(-136, 6 + w); c.lineTo(-150, 40 + w); c.closePath(); }); g.fillStyle = '#0d1a24'; g.fill();
  P(g, c => { c.moveTo(96, 34); c.bezierCurveTo(108, -30, 40, -92, -30, -76); c.bezierCurveTo(-86, -62, -104, -20, -100, 6); c.bezierCurveTo(-92, 58, -20, 96, 48, 84); c.quadraticCurveTo(92, 76, 104, 52); c.quadraticCurveTo(70, 50, 48, 28); c.quadraticCurveTo(74, 36, 96, 34); }); g.fillStyle = body; g.fill(); g.strokeStyle = 'rgba(111,242,210,.5)'; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = '#e9f7ef'; for (let i = 0; i < 5; i++) { const x = 54 + i * 9, y = 33 + i * .8; P(g, c => { c.moveTo(x, y); c.lineTo(x + 3, y + 16 + (i % 2) * 7); c.lineTo(x + 7, y + 1); }); g.fill(); P(g, c => { c.moveTo(x + 4, 56 + i * 1); c.lineTo(x + 8, 40 - (i % 2) * 5); c.lineTo(x + 12, 55); }); g.fill(); }
  ell(g, 40, -16, 10, 10, 0, '#dff6ee'); ell(g, 43, -16, 5, 5, 0, '#06121a');
  P(g, c => { c.moveTo(-20, 20); c.quadraticCurveTo(-56, 34 + w, -48, 58); c.quadraticCurveTo(-20, 52, -4, 34); }); g.fillStyle = '#0d1a24'; g.fill();
  g.strokeStyle = 'rgba(111,242,210,.7)'; g.lineWidth = 4; P(g, c => { c.moveTo(4, -80); c.bezierCurveTo(10, -150, 90, -160, 124, -84); }); g.stroke();
  glow(g, 126, -76, 120 * l, C.glow, .95); ell(g, 126, -76, 11, 13, 0, '#f2fffb');
}
function drawHatchet(g, t, lit = 1) {
  const w = Math.sin(t * 6) * 5;
  P(g, c => { c.moveTo(-34, -6); c.lineTo(-84, -30 + w); c.lineTo(-74, 0 + w); c.lineTo(-84, 24 + w); c.closePath(); }); g.fillStyle = '#4c6f8a'; g.fill();
  P(g, c => { c.moveTo(74, -10); c.bezierCurveTo(50, -54, -10, -50, -44, -12); c.quadraticCurveTo(-34, 16, -8, 58); c.bezierCurveTo(34, 78, 66, 34, 74, -10); }); const gr = g.createLinearGradient(0, -50, 0, 70); gr.addColorStop(0, '#22384a'); gr.addColorStop(.5, '#7ba0b8'); gr.addColorStop(1, '#c3dbe6'); g.fillStyle = gr; g.fill();
  ell(g, 48, -18, 14, 15, 0, '#e8f7ff'); ell(g, 50, -22, 7, 7, 0, '#081520');
  for (let i = 0; i < 7; i++) { const x = -10 + i * 10, y = 56 - Math.pow((i - 2) / 4, 2) * 22; if (lit) glow(g, x, y + 6, 34 * lit, C.ice, .9); ell(g, x, y + 4, 4, 6, 0, '#f0faff'); }
}
function drawSquid(g, t, c = C.coral) {
  g.strokeStyle = c; g.lineWidth = 7; g.lineCap = 'round';
  for (let i = -3; i <= 3; i++) { P(g, p => { p.moveTo(30, i * 6); p.bezierCurveTo(80, i * 14 + Math.sin(t * 3 + i) * 10, 110, i * 10, 146 - Math.abs(i) * 8, i * 17 + Math.sin(t * 3 + i) * 16); }); g.stroke(); }
  P(g, p => { p.moveTo(-126, 0); p.quadraticCurveTo(-90, -62, -52, -26); p.lineTo(34, -26); p.quadraticCurveTo(52, 0, 34, 26); p.lineTo(-52, 26); p.quadraticCurveTo(-90, 62, -126, 0); }); g.fillStyle = c; g.fill();
  ell(g, 24, -8, 11, 11, 0, '#fff'); ell(g, 26, -8, 6, 6, 0, '#140a10');
}
function drawWhale(g, t) { // Cuvier-Schnabelwal: kurzer Schnabel, kleine Finne weit hinten, heller Kopf
  const w = Math.sin(t * 1.8) * 16;
  P(g, c => { c.moveTo(-250, 2 + w * .5); c.quadraticCurveTo(-306, -30 + w, -352, -44 + w * 1.4); c.quadraticCurveTo(-332, 0 + w, -346, 34 + w * 1.4); c.quadraticCurveTo(-300, 22 + w, -250, 16 + w * .5); }); g.fillStyle = '#4b5f6b'; g.fill();
  P(g, c => { c.moveTo(-72, -78); c.quadraticCurveTo(-108, -112, -132, -112); c.quadraticCurveTo(-124, -86, -128, -62); c.closePath(); }); g.fill();
  const gr = g.createLinearGradient(-260, 0, 260, 0); gr.addColorStop(0, '#566c79'); gr.addColorStop(.6, '#7b8e97'); gr.addColorStop(.86, '#d8d6c8'); gr.addColorStop(1, '#efe9d8');
  P(g, c => { c.moveTo(288, 14); c.bezierCurveTo(262, 0, 250, -30, 214, -50); c.bezierCurveTo(120, -96, -40, -98, -140, -54); c.quadraticCurveTo(-210, -24, -262, 2 + w * .5); c.lineTo(-262, 16 + w * .5); c.quadraticCurveTo(-150, 56, -40, 72); c.bezierCurveTo(90, 86, 210, 60, 290, 26); c.closePath(); }); g.fillStyle = gr; g.fill();
  P(g, c => { c.moveTo(290, 26); c.bezierCurveTo(210, 60, 90, 86, -40, 72); c.quadraticCurveTo(-150, 56, -262, 16 + w * .5); c.quadraticCurveTo(-80, 40, 40, 40); c.quadraticCurveTo(180, 40, 290, 26); }); g.fillStyle = 'rgba(10,22,32,.28)'; g.fill();
  g.strokeStyle = 'rgba(20,34,44,.7)'; g.lineWidth = 3.5; g.lineCap = 'round'; P(g, c => { c.moveTo(287, 20); c.quadraticCurveTo(250, 26, 222, 12); }); g.stroke();
  ell(g, 192, -6, 6, 6, 0, '#0c1720'); g.strokeStyle = 'rgba(255,255,255,.34)'; g.lineWidth = 2.5; for (const [x, y, l, a] of [[-20, -40, 54, .3], [40, -18, 44, -.2], [-90, -12, 48, .15], [80, -50, 36, .4], [10, 12, 60, -.1]]) { P(g, c => { c.moveTo(x, y); c.lineTo(x + l, y + l * a); }); g.stroke(); }
  P(g, c => { c.moveTo(118, 56); c.quadraticCurveTo(96, 104, 48, 112); c.quadraticCurveTo(62, 80, 78, 62); }); g.fillStyle = '#4b5f6b'; g.fill();
}
function drawTitanic(g) { // Bugsektion, aufrecht im Schlamm
  const hull = '#4a3128', rust = '#8a5138';
  P(g, c => { c.moveTo(470, -238); c.lineTo(452, 60); c.lineTo(-360, 60); c.lineTo(-330, -40); c.lineTo(-368, -96); c.lineTo(-326, -170); c.lineTo(-344, -196); c.lineTo(120, -176); c.lineTo(180, -214); c.closePath(); }); const gr = g.createLinearGradient(0, -240, 0, 60); gr.addColorStop(0, rust); gr.addColorStop(1, hull); g.fillStyle = gr; g.fill();
  g.strokeStyle = 'rgba(255,214,170,.35)'; g.lineWidth = 3; P(g, c => { c.moveTo(-338, -150); c.lineTo(150, -132); c.lineTo(466, -176); }); g.stroke();
  g.fillStyle = '#1b1210'; for (let r = 0; r < 2; r++) for (let i = 0; i < 24; i++) ell(g, -300 + i * 31, -112 + r * 44 - (i > 15 ? (i - 15) * 4 : 0), 6, 6, 0, '#1b1210');
  // Aufbauten
  rr(g, -318, -262, 390, 82, 4, '#7b5a48'); rr(g, -290, -318, 300, 60, 4, '#8e6a55'); rr(g, -60, -356, 60, 40, 3, '#7b5a48');
  for (let i = 0; i < 13; i++) rr(g, -300 + i * 28, -240, 16, 30, 2, '#231713'); for (let i = 0; i < 10; i++) rr(g, -274 + i * 28, -300, 16, 24, 2, '#231713');
  ell(g, -170, -320, 44, 12, 0, '#1b1210'); // Loch des fehlenden Schornsteins
  // Reling und Mast
  g.strokeStyle = '#a5735a'; g.lineWidth = 4; P(g, c => { c.moveTo(180, -214); c.lineTo(182, -246); c.lineTo(472, -272); c.lineTo(470, -238); for (let i = 1; i < 9; i++) { c.moveTo(182 + i * 32, -246 - i * 2.9); c.lineTo(182 + i * 32, -214 - i * 2.7); } }); g.stroke();
  g.lineWidth = 11; P(g, c => { c.moveTo(214, -216); c.lineTo(-30, -372); }); g.stroke();
  P(g, c => { c.moveTo(396, -190); c.lineTo(420, -192); c.lineTo(416, -130); c.lineTo(400, -128); }); g.fillStyle = '#1b1210'; g.fill();
  // Rostzapfen
  g.strokeStyle = '#c4754a'; const R = rng(5); for (let i = 0; i < 44; i++) { const x = -320 + R() * 770, y = -166 + (x > 180 ? -(x - 180) * .14 : 0); g.lineWidth = 2 + R() * 5; g.globalAlpha = .35 + R() * .4; P(g, c => { c.moveTo(x, y); c.lineTo(x + R() * 4 - 2, y + 20 + R() * 90); }); g.stroke(); } g.globalAlpha = 1;
}
function drawDumbo(g, t) {
  const f = Math.sin(t * 3); const c1 = '#f0a58e', c2 = '#c96f63';
  P(g, c => { c.moveTo(-52, -40); c.quadraticCurveTo(-124, -66 - f * 34, -112, -10 - f * 20); c.quadraticCurveTo(-90, 0, -56, -8); }); g.fillStyle = c2; g.fill();
  P(g, c => { c.moveTo(52, -40); c.quadraticCurveTo(124, -66 - f * 34, 112, -10 - f * 20); c.quadraticCurveTo(90, 0, 56, -8); }); g.fill();
  P(g, c => { c.moveTo(-66, 30); c.bezierCurveTo(-86, -110, 86, -110, 66, 30); c.quadraticCurveTo(110, 66 + f * 10, 122, 104 + f * 8); for (let i = 0; i < 5; i++) { const x = 122 - (i + 1) * 48.8; c.quadraticCurveTo(x + 24, 62, x, 104 + f * 8 * (i % 2 ? 1 : -1)); } c.quadraticCurveTo(-108, 60, -66, 30); }); const gr = g.createLinearGradient(0, -80, 0, 110); gr.addColorStop(0, '#ffc3ac'); gr.addColorStop(1, c1); g.fillStyle = gr; g.fill();
  for (const s of [-1, 1]) { ell(g, s * 34, 0, 13, 14, 0, '#2a1720'); ell(g, s * 34 + 4, -5, 4, 4, 0, '#fff'); }
}
function drawSnailfish(g, t) {
  const n = 16, sp = []; for (let i = 0; i <= n; i++) { const k = i / n; sp.push([150 - k * 400, Math.sin(t * 3.4 - k * 5) * 26 * k * k, 54 * (1 + .2 * Math.sin(Math.PI * Math.min(1, k * 2.6))) * (1 - k) ** .95 + 3]); }
  const top = sp.map(([x, y, r]) => [x, y - r]), bot = sp.map(([x, y, r]) => [x, y + r * .92]).reverse();
  // Flossensaum
  P(g, c => { sp.forEach(([x, y, r], i) => { const e = i < 4 ? 0 : 20 * Math.sin(Math.PI * (i - 3) / (n - 2)); i ? c.lineTo(x, y - r - e) : c.moveTo(x, y - r); }); [...sp].reverse().forEach(([x, y, r], j) => { const i = n - j, e = i < 4 ? 0 : 20 * Math.sin(Math.PI * (i - 3) / (n - 2)); c.lineTo(x, y + r * .92 + e); }); }); g.fillStyle = 'rgba(255,214,222,.35)'; g.fill();
  P(g, c => { c.moveTo(178, 4); c.quadraticCurveTo(180, -44, 142, -56); top.slice(1).forEach(p => c.lineTo(...p)); bot.slice(0, -1).forEach(p => c.lineTo(...p)); c.quadraticCurveTo(176, 50, 178, 4); });
  const gr = g.createLinearGradient(180, 0, -240, 0); gr.addColorStop(0, '#fff1ee'); gr.addColorStop(.4, '#f8cfd2'); gr.addColorStop(1, 'rgba(236,170,186,.7)'); g.fillStyle = gr; g.fill();
  ell(g, 70, 24, 42, 22, .1, 'rgba(226,96,110,.35)'); ell(g, 146, -14, 5.5, 5.5, 0, '#1a0f18');
  g.strokeStyle = 'rgba(150,70,86,.6)'; g.lineWidth = 3; g.lineCap = 'round'; P(g, c => { c.moveTo(174, 16); c.quadraticCurveTo(160, 26, 146, 20); }); g.stroke();
  const f = Math.sin(t * 4) * 10; P(g, c => { c.moveTo(104, 20); c.quadraticCurveTo(66, 70 + f, 28, 66 + f); c.quadraticCurveTo(48, 40, 66, 14); }); g.fillStyle = 'rgba(255,226,230,.75)'; g.fill();
}
function drawTrieste(g) {
  rr(g, -330, -120, 640, 118, 56, '#e8e2d2'); g.save(); rr(g, -330, -120, 640, 118, 56); g.clip(); g.fillStyle = '#c93f2b'; for (const x of [-250, 170]) g.fillRect(x, -130, 46, 140); g.fillStyle = 'rgba(20,34,44,.28)'; g.fillRect(-340, -40, 680, 50); g.restore();
  rr(g, -60, -172, 74, 56, 5, '#d5cdb9'); g.strokeStyle = '#d5cdb9'; g.lineWidth = 5; P(g, c => { c.moveTo(-150, -118); c.lineTo(-150, -144); c.lineTo(120, -144); c.lineTo(120, -118); }); g.stroke();
  for (const x of [-190, 130]) rr(g, x, -6, 46, 44, 5, '#8d8877');
  const gr = g.createRadialGradient(-32, 26, 4, -20, 44, 62); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#8c97a0'); ell(g, -20, 44, 56, 56, 0, gr); ell(g, 22, 50, 12, 14, 0, '#ffd67a'); g.strokeStyle = '#5d676f'; g.lineWidth = 5; ell(g, 22, 50, 14, 16); g.stroke();
  txt('TRIESTE', -112, -52, { g, s: 50, w: 700, c: '#1f3340', tr: 8, al: 'left' });
}
function drawBag(g, t) {
  const f = Math.sin(t * 1.3) * 7, h = Math.cos(t * 1.1) * 6;
  const gr = g.createLinearGradient(-90, -120, 90, 110); gr.addColorStop(0, 'rgba(255,255,255,.96)'); gr.addColorStop(.5, 'rgba(222,236,240,.86)'); gr.addColorStop(1, 'rgba(170,196,208,.82)');
  P(g, c => { c.moveTo(-84, -52 + h); c.bezierCurveTo(-110, 10, -96 + f, 70, -104 + f, 106); c.quadraticCurveTo(-50, 126 + h, 0, 108); c.quadraticCurveTo(58, 92 - h, 104 - f, 112); c.bezierCurveTo(90, 60, 112 + f, 0, 82, -56 - h); c.quadraticCurveTo(60, -62, 56, -58); c.bezierCurveTo(60, -120 + f, 34, -146 + f, 22, -140 + f); c.bezierCurveTo(12, -130, 26, -92, 22, -54); c.quadraticCurveTo(0, -44, -24, -52); c.bezierCurveTo(-22, -96, -14 + f, -138, -30 + f, -142); c.bezierCurveTo(-48, -142, -62, -100, -58, -54); c.quadraticCurveTo(-72, -58, -84, -52 + h); }); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2.5; g.stroke();
  g.strokeStyle = 'rgba(70,104,120,.45)'; g.lineWidth = 3; g.lineCap = 'round'; for (const [a, b, c1, d, e, q] of [[-62, -30, -70, 30, -58, 88], [-20, -36, -4, 20, -18, 92], [28, -36, 44, 10, 30, 84], [62, -34, 72, 26, 62, 86], [-40, 0, -20, 24, -30, 50]]) { P(g, c => { c.moveTo(a, b); c.quadraticCurveTo(c1 + f, d, e, q); }); g.stroke(); }
  g.save(); g.rotate(-.06); g.fillStyle = 'rgba(255,93,67,.85)'; rr(g, -46, 2, 92, 34, 6, 'rgba(255,93,67,.9)'); txt('DANKE', 0, 28, { g, s: 28, w: 700, al: 'center', tr: 3, c: '#fff' }); g.restore();
}
function drawBurj(g, h) { // Höhe h Pixel, Fuß bei y=0, gestufte Silhouette
  const st = [[0, .075], [.13, .07], [.13, .062], [.26, .058], [.26, .05], [.38, .046], [.38, .039], [.5, .035], [.5, .028], [.62, .024], [.62, .017], [.71, .014], [.71, .008], [.86, .005], [.86, .0025], [1, .0008]];
  for (const s of [-1, 1]) { P(g, c => { c.moveTo(0, 0); st.forEach(([y, x], i) => { const j = s > 0 && y > 0 && y < .8 ? .045 : 0; c.lineTo(s * x * h, -(y + j) * h); }); c.lineTo(0, -h); c.closePath(); }); g.fillStyle = s < 0 ? '#ffd48a' : '#e08a3c'; g.fill(); }
  g.save(); P(g, c => { c.moveTo(0, 0); st.forEach(([y, x]) => c.lineTo(-x * h, -y * h)); [...st].reverse().forEach(([y, x]) => c.lineTo(x * h, -(y + (y > 0 && y < .8 ? .045 : 0)) * h)); c.closePath(); }); g.clip(); g.fillStyle = 'rgba(60,24,10,.22)'; for (let i = 1; i < 44; i++) g.fillRect(-.08 * h, -i * h * .0162, .16 * h, 2); g.restore();
}
function drawEverest(g, h, w) { // Höhe h, halbe Breite w, Fuß y=0
  const L = [[-1, 0], [-.84, .16], [-.7, .22], [-.56, .42], [-.44, .5], [-.3, .72], [-.2, .74], [-.08, .93], [0, 1]], Rr = [[0, 1], [.07, .9], [.16, .84], [.24, .66], [.38, .6], [.5, .4], [.66, .3], [.8, .13], [1, 0]];
  P(g, c => { c.moveTo(-w, 0); [...L, ...Rr].forEach(([x, y]) => c.lineTo(x * w, -y * h)); c.closePath(); }); g.fillStyle = '#8f9fae'; g.fill();
  P(g, c => { c.moveTo(0, -h); Rr.forEach(([x, y]) => c.lineTo(x * w, -y * h)); c.lineTo(.1 * w, 0); c.lineTo(-.06 * w, -.3 * h); c.lineTo(.08 * w, -.55 * h); c.lineTo(-.02 * w, -.8 * h); c.closePath(); }); g.fillStyle = '#5c6c7d'; g.fill();
  P(g, c => { c.moveTo(0, -h); c.lineTo(.07 * w, -.9 * h); c.lineTo(.16 * w, -.84 * h); c.lineTo(.21 * w, -.73 * h); c.lineTo(.13 * w, -.76 * h); c.lineTo(.08 * w, -.66 * h); c.lineTo(.01 * w, -.75 * h); c.lineTo(-.07 * w, -.63 * h); c.lineTo(-.13 * w, -.7 * h); c.lineTo(-.24 * w, -.6 * h); c.lineTo(-.3 * w, -.72 * h); c.lineTo(-.2 * w, -.74 * h); c.lineTo(-.08 * w, -.93 * h); c.closePath(); }); g.fillStyle = '#f7f6f0'; g.fill();
}
