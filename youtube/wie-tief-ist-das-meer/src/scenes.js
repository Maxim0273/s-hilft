// Bildaufbau: render(t) zeichnet genau ein Bild, vollständig aus t berechnet
const grain = mk(512, 512); { const g = grain.getContext('2d'), R = rng(9), d = g.createImageData(512, 512); for (let i = 0; i < d.data.length; i += 4) { const v = R() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 13; } g.putImageData(d, 0, 0); }
const PR = rng(42), PART = Array.from({ length: 230 }, () => ({ x: PR() * W, y: PR() * H, z: .35 + PR() * 1.05, r: PR(), p: PR() * TAU }));
const GR = rng(77), GLIM = Array.from({ length: 150 }, () => ({ x: GR() * W, y: GR() * H, r: 1.5 + GR() * 4.5, p: GR() * TAU, s: .6 + GR() * 1.6, c: GR() < .65 ? C.glow : C.ice, o: GR() }));
const SH = rng(11), SHOAL = Array.from({ length: 46 }, () => ({ x: SH() * 2300, d: 2 + SH() * 44, s: .28 + SH() * .5, v: 30 + SH() * 50, p: SH() * TAU, c: Math.floor(SH() * 4) }));
const FC = [['#ffd257', '#e99a25'], ['#f3efe2', '#b9d4d8'], ['#ff8a5c', '#d9553a'], ['#58d0c9', '#2b93a4']];
const T = {}; // wichtige Zeitpunkte
T.title0 = S(1).end + .25; T.title1 = S(2).start - .35;
T.dark0 = at(5, 'Licht'); T.dark1 = S(5).end + 1.1;
T.sc4a = at(4, 'Meter') + .5; T.sc4b = S(4).end + .5;
T.sc11a = S(11).start - .7; T.sc11b = S(11).end + .7;
T.grid0 = S(14).start - .5; T.end0 = at(14, 'Welche') - .7;

const ZONES = [[200, 'Sonnenlichtzone'], [1000, 'Dämmerungszone'], [4000, 'Mitternachtszone'], [6000, 'Abyssal'], [1e9, 'Hadal']];
let D = 0, cam = 0, sx = 820, sy0 = 540, amb = 1, lamp = 0;
const sy = d => 540 + wy(d) - cam;

// Zeichnet Objekte schwach im Umgebungslicht und voll im Lichtkegel der Tauchkugel
function lit(fn, o = {}) {
  lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, W, H); lx.save(); fn(lx); lx.restore();
  const a = o.amb ?? amb, al = o.a ?? 1;
  ctx.save(); ctx.globalAlpha = a * al; ctx.drawImage(layer, 0, 0);
  if (a < 1 && lamp > 0) {
    lx.globalCompositeOperation = 'destination-in'; lx.save(); lx.translate(sx + 560, sy0 + (o.dy ?? 40)); lx.scale(o.rx || 700, o.ry || 470);
    const q = lx.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(.55, 'rgba(0,0,0,.92)'); q.addColorStop(1, 'rgba(0,0,0,0)'); lx.fillStyle = q; lx.fillRect(-5, -5, 10, 10); lx.restore();
    ctx.globalAlpha = lamp * al; ctx.drawImage(layer, 0, 0);
  }
  ctx.restore();
}
function water(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, waterTop(D)); g.addColorStop(1, waterBot(D)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const ra = clamp(1 - D / 260) * .5; if (ra > .01) { // Sonnenstrahlen
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const y0 = Math.max(-40, sy(0));
    for (let i = 0; i < 9; i++) { const x = 180 + i * 215 + Math.sin(t * .23 + i * 1.7) * 60, w = 50 + noise1(t * .3 + i * 5, 3) * 110; const q = ctx.createLinearGradient(0, y0, 0, y0 + 980); q.addColorStop(0, `rgba(210,255,240,${ra * (.25 + .3 * noise1(t * .4 + i * 9, 1))})`); q.addColorStop(1, 'rgba(210,255,240,0)'); ctx.fillStyle = q; P(ctx, c => { c.moveTo(x, y0); c.lineTo(x + w, y0); c.lineTo(x + w * 2.3 - 190, y0 + 980); c.lineTo(x - 260, y0 + 980); }); ctx.fill(); }
    ctx.restore();
  }
}
function wave(x, t, s = 1) { return Math.sin(x * .006 + t * 1.1) * 11 * s + Math.sin(x * .013 - t * 1.5) * 6 * s; }
function wavePath(t, y, s = 1, off = 0) { ctx.beginPath(); for (let x = 0; x <= W; x += 24) x ? ctx.lineTo(x, y + wave(x + off, t, s)) : ctx.moveTo(x, y + wave(x + off, t, s)); }
function surface(t) {
  const y = sy(0); if (y < -60) return;
  ctx.save(); P(ctx, c => { c.moveTo(0, -5); for (let x = 0; x <= W; x += 24) c.lineTo(x, y + wave(x, t)); c.lineTo(W, -5); }); ctx.clip();
  const g = ctx.createLinearGradient(0, y - 640, 0, y); g.addColorStop(0, '#f3a55e'); g.addColorStop(.45, '#fbc987'); g.addColorStop(1, '#fde9c4'); ctx.fillStyle = g; ctx.fillRect(0, -10, W, y + 60);
  ell(ctx, 520, y - 210, 92, 92, 0, '#fff4d8'); glow(ctx, 520, y - 210, 420, '#fff1c9', .7);
  for (const [x, yy, s, v] of [[250, -330, 1, 5], [900, -420, 1.4, 8], [1560, -300, 1.1, 6], [1250, -470, .7, 4]]) { const X = (x + t * v) % 2200 - 100; ctx.globalAlpha = .75; ell(ctx, X, y + yy, 120 * s, 17 * s, 0, '#fff6e2'); ell(ctx, X + 40 * s, y + yy - 17 * s, 66 * s, 18 * s, 0, '#fff6e2'); }
  ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 5; wavePath(t, y); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 3; wavePath(t, y + 26, .8, 300); ctx.stroke(); ctx.restore();
}
function particles(t, front) {
  if (D < 5) return;
  const flock = seg(t, at(8, 'schneit') - .3, at(8, 'schneit') + 1.2) * (1 - seg(t, S(9).start, S(9).start + 2));
  const sp = (wy(depth(t + .02)) - wy(depth(t - .02))) / .04; // Pixel pro Sekunde
  const snow = clamp((D - 900) / 3500), drift = D < 900 ? -26 : 22, H2 = H + 160;
  ctx.save(); ctx.lineCap = 'round';
  for (const p of PART) {
    if ((p.z > 1.05) !== front || p.r > .35 + snow * .65) continue;
    let y = (p.y + t * drift * p.z - cam * p.z * .85) % H2; if (y < 0) y += H2; y -= 80;
    const x = p.x + Math.sin(t * .5 + p.p) * 24 * p.z, r = (.9 + p.r * 2.2) * p.z * (1 + flock * 1.1), len = clamp(Math.abs(sp) * .022 * p.z, 0, 150);
    const d2 = Math.hypot((x - sx - 520) / 640, (y - sy0 - 40) / 430), L = D > 260 ? .16 + lamp * .75 * clamp(1.1 - d2) + flock * .3 : .4;
    ctx.globalAlpha = clamp(L * (len > 6 ? .75 : 1)); ctx.strokeStyle = D < 900 ? '#e6fffb' : '#eef3ee'; ctx.lineWidth = r * 1.7; ctx.beginPath(); ctx.moveTo(x, y - len / 2); ctx.lineTo(x + .1, y + len / 2); ctx.stroke();
  }
  ctx.restore();
}
function beam() {
  const k = lamp * clamp((D - 60) / 300); if (k <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(sx + 90, sy0 + 56);
  const q = ctx.createRadialGradient(0, 0, 10, 0, 0, 1080); q.addColorStop(0, `rgba(255,240,190,${.5 * k})`); q.addColorStop(.3, `rgba(200,226,214,${.2 * k})`); q.addColorStop(1, 'rgba(120,170,190,0)'); ctx.fillStyle = q;
  for (const a of [.46, .36, .25]) { ctx.globalAlpha = .55; P(ctx, c => { c.moveTo(0, -5); c.lineTo(1100 * Math.cos(a), -1100 * Math.sin(a)); c.arc(0, 0, 1100, -a, a * .9); c.lineTo(0, 5); }); ctx.fill(); }
  ctx.restore();
}
// ---- Grabenwände und Grund ----
const wl = y => 300 + noise1(y * .004, 1) * 150 + noise1(y * .017, 2) * 46 + clamp((y - wy(8336)) / 5000) * 60;
const wr = y => 1690 - noise1(y * .0045, 5) * 120 - noise1(y * .019, 6) * 40 - clamp((y - wy(8336)) / 5000) * 40;
function terrain(t) {
  const yl = sy(3800) + 320; // Sims mit der Titanic
  if (yl < H + 500 && yl > -1300) lit(g => {
    const q = g.createLinearGradient(0, yl, 0, yl + 700); q.addColorStop(0, '#7c7462'); q.addColorStop(.12, '#4b4a48'); q.addColorStop(1, '#1b222c'); g.fillStyle = q;
    P(g, c => { c.moveTo(W + 10, yl - 6); for (let x = W; x >= 1010; x -= 30) c.lineTo(x, yl + noise1(x * .02, 4) * 14); for (let k = 0; k <= 24; k++) c.lineTo(990 + k * k * 1.7 + noise1(k * .9, 8) * 56, yl + 20 + k * 52); c.lineTo(W + 10, yl + 1300); }); g.fill();
    put(g, 1375, yl - 42, .84, .012, drawTitanic);
    g.fillStyle = '#7c7462'; P(g, c => { c.moveTo(1040, yl + 14); for (let x = 1040; x <= 1800; x += 20) c.lineTo(x, yl - 10 - noise1(x * .03, 3) * 22); c.lineTo(1800, yl + 16); }); g.fill();
  }, { ry: 520, dy: 60 });
  const yp = wy(6000) + 170, top = cam - 540, y0 = yp - cam + 540; // Tiefseeebene, Graben
  if (y0 < H + 20) lit(g => {
    for (const side of [0, 1]) {
      const f = side ? wr : wl, q = g.createLinearGradient(side ? W : 0, 0, side ? 1450 : 520, 0); q.addColorStop(0, '#141c28'); q.addColorStop(.7, '#38424e'); q.addColorStop(1, '#77796f'); g.fillStyle = q;
      const a = Math.max(yp, top - 40), first = Math.ceil(a / 26) * 26, last = top + H + 40;
      P(g, c => {
        c.moveTo(side ? W + 5 : -5, H + 5);
        if (a === yp) for (let i = 0; i <= 16; i++) { const x = lerp(side ? W : 0, f(yp), i / 16); c.lineTo(x, y0 + noise1(x * .012, 9) * 26 - 10); } else c.lineTo(side ? W + 5 : -5, -45);
        for (let y = first; y < last; y += 26) c.lineTo(f(y), y - cam + 540);
        c.lineTo(f(last), H + 5);
      }); g.fill();
      g.strokeStyle = 'rgba(214,206,184,.32)'; g.lineWidth = 4; g.beginPath(); for (let y = first; y < last; y += 26) y === first ? g.moveTo(f(y), y - cam + 540) : g.lineTo(f(y), y - cam + 540); g.stroke();
      g.strokeStyle = 'rgba(8,12,18,.4)'; g.lineWidth = 6; for (let j = 0; j < 9; j++) { const by = Math.floor(top / 150) * 150 + j * 150; if (by < yp + 60) continue; const X = f(by), Y = by - cam + 540; P(g, c => { c.moveTo(X, Y); c.lineTo(X + (side ? 1 : -1) * (70 + noise1(by, 3) * 160), Y + 34 + noise1(by, 7) * 50); }); g.stroke(); }
    }
  }, { amb: Math.max(amb, .3), rx: 900, ry: 640 });
  const yb = sy(10935) + 330; // Grund des Challengertiefs
  if (yb < H + 60) lit(g => {
    const q = g.createLinearGradient(0, yb - 20, 0, H); q.addColorStop(0, '#b3a688'); q.addColorStop(.3, '#6d675b'); q.addColorStop(1, '#23272d'); g.fillStyle = q;
    P(g, c => { c.moveTo(0, H + 5); c.lineTo(0, yb - 150); for (let x = 0; x <= W; x += 24) c.lineTo(x, yb + noise1(x * .009, 12) * 16 - 230 * Math.pow(Math.abs(x - 1000) / 960, 5)); c.lineTo(W, H + 5); }); g.fill();
    const R = rng(31); for (let i = 0; i < 50; i++) ell(g, R() * W, yb + 30 + R() * 170, 4 + R() * 16, 2 + R() * 5, 0, `rgba(30,30,32,${.2 + R() * .3})`);
  }, { amb: .26, rx: 1000, ry: 560, dy: 120 });
}
// ---- Beschriftung ----
function cap(t, a, b, big, small, o = {}) { // Block links unten
  const sB = o.s || 88, y = o.y || 930, x = o.x || 96; const L = [].concat(big), Sm = small ? [].concat(small) : [];
  const smH = Sm.length * 46, y0 = y - smH - (L.length - 1) * sB * .98;
  L.forEach((s, i) => rise(s, x, y0 + i * sB * .98, t, a + i * .1, b, { s: sB, w: 700, c: o.c || C.ink }));
  Sm.forEach((s, i) => rise(s, x, y - smH + 52 + i * 46, t, a + .18 + i * .08, b, { s: 36, w: 500, f: 'b', c: 'rgba(244,239,226,.82)' }));
}
function depthLine(d, l1, l2, t, a, b, off = 0) {
  const y = sy(d) + off, k = vis(t, a, b, .7, .5); if (k <= 0) return;
  line(1790 - 1694 * k, y, 1790, y, { c: C.ink, w: 3, dash: [16, 12], a: .8 }); txt(l1, 1780, y - 20, { al: 'right', s: 46, w: 700, a: k }); if (l2) txt(l2, 1780, y + 52, { al: 'right', s: 38, w: 600, a: k * .8 });
}
function hud(t) {
  const a = Math.min(seg(t, S(2).start - .3, S(2).start + .3), 1 - seg(t, T.grid0 - .1, T.grid0 + .4)); if (a <= 0) return;
  const aa = a * (1 - vis(t, T.sc11a, T.sc11b, .5, .5));
  if (aa > 0) {
    ctx.save(); ctx.globalAlpha = aa; const z = ZONES.find(z => D < z[0] - .5) || ZONES[4], q = seg(D, 9, 15), ink = mix('#123848', '#f4efe2', q);
    txt(z[1].toUpperCase(), 98, 106, { s: 34, w: 600, tr: 5, c: mix('#123848', C.sub, q) });
    const s = fmt(D), o = { s: 176, w: 700, c: ink }; const w = tw(s, o); txt(s, 90, 256, o); txt('m', 90 + w + 16, 256, { s: 84, w: 600, c: ink, a: .65 });
    const bar = 1 + D * .1005; txt(`Druck  ${bar < 100 ? bar.toFixed(0) : '≈ ' + fmt(Math.round(bar / 10) * 10)} bar`, 98, 314, { s: 32, w: 500, f: 'b', c: ink, a: .85 }); ctx.restore();
  }
  ctx.save(); ctx.globalAlpha = a; const x = 1848, y0 = 96, h = 880, y = y0 + h * D / 10935; // Gesamtstrecke, maßstabsgetreu
  const ri = mix('#123848', '#f4efe2', seg(D, 9, 15)); line(x, y0, x, y0 + h, { c: C.ink, a: .3, w: 6, cap: 'round' }); line(x, y0, x, y, { c: C.sub, w: 6, cap: 'round' });
  for (let i = 0; i <= 10; i++) { const yy = y0 + h * i * 1000 / 10935; line(x - 16, yy, x - 5, yy, { c: C.ink, w: 2, a: .55 }); if (i % 5 === 0) txt(i ? i + ' km' : '0', x - 24, yy + 9, { s: 26, w: 600, al: 'right', a: .8, c: i ? C.ink : ri }); }
  ell(ctx, x, y, 12, 12, 0, C.sub); ell(ctx, x, y, 5, 5, 0, C.dark); ctx.restore();
}
function progressBar(t, a, b, frac, label) {
  const k = vis(t, a, b, .6, .4); if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; const x = 96, y = 962, w = 1600;
  rr(ctx, x, y, w, 20, 10, 'rgba(244,239,226,.22)'); const f = w * frac * io(seg(t, a + .3, a + 1.3)); rr(ctx, x, y, Math.max(f, 5), 20, Math.min(10, f / 2), C.sub);
  txt(label, x, y - 28, { s: 64, w: 700, c: C.sub }); txt('10.935 m', x + w, y - 28, { s: 38, w: 600, al: 'right', c: C.dim }); ctx.restore();
}
// ---- Szenen ----
function scene1(t) { // Aufhänger, Schiff
  const y = sy(0); if (y < -300) return; const bx = 1290, by = y + wave(bx, t) - 26;
  const a = at(1, 'liegen'), b = at(1, 'Erst') - .1;
  if (t > a && t < b + .5) { const k = io(seg(t, a, a + 2.2)) * (1 - seg(t, b, b + .4)); line(bx, by + 50, bx, by + 50 + 620 * k, { c: C.ink, w: 5, dash: [18, 14], off: -t * 30 }); const v = 10935 * io(seg(t, a, a + 2.4)); txt(fmt(v) + ' m', bx + 36, y + 300, { s: 180, w: 700, a: Math.min(seg(t, a, a + .3), 1 - seg(t, b, b + .4)) }); }
  put(ctx, bx, by, 1.05, Math.sin(t * 1.1) * .025, drawBoat);
  const c0 = at(1, 'Würdest'), k = vis(t, c0, b + .4, .5, .4); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k; const X = 240, Y = 890, r = 112, p = io(seg(t, at(1, 'sinken'), at(1, 'Stunden') + .5)); ctx.lineWidth = 20; ctx.strokeStyle = 'rgba(244,239,226,.25)'; ctx.beginPath(); ctx.arc(X, Y, r, 0, TAU); ctx.stroke(); ctx.strokeStyle = C.sub; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(X, Y, r, -Math.PI / 2, -Math.PI / 2 + TAU * p * .999); ctx.stroke();
  const m = Math.floor(182 * p); txt(`${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, X, Y + 26, { s: 78, w: 700, al: 'center' }); txt('1 Meter pro Sekunde', 400, Y - 6, { s: 64, w: 700 }); if (p > .85) txt('rund 3 Stunden bis zum Grund', 400, Y + 52, { s: 36, f: 'b', w: 500, a: seg(p, .85, 1) }); ctx.restore();
}
function scene1over(t) { // Farben weg, Licht weg, Teaser
  const e = T.title0; const g = seg(t, at(1, 'Erst'), at(1, 'Farben') + .5) * (1 - seg(t, e, e + .6)); if (g > 0) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = g; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  const d = io(seg(t, at(1, 'Dann'), at(1, 'Licht') + .5)) * .97 * (1 - io(seg(t, e, e + .7))); if (d > 0) { ctx.fillStyle = `rgba(3,6,12,${d})`; ctx.fillRect(0, 0, W, H); }
  const s = vis(t, at(1, 'alles'), e + .3, .4, .5); if (s <= 0) return;
  const q0 = at(1, 'Grund'), q = vis(t, q0, e + .2, .6, .5); ctx.save(); ctx.globalAlpha = s;
  const X = lerp(760, 700, seg(t, 14, 22)), Y = 520 + Math.sin(t * 1.6) * 12; glow(ctx, X + 330, Y + 90, 620, '#7fa6a8', .22);
  if (q > 0) { ctx.save(); ctx.globalAlpha = q * .2 * (.75 + .25 * noise1(t * 6)); ctx.filter = 'blur(46px)'; put(ctx, 1330, 640, 1.9, .12 * Math.sin(t), g => drawBag(g, t)); ctx.restore(); txt('?', 1330, 700, { s: 240, w: 700, al: 'center', a: q * .9, c: C.sub }); }
  put(ctx, X, Y, .95, .04, g => drawSub(g, t)); ctx.restore();
  cap(t, at(1, 'Heute'), e + .1, 'Bis ganz nach unten');
}
function title(t) {
  if (t < T.title0 || t > T.title1 + .9) return;
  [['WIE TIEF IST', 176, 440], ['DAS MEER', 300, 712], ['WIRKLICH?', 300, 984]].forEach(([s, sz, y], r) => {
    const o = { s: sz, w: 700, tr: 4 }; let x = 96;
    [...s].forEach((ch, i) => {
      const a = T.title0 + .25 + r * .22 + i * .035, k = seg(t, a, a + .75), z = seg(t, T.title1 - .1 + r * .05 + i * .012, T.title1 + .7 + r * .05), w = tw(ch, o);
      if (k > 0) { ctx.save(); ctx.translate(x + w / 2, y - 420 * (1 - back(k)) + inn(z) * 900 + Math.sin(t * 1.5 + i * .6 + r) * 5); ctx.rotate((1 - k) * (i % 2 ? .3 : -.3)); txt(ch, 0, 0, { ...o, al: 'center', a: clamp(k * 3) * (1 - z), c: r === 1 ? C.sub : C.ink }); ctx.restore(); }
      x += w;
    });
  });
}
function scene2(t) {
  if (D > 90 || t > S(3).start + 1) return;
  for (const f of SHOAL) { const y = sy(f.d) + Math.sin(t * .8 + f.p) * 16; if (y < sy(0) + 60 || y > H + 80 || y < -80) continue; const x = W + 200 - (f.x + t * f.v) % 2300; ctx.globalAlpha = .55 + f.s * .5; put(ctx, x, y, f.s, 0, g => drawFish(g, t, FC[f.c][0], FC[f.c][1], f.p), true); } ctx.globalAlpha = 1;
  const a = at(2, 'erste'), b = at(2, 'Bei') - .5, rot = at(2, 'Rot'); // Farbfelder, Rot verschwindet
  ['#ff4a35', '#ff9a2e', '#ffe04a', '#4fd07a', '#3fa9ff', '#5a5fe0'].forEach((c, i) => { const k = back(seg(t, a + i * .07, a + .5 + i * .07)) * (1 - seg(t, b, b + .3)); if (k <= 0) return; const q = i === 0 ? io(seg(t, rot + .15, rot + 1)) : i === 1 ? .35 * io(seg(t, rot + .6, rot + 1.8)) : 0; ell(ctx, 146 + i * 112, 800, 46 * k, 46 * k, 0, mix(c, '#15566a', q * .93)); if (i === 0 && q > 0) { ctx.strokeStyle = `rgba(244,239,226,${q})`; ctx.lineWidth = 4; ell(ctx, 146, 800, 46 * k, 46 * k); ctx.stroke(); } });
  cap(t, rot, b + .3, 'Rot verschwindet zuerst', null, { y: 950, s: 80 });
  const f0 = at(2, 'zwanzig'), f1 = at(2, 'Bei') + .3, k = 1 - seg(t, f1, f1 + .6); // Roter Fisch
  if (t > f0 - .6 && k > 0) { const q = io(seg(t, at(2, 'sieht'), at(2, 'schwarz') + .4)); ctx.save(); ctx.globalAlpha = k; put(ctx, lerp(2150, 1330, out(seg(t, f0 - .6, f0 + 1.4))), 540 + Math.sin(t * 1.4) * 12 - (1 - k) * 300, 3.1, 0, g => drawFish(g, t * .7, mix('#ff4a35', '#12333f', q), mix('#c42a1c', '#0b2733', q)), true); ctx.restore(); }
  const g0 = at(2, 'vierzig') - .5; if (t > g0 - 1) { put(ctx, 1380 + Math.sin(t * .5) * 24, sy(40) + 30 + Math.sin(t * 1.2) * 12, 1.65, -.06, g => drawDiver(g, t), true); depthLine(40, '40 m', 'Grenze für Sporttaucher', t, g0 + .4, S(2).end + .7, 230); }
  progressBar(t, at(2, 'Denn') - .1, S(2).end + .6, 40 / 10935, 'Erst 0,37 % geschafft');
}
function scene3(t) {
  depthLine(200, 'Sonnenlichtzone', 'Dämmerungszone', t, S(3).start + .4, at(3, 'Bei') + 1.2, 210);
  const a = at(3, 'dreihundert') - 1, e = S(3).end + .9; if (t > a && t < e + .5) lit(g => put(g, 1370 + Math.sin(t * .6) * 16, sy(332) + 10 + Math.sin(t) * 12, 1.8, .5, q => drawDiver(q, t), true), { amb: Math.max(.4, amb) });
  cap(t, at(3, 'Ahmed') - .1, at(3, 'Hinunter') - .1, 'Ahmed Gabr', ['332,35 m, Rotes Meer, 2014', 'Weltrekord im Gerätetauchen']);
  const h0 = at(3, 'Hinunter'), h1 = at(3, 'Zurück'), k = vis(t, h0, e, .4, .4); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k; const w = 1500; txt('Runter', 96, 800, { s: 44, w: 600 }); rr(ctx, 260, 772, Math.max(3, w * 12 / 820 * seg(t, h0 + .2, h0 + 1)), 34, 4, C.glow); txt('12 Minuten', 306, 804, { s: 48, w: 700, a: seg(t, h0 + 1, h0 + 1.4) });
  const u = io(seg(t, h1 + .2, S(3).end - .1)); txt('Hoch', 96, 900, { s: 44, w: 600, a: seg(t, h1, h1 + .3) }); if (u > 0) { rr(ctx, 260, 872, w * u, 34, 4, C.sub); txt('mehr als 13 Stunden', 260, 968, { s: 56, w: 700, a: seg(t, at(3, 'mehr'), at(3, 'mehr') + .4) }); } ctx.restore();
}
function scaleBg(k, deep) { ctx.save(); ctx.globalAlpha = k; const g = ctx.createLinearGradient(0, 0, 0, H); (deep ? [[0, '#1f9db4'], [.1, '#0a4a78'], [.24, '#05203f'], [.6, '#040d1c'], [1, '#03060c']] : [[0, '#35b6bf'], [.3, '#0f6d9c'], [.7, '#0a3d68'], [1, '#061d38']]).forEach(([p, c]) => g.addColorStop(p, c)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function skyStrip(t, y) { P(ctx, c => { c.moveTo(0, 0); for (let x = 0; x <= W; x += 24) c.lineTo(x, y + wave(x, t, .45)); c.lineTo(W, 0); }); ctx.fillStyle = '#fbd59a'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; wavePath(t, y, .45); ctx.stroke(); }
function dim(x, y0, y1, k, l1, l2, c = C.ink) { if (k <= 0) return; const y = lerp(y1, y0, k); line(x, y1, x, y, { c, w: 4 }); line(x - 16, y1, x + 16, y1, { c, w: 4 }); line(x - 16, y, x + 16, y, { c, w: 4 }); if (k > .5) { const a = seg(k, .5, 1), m = (y0 + y1) / 2; txt(l1, x + 34, m + 14, { s: 92, w: 700, a, c }); txt(l2, x + 36, m + 64, { s: 36, w: 500, f: 'b', a: a * .85 }); } }
function scene4(t) { // Maßstabsansicht Burj Khalifa
  const k = vis(t, T.sc4a, T.sc4b, .7, .5); if (k <= 0) return; scaleBg(k); ctx.save(); ctx.globalAlpha = k; const yS = 62, yG = 968, h = yG - yS; skyStrip(t, yS);
  ctx.fillStyle = '#0a1a2b'; P(ctx, c => { c.moveTo(0, H); for (let x = 0; x <= W; x += 30) c.lineTo(x, yG + noise1(x * .02, 2) * 8); c.lineTo(W, H); }); ctx.fill();
  const g = io(seg(t, at(4, 'Stünde') - .1, at(4, 'höchste'))); ctx.save(); ctx.beginPath(); ctx.rect(0, yG - h * g - 2, W, h * g + 6); ctx.clip(); put(ctx, 1130, yG + 2, 1, 0, q => drawBurj(q, h)); ctx.restore();
  dim(1330, yS, yG, io(seg(t, at(4, 'Khalifa'), at(4, 'Khalifa') + 1.2)), '828 m', 'Burj Khalifa, Dubai');
  const p = seg(t, at(4, 'Spitze'), at(4, 'Spitze') + .5); if (p > 0) { const u = (t * 1.1) % 1; ctx.strokeStyle = `rgba(255,255,255,${(1 - u) * p})`; ctx.lineWidth = 5; ell(ctx, 1130, yS, 20 + u * 110, 6 + u * 24); ctx.stroke(); }
  put(ctx, 800, yG - 24, .2, 0, q => drawSub(q, t)); txt('Wir', 800, yG - 60, { s: 40, al: 'center', w: 600, c: C.sub, a: seg(t, at(4, 'hier'), at(4, 'hier') + .5) }); ctx.restore();
}
function scene5(t) { // Biolumineszenz
  if (t < T.dark0 - 2 || t > T.dark1 + .5) return; const e = T.dark1;
  cap(t, T.dark0 + .5, at(5, 'Willkommen') - .2, 'Kein Sonnenlicht mehr'); cap(t, at(5, 'Willkommen'), at(5, 'Aber') + .2, 'Mitternachtszone', '1.000 bis 4.000 Meter');
  const g0 = at(5, 'Aber') + .3, boost = 1 + 1.6 * vis(t, at(5, 'Mit', 2) - .1, e + .4, .4, .5);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; for (const p of GLIM) { if (p.x < 640 && p.y < 360) continue; const k = seg(t, g0 + p.o * 3, g0 + p.o * 3 + .6) * (1 - seg(t, e - .2, e + .4)); if (k <= 0) continue; const f = Math.pow(.5 + .5 * Math.sin(t * p.s * 2 + p.p), 3), x = p.x + Math.sin(t * .4 + p.p) * 26, y = p.y + Math.cos(t * .3 + p.p) * 20; glow(ctx, x, y, p.r * 9 * boost, p.c, k * f * .9); ell(ctx, x, y, p.r * .6, p.r * .6, 0, `rgba(240,255,250,${k * f})`); } ctx.restore();
  const a = at(5, 'Rund'), b = at(5, 'locken') - .35; // drei von vier
  [[g => drawJelly(g, t), 1.05], [g => drawSquid(g, t, '#ff8f78'), 1], [g => drawHatchet(g, t), 1.25], [g => drawFish(g, t, '#2a3a48', '#1c2935'), 1.3]].forEach(([fn, s], i) => { const k = back(seg(t, a + i * .16, a + .5 + i * .16)) * (1 - inn(seg(t, b, b + .35))); if (k <= 0) return; const x = 1062 + i * 206, y = 520 + Math.sin(t * 1.2 + i) * 14, on = i < 3; ctx.save(); ctx.globalAlpha = clamp(k); ctx.strokeStyle = on ? C.glow : 'rgba(244,239,226,.3)'; ctx.lineWidth = 4; ell(ctx, x, y, 94 * k, 94 * k); ctx.fillStyle = on ? 'rgba(111,242,210,.1)' : 'rgba(255,255,255,.03)'; ctx.fill(); ctx.stroke(); ell(ctx, x, y, 90 * k, 90 * k); ctx.clip(); put(ctx, x, y + (i === 0 ? -24 : 0), s * .68 * k, 0, fn); ctx.restore(); });
  cap(t, a + .1, b + .3, '3 von 4 leuchten selbst', ['Beobachtungen im offenen Wasser vor', 'Kalifornien, Martini & Haddock 2017']);
  const big = (a, b, l, fn, s, y = 520) => { const k = vis(t, a, b, .45, .3); if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; put(ctx, 1340, y + Math.sin(t * 1.6) * 12, s * (.88 + .12 * k), 0, fn); ctx.restore(); rise(l, 96, 930, t, a, b, { s: 150, w: 700, c: C.glow }); };
  const fl = Math.sin(t * 22) > 0 ? '#ff6b5a' : C.ice;
  big(at(5, 'locken') - .25, at(5, 'warnen') - .3, 'Locken', g => drawAngler(g, t), 2.1); big(at(5, 'warnen') - .25, at(5, 'tarnen') - .1, 'Warnen', g => drawJelly(g, t, fl), 2.3, 440); big(at(5, 'tarnen') - .05, e - .1, 'Tarnen', g => drawHatchet(g, t, .6 + .4 * Math.sin(t * 3)), 2.7, 510);
}
function scene6(t) { // Schnabelwal
  const a = S(6).start - .3, e = S(6).end + .9; if (t < a || t > e + .3) return;
  const q = out(seg(t, a + .6, a + 4)); lit(g => put(g, lerp(2300, 1440, q) - seg(t, a, e) * 50, 560 + lerp(-160, 40, q) - inn(seg(t, e - .9, e)) * 900 + Math.sin(t * .9) * 14, 1.12, -.1 + .04 * Math.sin(t * .7), q => drawWhale(q, t), true), { amb: .16 });
  cap(t, at(6, 'Cuvier') - .1, e, 'Cuvier-Schnabelwal', ['2.992 m, Tiefenrekord unter', 'allen Säugetieren'], { s: 84 });
  const m = at(6, 'Mit'), v = vis(t, m - .1, e, .4, .3); if (v <= 0) return;
  ctx.save(); ctx.globalAlpha = v; const x = 110, y = 420, w = 480, h = 260, p = io(seg(t, m, m + 2)); line(x - 10, y, x + w + 10, y, { w: 3, a: .7 }); ctx.beginPath(); for (let i = 0; i <= 60 * p; i++) { const u = i / 60, yy = y + h * Math.pow(Math.sin(Math.PI * u), .55); i ? ctx.lineTo(x + w * u, yy) : ctx.moveTo(x, y); } ctx.strokeStyle = C.sub; ctx.lineWidth = 7; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(); txt('1 Atemzug', x + w / 2, y + 130, { s: 72, w: 700, al: 'center', a: seg(p, .5, .8) }); ctx.restore();
}
function scene7(t) { // Durchschnittstiefe, Titanic
  depthLine(3682, 'Durchschnittstiefe der Weltmeere', '3.682 m', t, at(7, 'So') - .3, at(7, 'bei') + .2, 190);
  cap(t, at(7, 'Titanic') - .15, at(7, 'Auf') - .1, 'Titanic', 'rund 3.800 m, Nordatlantik');
  const a = at(7, 'Auf'), k = vis(t, a, at(7, 'Dreiund') - .1, .5, .3); if (k > 0) { ctx.save(); ctx.globalAlpha = k; const y = 880, p = io(seg(t, at(7, 'lasten') - .3, at(7, 'Kilogramm'))); rr(ctx, 100, y, 64, 64, 4, C.glow); txt('1 cm²', 184, y + 48, { s: 52, w: 600 }); for (let i = 0; i < Math.round(15 * p); i++) rr(ctx, 74, y - 26 - i * 23, 116, 19, 5, i % 2 ? C.sub : '#e8922a'); txt((p > .97 ? 'fast 400' : fmt(390 * p)) + ' kg', 220, y - 100, { s: 104, w: 700, a: seg(p, .1, .3) }); ctx.restore(); }
  const c = at(7, 'Dreiund'), q = vis(t, c, at(7, 'Und', 2) - .05, .4, .3); if (q > 0) { ctx.save(); ctx.globalAlpha = q; const p = io(seg(t, c + .2, at(7, 'genau'))), x0 = 100, w = 460, y = 850; line(x0, y, x0 + w, y, { w: 5, a: .3 }); line(x0, y, x0 + w * p, y, { w: 7, c: C.sub }); ell(ctx, x0, y, 12, 12, 0, C.ink); ell(ctx, x0 + w * p, y, 12, 12, 0, C.sub); txt('1912', x0, y + 66, { s: 50, w: 700 }); txt('1985', x0 + w, y + 66, { s: 50, w: 700, al: 'right', a: seg(p, .8, 1) }); txt(`${Math.round(73 * p)} Jahre`, x0, y - 44, { s: 110, w: 700 }); ctx.restore(); }
  progressBar(t, at(7, 'Und', 2), S(7).end + .4, 3800 / 10935, '35 % geschafft');
}
function scene8(t) { // Meeresschnee
  const w = at(8, 'Winzige'), e = S(9).start + .1;
  cap(t, at(8, 'Das'), at(8, 'schneit') - .2, 'Wenige Grad über null'); cap(t, at(8, 'Meeresschnee') - .2, e, 'Meeresschnee', ['Reste von Algen, Tieren und Kot', 'aus den oberen Schichten']);
  if (t > w && t < e + 1) lit(g => put(g, lerp(1720, 1360, out(seg(t, w, w + 3.5))), 600 - Math.sin(t * 1.5) * 28 - inn(seg(t, e - .8, e + .4)) * 900 + (1 - out(seg(t, w, w + 3))) * 500, 1.7, .08 * Math.sin(t * .9), q => drawDumbo(q, t)), { amb: .14 });
}
function scene9(t) { // Hadal
  cap(t, at(9, 'Fast'), at(9, 'Tiefer'), ['Hier endet die', 'Tiefseeebene']); const a = at(9, 'Hadal') - .1, e = S(9).end + .7; if (t < a || t > e) return;
  const o = { s: 330, w: 700, tr: 10 }; let x = 1000 - tw('HADAL', o) / 2; [...'HADAL'].forEach((c, i) => { const k = out(seg(t, a + i * .09, a + .6 + i * .09)), z = inn(seg(t, e - .5, e)); txt(c, x, 960 + (1 - k) * 120 - z * 300, { ...o, a: k * (1 - z) * .95 }); x += tw(c, o); }); rise('das Reich des Hades', 1000, 1030, t, at(9, 'Reich') - .1, e, { s: 46, f: 'b', w: 500, al: 'center' });
}
function scene10(t) { // Scheibenbauch
  const a = S(10).start + .8, e = S(10).end + .5; if (t < a || t > e + .6) return;
  lit(g => put(g, lerp(1900, 1290, out(seg(t, a, a + 3.6))) - seg(t, a + 3, e) * 50, sy(8336) + 40 + Math.sin(t * 1.1) * 16, 1.2, -.05 + .04 * Math.sin(t * .8), q => drawSnailfish(q, t), true), { amb: .2 });
  cap(t, at(10, 'filmten') - .2, at(10, 'Ein', 2) - .1, ['Tiefster je', 'gefilmter Fisch'], 'Izu-Ogasawara-Graben, 2022'); cap(t, at(10, 'junger'), at(10, 'Viel') - .1, 'Scheibenbauch', 'Gattung Pseudoliparis');
  depthLine(8336, 'Grenze für Fische', 'vermutet bei 8.200 bis 8.400 m', t, at(10, 'Viel'), at(10, 'Und', 2) - .1, 235);
  cap(t, at(10, 'müssen'), e, 'Noch 2.599 m', 'bis zum Grund', { s: 120, c: C.sub });
}
function scene11(t) { // Maßstabsansicht Everest
  const k = vis(t, T.sc11a, T.sc11b, .7, .5); if (k <= 0) return; scaleBg(k, 1); ctx.save(); ctx.globalAlpha = k; const yS = 62, yG = 978, px = (yG - yS) / 10935; skyStrip(t, yS);
  ctx.fillStyle = '#1a2430'; P(ctx, c => { c.moveTo(0, H); c.lineTo(0, yS + 5200 * px); c.lineTo(180, yS + 5700 * px); for (let i = 0; i <= 12; i++) c.lineTo(210 + i * 27 + noise1(i, 3) * 26, lerp(yS + 5900 * px, yG, i / 12)); c.lineTo(1500, yG); for (let i = 0; i <= 12; i++) c.lineTo(1510 + i * 20 + noise1(i, 6) * 24, lerp(yG, yS + 6000 * px, i / 12)); c.lineTo(W, yS + 5500 * px); c.lineTo(W, H); }); ctx.fill();
  const g = back(seg(t, at(11, 'stellen') - .1, at(11, 'Everest') + .7)); put(ctx, 1010, yG + 2 + (1 - g) * 900, 1, 0, q => drawEverest(q, 8849 * px, 470));
  txt('Mount Everest', 1010, yG - 70, { s: 58, w: 700, al: 'center', a: seg(t, at(11, 'Everest'), at(11, 'Everest') + .5), c: '#fff' }); txt('8.849 m', 1010, yG - 22, { s: 44, w: 600, al: 'center', a: seg(t, at(11, 'höchsten'), at(11, 'höchsten') + .5), c: '#fff' });
  dim(1010, yS, yS + 2086 * px, io(seg(t, at(11, 'Gipfel'), at(11, 'immer') + .4)), '2.086 m', 'Wasser über dem Gipfel', C.sub); ctx.restore();
}
function scene12(t) { // Challengertief, Trieste
  const L = at(12, 'Boden') + .15; if (t < L - .3 || t > S(13).start + 1) return;
  const du = seg(t, L, L + 4); if (du > 0 && du < 1) { const R = rng(3); for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, r = R(), x = sx + s * (40 + out(du) * (120 + r * 420)), y = sy(10935) + 330 - out(du) * (30 + R() * 90); glow(ctx, x, y, 50 + out(du) * 110, '#b3a688', .3 * (1 - du)); } }
  cap(t, at(12, 'Challenger') - .1, at(12, 'Druck') - .2, 'Challengertief', 'Marianengraben, Westpazifik', { s: 110, y: 720 }); cap(t, at(12, 'Druck'), at(12, 'Neunzehn') - .2, ['Über 1.000-facher', 'Luftdruck'], null, { s: 92, y: 720 });
  const a = at(12, 'Neunzehn') - .2; if (t > a) lit(g => { const k = out(seg(t, a, a + 2.4)); put(g, 1340, sy(10935) + 330 - 74 - (1 - k) * 620, .86, 0, drawTrieste); }, { amb: .1, rx: 760 });
  const o = { y: 720 }; cap(t, a + .3, at(12, 'Jacques') - .2, '23. Januar 1960', 'Tauchboot Trieste', o); cap(t, at(12, 'Jacques') - .1, at(12, 'Fast') - .1, ['Jacques Piccard', 'Don Walsh'], null, o); cap(t, at(12, 'fünf') - .1, at(12, 'Unterwegs') - .1, 'Fast 5 Stunden', 'Abstieg', o); cap(t, at(12, 'zwanzig') - .1, S(13).start + .2, '20 Minuten', 'am tiefsten Punkt der Erde', { c: C.sub, s: 120, y: 720 });
}
const CR = rng(8), CRACK = Array.from({ length: 11 }, (_, i) => { let a = i / 11 * TAU + CR() * .4, x = 1500, y = 330; const p = [[x, y]]; for (let j = 0; j < 7; j++) { const l = 60 + CR() * 120; a += (CR() - .5) * .7; x += Math.cos(a) * l; y += Math.sin(a) * l; p.push([x, y]); } return p; });
function crack(t) { const a = at(12, 'sprang') + .1, k = seg(t, a, a + .16) * (1 - seg(t, at(12, 'Am') - .1, at(12, 'Am') + .4)); if (k <= 0) return; ctx.save(); ctx.lineJoin = 'round'; for (const w of [[7, 'rgba(255,255,255,.18)'], [2.5, 'rgba(255,255,255,.95)']]) { ctx.lineWidth = w[0]; ctx.strokeStyle = w[1]; ctx.globalAlpha = k; for (const p of CRACK) { ctx.beginPath(); p.slice(0, Math.ceil(p.length * seg(t, a, a + .16))).forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.stroke(); } } ctx.globalAlpha = (1 - seg(t, a, a + .3)) * .25; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function scene13(t) { // Plastiktüte
  const a = at(13, 'Eine') - .1; if (t < S(13).start + .6 || t > T.grid0 + .6) return; const k = io(seg(t, a, at(13, 'Plastik') + .5));
  lit(g => put(g, 1370 + Math.sin(t * .5) * 14, sy(10935) + 205 + Math.sin(t * .9) * 10, 1.35, .1 * Math.sin(t * .6), q => drawBag(q, t)), { amb: .05, a: .04 + .96 * k, ry: 520, dy: 130 });
  if (k > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 1370, sy(10935) + 200, 460, '#cfe6ea', .16 * k); ctx.restore(); }
  cap(t, at(13, 'Plastik') - .1, at(13, 'Forscher') + .2, ['Eine', 'Plastiktüte'], null, { s: 120, y: 590 }); cap(t, at(13, 'entdeckten'), S(13).end + .3, 'In 10.898 m Tiefe', ['Auswertung von Tauchaufnahmen,', 'JAMSTEC, 2018'], { s: 84, y: 720 });
}
const dots = mk(1600, 1000); { const g = dots.getContext('2d'); g.fillStyle = '#33506a'; for (let y = 0; y < 250; y++) for (let x = 0; x < 400; x++) g.fillRect(x * 4, y * 4, 2.4, 2.4); }
function scene14(t) { // 100.000 Punkte, einer davon ist gesehen
  const a = T.grid0, b = T.end0; if (t < a || t > b + .8) return; const k = Math.min(seg(t, a, a + .5), 1 - seg(t, b, b + .8)); ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#04080f'; ctx.fillRect(0, 0, W, H);
  const q0 = at(14, 'Wie') - .6, z = io(seg(t, q0, q0 + 1.6)), X = 1161.2, Y = 441.2, s = 1 + z * 5, f = 1 - z, PX = lerp(X, 1400, z), PY = lerp(Y, 540, z);
  ctx.save(); ctx.translate(PX, PY); ctx.scale(s, s); ctx.translate(-X, -Y); ctx.beginPath(); ctx.rect(160, 40, 1600, 1000 * io(seg(t, a + .2, a + 1.6))); ctx.clip(); ctx.globalAlpha = k * (1 - z * .55); ctx.drawImage(dots, 160, 40); ctx.restore();
  const w = at(14, 'null') - .1, on = seg(t, w, w + .3); if (on > 0) { glow(ctx, PX, PY, 60 + z * 260 + 10 * Math.sin(t * 5), C.sub, on); ell(ctx, PX, PY, 3 + z * 12, 3 + z * 12, 0, '#fff3d0'); if (f > 0) { ctx.globalAlpha = k * f * on; ctx.strokeStyle = C.sub; ctx.lineWidth = 4; ell(ctx, PX, PY, 44, 44); ctx.stroke(); rr(ctx, 1230, 300, 500, 176, 10, 'rgba(4,8,15,.94)'); txt('< 0,001 %', 1256, 388, { s: 104, w: 700, c: C.sub }); txt('vom Tiefseeboden gesehen', 1258, 444, { s: 34, f: 'b', w: 500 }); rr(ctx, 160, 940, 560, 100, 0, 'rgba(4,8,15,.94)'); txt('100.000 Punkte. Einer leuchtet.', 180, 1006, { s: 42, w: 600 }); ctx.globalAlpha = k; } }
  const m = at(14, 'genug') - .3; cap(t, at(14, 'Wie'), m, ['Wie tief ist', 'es wirklich?'], null, { s: 150, y: 640 }); cap(t, m + .05, b + .3, ['Tief genug,', 'dass wir gerade', 'erst anfangen', 'hinzuschauen.'], null, { s: 130, y: 740 }); ctx.restore();
}
function endcard(t) {
  const a = T.end0; if (t < a) return; const k = io(seg(t, a, a + .8)); ctx.save(); ctx.globalAlpha = k; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2aa9b4'); g.addColorStop(.5, '#0f7596'); g.addColorStop(1, '#0a3d68'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 8; i++) { const x = 120 + i * 240 + Math.sin(t * .25 + i) * 60, w = 60 + noise1(t * .3 + i * 4, 2) * 100, q = ctx.createLinearGradient(0, 0, 0, 900); q.addColorStop(0, 'rgba(220,255,240,.2)'); q.addColorStop(1, 'rgba(220,255,240,0)'); ctx.fillStyle = q; P(ctx, c => { c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w * 2 - 200, 900); c.lineTo(x - 260, 900); }); ctx.fill(); } ctx.restore();
  for (let i = 0; i < 40; i++) { const p = PART[i], y = H + 40 - (p.y + t * 90 * p.z) % (H + 80); ctx.strokeStyle = 'rgba(235,255,250,.4)'; ctx.lineWidth = 2; ell(ctx, p.x, y, 3 + p.r * 9, 3 + p.r * 9); ctx.stroke(); }
  rise('Welche Tiefe hat dich', 96, 170, t, a + .5, 1e9, { s: 104, w: 700 }); rise('am meisten überrascht?', 96, 274, t, a + .6, 1e9, { s: 104, w: 700 });
  [['332 m', 'Tauchrekord'], ['2.992 m', 'Schnabelwal'], ['3.800 m', 'Titanic'], ['8.336 m', 'Scheibenbauch'], ['10.898 m', 'Plastiktüte'], ['10.935 m', 'Challengertief']].forEach(([d, l], i) => { const q = out(seg(t, a + 1.1 + i * .16, a + 1.7 + i * .16)); if (q <= 0) return; const y = 400 + i * 78; txt(d, 330 - (1 - q) * 50, y, { s: 62, w: 700, a: q, c: '#ffe08a', al: 'right' }); txt(l, 362, y - 3, { s: 44, w: 500, f: 'b', a: q }); });
  const b = at(14, 'Und', 1) - .1, u = out(seg(t, b, b + .7)); if (u > 0) { ctx.globalAlpha = k * u; for (const [y, l] of [[330, 'Nächstes Video'], [700, 'Empfohlen']]) { rr(ctx, 1240, y, 576, 324, 14, 'rgba(4,20,38,.55)'); ctx.strokeStyle = 'rgba(244,239,226,.85)'; ctx.lineWidth = 4; ctx.stroke(); txt(l, 1528, y + 176, { s: 44, w: 600, al: 'center', a: .7 }); } ctx.lineWidth = 5; const r = 104 + 5 * Math.sin(t * 3); ell(ctx, 960, 560, r, r); ctx.fillStyle = 'rgba(4,20,38,.55)'; ctx.fill(); ctx.stroke(); txt('Abonnieren', 960, 724, { s: 50, w: 700, al: 'center' }); }
  ctx.globalAlpha = k; put(ctx, lerp(-200, 300, out(seg(t, a, a + 3))), 955 + Math.sin(t * 1.5) * 12, .85, -.08, g => drawSub(g, t, 0)); ctx.restore();
}
// ---- Hauptfunktion ----
function render(t) {
  later = [];
  D = depth(t); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  const back1 = io(seg(t, T.title1, T.title1 + 1.3)), tk = io(seg(t, T.title0 - .2, T.title0 + 1.1)) * (1 - back1), div = io(seg(t, at(2, 'Doch') - .2, at(2, 'Doch') + 1.4));
  cam = wy(D) + (t < S(2).start + 3 ? lerp(-90 * (1 - back1), 370, tk) : 0);
  amb = D < 150 ? 1 : D < 1000 ? lerp(1, .1, seg(D, 150, 1000)) : .08; if (t > T.dark0 && t < T.dark1 + 1) amb = .05;
  const off = t < T.dark1 ? seg(t, T.dark0, T.dark0 + .12) : t < T.dark1 + .5 ? (noise1(t * 14) > .4 ? 0 : 1) : 0; lamp = seg(D, 150, 260) * (1 - off);
  const land = io(seg(t, at(12, 'Boden') - .9, at(12, 'Boden') + .15)) * (1 - io(seg(t, S(12).end + .3, S(13).start + 1.8)));
  sx = 820; sy0 = 540 + Math.sin(t * 1.35) * 11 * (1 - land) + land * 252; if (t >= S(13).start) sy0 += io(seg(t, S(13).start, S(13).start + 2)) * 110;
  if (t < S(2).start + 6) sy0 = lerp(sy(0) + 8 + wave(820, t) * .8, sy0, div);
  water(t);
  if (t > T.dark0 && t < T.dark1 + .6) { ctx.fillStyle = `rgba(2,5,11,${.72 * seg(t, T.dark0, T.dark0 + .25) * (1 - seg(t, T.dark1, T.dark1 + .6))})`; ctx.fillRect(0, 0, W, H); }
  surface(t); particles(t, false); scene2(t); scene1(t); terrain(t); beam(); scene3(t); scene5(t); scene6(t); scene7(t); scene8(t); scene10(t); scene12(t); scene13(t);
  const v = (wy(depth(t + .05)) - wy(depth(t - .05))) / .1; ctx.save(); ctx.globalAlpha = 1 - .65 * off; put(ctx, sx, sy0, .9, clamp(v / 9000, -.1, .22), g => drawSub(g, t, lamp)); ctx.restore();
  scene9(t); particles(t, true); scene1over(t); title(t); scene4(t); scene11(t); crack(t);
  if (t < T.end0) { const vg = ctx.createRadialGradient(W / 2, H / 2, 520, W / 2, H / 2, 1180); vg.addColorStop(0, 'rgba(0,4,10,0)'); vg.addColorStop(1, `rgba(0,4,10,${.18 + .3 * seg(D, 100, 1500)})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); }
  const q = later; later = null; q.forEach(f => f()); hud(t); scene14(t); endcard(t);
  const n = Math.floor(t * 30), gx = (n * 173) % 512, gy = (n * 311) % 512; ctx.globalCompositeOperation = 'overlay'; if (!location.search.includes('ohnekorn')) for (let x = -gx; x < W; x += 512) for (let y = -gy; y < H; y += 512) ctx.drawImage(grain, x, y); ctx.globalCompositeOperation = 'source-over';
  const fo = 1 - seg(t, 0, .35) + io(seg(t, TL.total - 1.1, TL.total - .1)); if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${clamp(fo)})`; ctx.fillRect(0, 0, W, H); }
}
window.ready = Promise.all(['700 40px "BC"', '600 40px "BC"', '500 40px "BC"', '500 40px "BB"', '600 40px "BB"'].map(f => document.fonts.load(f, 'Äß0'))).then(() => true);
window.frame = (t, q = .93) => { render(t); return cv.toDataURL('image/jpeg', q).slice(23); };
