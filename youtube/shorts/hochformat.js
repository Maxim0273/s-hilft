// Schnittsystem für Shorts (1080x1920): federnde Kamera, Übergänge mit Bewegungsunschärfe, Schleife, wortgenaue Untertitel
{ const N = () => { }; window.rise = N; window.hud = N; window.progressBar = N; window.vignette = N; window.titleAnim = N; }
const roh = (w, h) => { const c = document.createElement('canvas'); c.roh = true; c.width = w; c.height = h; return c; };
const Q = window.SS || 1.6, EX = 560, BW = 1920, BH = 1080, MX = 540, MY = 850, UE = .56;
const neu = () => { const c = roh(BW * Q, (BH + 2 * EX) * Q), g = c.getContext('2d', { alpha: false }); return { c, g }; };
const pA = neu(), pB = neu(), fr = roh(1080, 1920), fg = fr.getContext('2d', { alpha: false }), ac = roh(1080, 1920), ag = ac.getContext('2d', { alpha: false }), tp = roh(1080, 1920), tg = tp.getContext('2d'), ed = roh(9, 1), eg = ed.getContext('2d'), sp = roh(BW, EX), sg = sp.getContext('2d');
ag.imageSmoothingQuality = 'high'; fg.imageSmoothingQuality = 'high';
// Szene zur Quellzeit s zeichnen und oben/unten verlängern: gespiegelt (Gestein, Wellen) oder als weiche Farbe (Himmel, Meer)
function szene(p, s, rand) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; window.frame(s, .01); const D0 = D, g = p.g;
  for (const oben of [1, 0]) {
    const L = rand[oben ? 0 : 1], y = oben ? 0 : (EX + BH) * Q; eg.drawImage(cv, 0, oben ? 0 : BH - 6, BW, 6, 0, 0, 9, 1); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(ed, .5, 0, 8, 1, 0, y, BW * Q, EX * Q);
    sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, BW, EX); sg.setTransform(1, 0, 0, -1, 0, EX); sg.drawImage(cv, 0, oben ? 0 : BH - EX, BW, EX, 0, 0, BW, EX); sg.setTransform(1, 0, 0, 1, 0, 0);
    if (L < EX) { sg.globalCompositeOperation = 'destination-in'; const m = sg.createLinearGradient(0, oben ? EX : 0, 0, oben ? EX - L : L); m.addColorStop(0, '#000'); m.addColorStop(1, 'transparent'); sg.fillStyle = m; sg.fillRect(0, 0, BW, EX); }
    g.drawImage(sp, 0, y, BW * Q, EX * Q);
  }
  g.drawImage(cv, 0, EX * Q, BW * Q, BH * Q); return D0;
}
// Feder: startet weich, schwingt minimal über und bleibt ruhig stehen
const feder = x => { if (x <= 0) return 0; const z = .8, w = 5.4, d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * x) * (Math.cos(d * x) + z * w / d * Math.sin(d * x)); };
function kamera(p, c, s, t) {
  const K = c.cam; let [, x, y, w, r = 0] = K[0]; w = Math.log(w);
  for (let i = 1; i < K.length; i++) { const e = feder((s - K[i][0]) / (K[i][5] || .95)), v = K[i - 1]; x += (K[i][1] - v[1]) * e; y += (K[i][2] - v[2]) * e; w += (Math.log(K[i][3]) - Math.log(v[3])) * e; r += ((K[i][4] || 0) - (v[4] || 0)) * e; }
  w = Math.exp(w) * (1 + .014 * Math.sin(s * .55)); x += 7 * Math.sin(s * .41); y += 6 * Math.cos(s * .47); r += .35 * Math.sin(s * .33);
  for (const u of p.wucht) { const q = t - u; if (q >= 0 && q < 1.2) { w *= 1 - .055 * Math.exp(-6 * q) * Math.min(1, q / .034 + .4); x += w * .006 * Math.exp(-7 * q) * Math.sin(q * 58); y += w * .009 * Math.exp(-7 * q) * Math.cos(q * 51); } }
  return { x, y, w, r };
}
// Bild durch die Kamera auf g zeichnen; z = Zusatzzoom, ox/oy = Versatz in Bildschirmpunkten
function durch(g, p, k, s, P, z = 1, ox = 0, oy = 0) {
  const w = k.w / z, f = 1080 / w, h = w / 2, x = clamp(k.x, Math.min(960, h + 14), Math.max(960, BW - h - 14)); g.save(); g.translate(MX + ox, MY + oy); g.rotate(k.r * Math.PI / 180); g.scale(f, f); g.drawImage(p.c, -x, -k.y - EX, BW, BH + 2 * EX); g.restore();
  // Schwebstoffe vor der Linse, ziehen schneller vorbei als das Bild
  const [R, G, B] = hex(P.staub); for (let i = 0; i < 16; i++) { const u = noise1(i * 7.3, 3), v = noise1(i * 5.1, 9), q = .5 + u * 1.1, px = ((u * 2900 + i * 311 - x * f * .42 * q + s * 9 * (v - .5)) % 1300 + 1300) % 1300 - 110 + ox * q, py = ((v * 3900 + i * 577 - k.y * f * .42 * q - s * 16 * q) % 2160 + 2160) % 2160 - 120 + oy * q, rad = (5 + 26 * v * v) * q * Math.sqrt(z); const m = g.createRadialGradient(px, py, 0, px, py, rad), a = .1 + .16 * (1 - v); m.addColorStop(0, `rgba(${R},${G},${B},${a})`); m.addColorStop(.55, `rgba(${R},${G},${B},${a * .6})`); m.addColorStop(1, `rgba(${R},${G},${B},0)`); g.fillStyle = m; g.fillRect(px - rad, py - rad, 2 * rad, 2 * rad); }
}
const weich = k => k * k * k * (k * (6 * k - 15) + 10);
// Was läuft zur Zeit t? A allein oder Übergang von A nach B
function lage(P, t) {
  const C = P.clips, n = C.length; let i = n - 1; while (i && t < C[i].t) i--; const T = P.T;
  if (t > T - UE) return { a: n - 1, b: 0, k: (t - T + UE) / UE, tb: t - T, ue: C[0].ue };
  if (i < n - 1 && t > C[i + 1].t - UE / 2) return { a: i, b: i + 1, k: (t - C[i + 1].t + UE / 2) / UE, tb: t, ue: C[i + 1].ue };
  if (i > 0 && t < C[i].t + UE / 2) return { a: i - 1, b: i, k: (t - C[i].t + UE / 2) / UE, tb: t, ue: C[i].ue };
  return { a: i, b: -1, k: 0, tb: t };
}
const quelle = (c, t) => Math.min(c.a + t - c.t + c.vor[0] * (1 - weich(seg(t - c.t, 0, c.vor[1]))), c.b - c.halt + (c.halt ? 0 : 9)), uhr = (c, t) => c.a + t - c.t; // Bild läuft bei Bedarf vor, Kamera folgt der Sprache
function bild(P, l, t, dt) { // ein Teilbild zur Zeit t+dt, Inhalte stehen, nur Kamera und Übergang bewegen sich
  const g = fg, A = P.clips[l.a], sa = uhr(A, t + dt), ka = kamera(P, A, sa, t + dt); if (l.b < 0) return durch(g, pA, ka, sa, P);
  const B = P.clips[l.b], sb = uhr(B, l.tb + dt), kb = kamera(P, B, sb, l.tb + dt), k = clamp(l.k + dt / UE), e = weich(k);
  if (l.ue === 'tauch' || l.ue === 'steig' || l.ue === 'quer') {
    const q = l.ue === 'quer', r = l.ue === 'steig' ? 1 : -1, H = q ? 1080 : 1920, F = q ? 240 : 420, v = (H + F) * e, zz = 1 + .1 * Math.sin(Math.PI * k);
    durch(g, pA, ka, sa, P, zz, q ? -v : 0, q ? 0 : r * v); const o = (H + F) * (1 - e); if (o > H + F - 1) return;
    tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, 1080, 1920); durch(tg, pB, kb, sb, P, zz, q ? o : 0, q ? 0 : -r * o); tg.globalCompositeOperation = 'destination-in';
    const m = q ? tg.createLinearGradient(o - F, 0, o, 0) : r < 0 ? tg.createLinearGradient(0, o - F, 0, o) : tg.createLinearGradient(0, 1920 - o + F, 0, 1920 - o); m.addColorStop(0, 'transparent'); m.addColorStop(1, '#000'); tg.fillStyle = m; tg.fillRect(0, 0, 1080, 1920); g.drawImage(tp, 0, 0); return;
  }
  if (l.ue === 'zoom') { const a = weich(seg(k, .3, .72)); durch(g, pA, ka, sa, P, Math.exp(1.25 * Math.pow(k, 2.2))); if (a > 0) { tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, 1080, 1920); durch(tg, pB, kb, sb, P, Math.exp(-.42 * Math.pow(1 - k, 2.2))); g.globalAlpha = a; g.drawImage(tp, 0, 0); g.globalAlpha = 1; } return; }
  if (l.ue === 'auge') { // Bullauge öffnet sich und wird zum neuen Bild
    durch(g, pA, ka, sa, P, 1 + .22 * e); g.fillStyle = `rgba(3,8,18,${.45 * Math.min(1, k * 2)})`; g.fillRect(0, 0, 1080, 1920); const r = 1290 * Math.pow(e, 1.15); if (r < 2) return; const d = 34 * Math.min(1, r / 160);
    g.beginPath(); g.arc(MX, MY, r + d, 0, TAU); g.fillStyle = '#0a1626'; g.fill(); g.beginPath(); g.arc(MX, MY, r + d * .78, 0, TAU); g.fillStyle = '#ffae2b'; g.fill(); g.save(); g.beginPath(); g.arc(MX, MY, r, 0, TAU); g.clip(); durch(g, pB, kb, sb, P, 1 + .55 * Math.pow(1 - k, 2)); g.restore(); return;
  }
  durch(g, pA, ka, sa, P, 1 + .06 * e); tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, 1080, 1920); durch(tg, pB, kb, sb, P, 1 + .06 * (1 - e)); g.globalAlpha = e; g.drawImage(tp, 0, 0); g.globalAlpha = 1;
}
function umriss(g, s, x, y, z, c, al = 'center', a = 1) { g.save(); g.globalAlpha *= a; g.lineJoin = 'round'; g.font = `700 ${z}px "BC"`; g.letterSpacing = '0px'; g.textAlign = al; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = z * .2; g.shadowOffsetY = z * .05; g.lineWidth = z * .17; g.strokeStyle = '#050b16'; g.strokeText(s, x, y); g.shadowColor = 'transparent'; g.fillStyle = c; g.fillText(s, x, y); g.restore(); }
function hoch(t, P, q = .93) {
  const l = lage(P, t), rd = P.rand; let d = szene(pA, quelle(P.clips[l.a], t), rd), dz = d; if (l.b >= 0) { dz = szene(pB, quelle(P.clips[l.b], l.tb), rd); d = l.k > .5 ? dz : d; }
  // Bewegungsunschärfe: Verschluss halb offen, Anzahl der Teilbilder nach Geschwindigkeit
  const A = P.clips[l.a], k0 = kamera(P, A, uhr(A, t), t), k1 = kamera(P, A, uhr(A, t - .0167), t - .0167), sc = 1080 / k0.w, weg = Math.hypot(k0.x - k1.x, k0.y - k1.y) * sc + Math.abs(Math.log(k0.w / k1.w)) * 900, n = l.b >= 0 ? (l.ue === 'blende' ? 3 : l.ue === 'zoom' || l.ue === 'auge' ? 12 : 22) : weg < 2.5 ? 1 : Math.min(16, 2 + Math.ceil(weg / 5));
  for (let i = 0; i < n; i++) { bild(P, l, t, n > 1 ? -.0167 * i / (n - 1) : 0); ag.globalAlpha = 1 / (i + 1); ag.drawImage(fr, 0, 0); } ag.globalAlpha = 1;
  const g = ag; let m = g.createLinearGradient(0, 0, 0, 640); m.addColorStop(0, 'rgba(3,8,18,.62)'); m.addColorStop(1, 'rgba(3,8,18,0)'); g.fillStyle = m; g.fillRect(0, 0, 1080, 640); m = g.createLinearGradient(0, 1180, 0, 1920); m.addColorStop(0, 'rgba(3,8,18,0)'); m.addColorStop(.45, 'rgba(3,8,18,.3)'); m.addColorStop(1, 'rgba(3,8,18,.5)'); g.fillStyle = m; g.fillRect(0, 1180, 1080, 740);
  // Titel: steht ab dem ersten Bild groß da, wird dann klein und wächst zum Ende wieder, damit die Schleife passt
  const gr = 1 - feder((t - 2) / .8) + feder((t - P.T + .62) / .62) * (t > P.T - .62 ? 1 : 0), N = P.titel.length, zg = P.titel.map(s => { let z = 158; while (tw(s, { s: z, w: 700 }) > 950) z -= 3; return z; }), kl = .56 + .44 * Math.min(1.02, gr);
  g.save(); g.translate(540, 210); g.scale(kl, kl); let y = 0; P.titel.forEach((s, i) => { y += zg[i] * (i ? .98 : .72); umriss(g, s, 0, y, zg[i], (N === 2 ? i === 1 : i === 1) ? '#ffae2b' : '#f4efe2'); }); g.restore();
  // Zähler
  const v = P.nr === 1 ? fmt(d) + ' m' : P.nr === 2 ? (d < 12.2 ? de(d) : d < 12.3 ? '12,3' : fmt(d)) + ' km' : d < 18.95 ? fmt(d * 1000) + ' m' : fmt(d) + ' km', wv = tw(v, { s: 56, w: 700 }) + 52, yv = 210 + y * kl + 34; rr(g, 540 - wv / 2, yv, wv, 78, 39, 'rgba(3,8,18,.8)'); txt(v, 540, yv + 58, { g, s: 56, w: 700, al: 'center', c: '#ffae2b' });
  // Stempel: die eine Zahl, die hängen bleiben soll
  for (const [u, du, s, s2] of P.stempel) if (t >= u - .03 && t < u + du) { const e = feder((t - u + .03) / .42), r = 1 - weich(seg(t, u + du - .22, u + du)); let z = 210; while (tw(s, { s: z, w: 700 }) > 860) z -= 5; g.save(); g.globalAlpha = r * Math.min(1, e * 3); g.translate(540, 1165); g.scale((.4 + .6 * e) * (.9 + .1 * r), (.4 + .6 * e) * (.9 + .1 * r)); umriss(g, s, 0, 0, z, '#ffffff'); if (s2) umriss(g, s2, 0, 78, 70, '#ffae2b'); g.restore(); }
  // Untertitel: jedes Wort kommt genau dann, wenn es gesprochen wird
  const G = P.gruppen; let k = -1; for (let i = 0; i < G.length; i++) if (t >= G[i][0].s - .06) k = i;
  if (k >= 0 && t < Math.min(G[k][G[k].length - 1].e + .55, P.T - .3)) { const W = G[k]; let z = 118, tot; const br = () => W.map(x => tw(x.w, { s: z, w: 700 })); while ((tot = br().reduce((a, b) => a + b, 0) + z * .3 * (W.length - 1)) > 900) z -= 4; const b = br(); let x = 540 - tot / 2; W.forEach((q, i) => { const e = feder((t - q.s + .06) / .22), on = t >= q.s - .04 && (i === W.length - 1 || t < W[i + 1].s - .04), a = Math.min(1, (t - W[0].s + .06) / .09), e0 = feder((t - W[0].s + .06) / .24); if (a > 0) { const s = (.82 + .18 * e0) * (1 + (on ? .07 * e : 0)); g.save(); g.translate(x + b[i] / 2, 1400 + 22 * (1 - e0) - (on ? 5 * e : 0)); g.scale(s, s); umriss(g, q.w, 0, 0, z, on ? '#ffae2b' : '#ffffff', 'center', a); g.restore(); } x += b[i] + z * .3; }); }
  return ac.toDataURL('image/jpeg', q).slice(23);
}
