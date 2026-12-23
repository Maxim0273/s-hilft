// Rechnet alle Zeichenflächen einer Folge in SS-facher Auflösung, ohne dass die Folge selbst geändert werden muss.
// Muss vor den Skripten der Folge geladen werden. Flächen mit c.roh = true bleiben unverändert.
(() => {
  const SS = window.SS || 1.6, K = HTMLCanvasElement.prototype, G = CanvasRenderingContext2D.prototype;
  const w = Object.getOwnPropertyDescriptor(K, 'width'), h = Object.getOwnPropertyDescriptor(K, 'height'), gc = K.getContext, st = G.setTransform, di = G.drawImage;
  K.getContext = function (typ, o) {
    if (typ !== '2d' || this.roh || this.ss) return gc.call(this, typ, o);
    const a = w.get.call(this), b = h.get.call(this); this.ss = SS; this.lw = a; this.lh = b; w.set.call(this, Math.round(a * SS)); h.set.call(this, Math.round(b * SS));
    const c = gc.call(this, typ, o); st.call(c, SS, 0, 0, SS, 0, 0); return c;
  };
  G.setTransform = function (a, b, c, d, e, f) { const s = this.canvas.ss; return s ? st.call(this, a * s, b * s, c * s, d * s, e * s, f * s) : st.apply(this, arguments); };
  G.drawImage = function (i, ...a) {
    const s = i.ss; if (!s) return di.call(this, i, ...a);
    if (a.length === 2) return di.call(this, i, a[0], a[1], i.lw, i.lh);
    if (a.length === 4) return di.call(this, i, ...a);
    return di.call(this, i, a[0] * s, a[1] * s, a[2] * s, a[3] * s, ...a.slice(4));
  };
})();
