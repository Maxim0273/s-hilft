"""Tonmischung: python3 ton.py <folge 2|3> <sprache-ordner> <musik+fx-ordner> <neue-fx-ordner> <timeline.json> <ausgabe.wav>"""
import sys, json, subprocess, numpy as np
EP, A, M, NF, TL, OUT = int(sys.argv[1]), sys.argv[2], sys.argv[3], sys.argv[4], json.load(open(sys.argv[5])), sys.argv[6]
SR = 48000; N = int(TL['total'] * SR); S = TL['sections']; rnd = np.random.default_rng(1)
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
db = lambda x: 10 ** (x / 20); rms = lambda a: np.sqrt((a ** 2).mean() + 1e-12)
def put(bus, a, t, g=1.0):
    i = int(t * SR); a = a[:max(0, N - i)]; bus[i:i + len(a)] += a * g
def fade(a, i, o):
    a = a.copy(); n, m = int(i * SR), int(o * SR)
    if n: a[:n] *= np.linspace(0, 1, n)[:, None]
    if m: a[-m:] *= np.linspace(1, 0, m)[:, None]
    return a
def at(i, w, nth=1):
    k = 0
    for x in S[i - 1]['words']:
        if x['w'].lower().startswith(w.lower()):
            k += 1
            if k == nth: return x['s']
    raise KeyError(w)
def loop(a, length, xf=4.0):
    n, x = int(length * SR), int(xf * SR); out = np.zeros((n + len(a), 2)); p = 0; q = np.linspace(0, np.pi / 2, x); fi, fo = np.sin(q)[:, None], np.cos(q)[:, None]
    while p < n:
        b = a.copy()
        if p: b[:x] *= fi
        b[-x:] *= fo; out[p:p + len(b)] += b; p += len(a) - x
    return out[:n]
def level(m, win=4.0):
    n = int(win * SR); e = np.array([rms(m[max(0, j - n):j + n]) for j in range(0, len(m), SR // 2)]); g = np.clip(db(-20) / e, .2, 2.5); return m * np.interp(np.arange(len(m)), np.arange(len(g)) * SR // 2, g)[:, None]
voice, music, fx = (np.zeros((N, 2)) for _ in range(3))
for i, s in enumerate(S, 1): v = load(f'{A}/s{i:02d}.mp3'); put(voice, fade(v, .005, .03), s['start'], db(-19) / rms(v[np.abs(v).max(1) > .02]))
hell, tief = level(load(f'{M}/x01.mp3')), level(load(f'{M}/x02.mp3')); T = TL['total']; st = lambda i: S[i - 1]['start']; en = lambda i: S[i - 1]['end']
def teil(m, a, b, i, o, g=0): put(music, fade(loop(m, b - a), i, o), a, db(g))
norm = lambda a: a / np.abs(a).max()
X = {n: norm(load(f'{M}/{f}.mp3')) for n, f in dict(whoosh='x05', sonar='x06', groan='x08', boom='x09', shimmer='x10', crack='x11').items()}
X.update({n: norm(load(f'{NF}/{f}.mp3')) for n, f in dict(drill='n01', wiese='n02', lava='n03', luft='n04', rakete='n05', stern='n06', kochen='n07').items()})
wiese = lambda a, d, g: put(fx, fade(np.tile(X['wiese'], (6, 1))[:int(d * SR)], .5, 1.5), a, db(g))
if EP == 2:
    c = st(8) - .5; e = at(11, 'Was', 2) - 1
    teil(hell, 0, st(4) + 1, .6, 5); teil(tief, st(4) - 4, c + 3, 5, 4, -1); teil(hell, c - 1, st(10) + 1, 4, 4); teil(tief, st(10) - 3, st(11) + 2, 4, 4, -1); teil(hell, st(11) - 1.5, T, 3.5, 5)
    wiese(0, 3.2, -17); wiese(en(1), 10.5, -17)
    E = [('boom', at(1, 'Ort') - .1, -12), ('whoosh', at(1, 'Füßen') - .4, -14), ('whoosh', en(1) - .4, -15), ('boom', at(1, 'nichts'), -16), ('shimmer', at(2, 'treffen') + .6, -15), ('boom', at(2, 'Teufel'), -12), ('sonar', at(3, 'tiefste'), -18), ('shimmer', at(3, 'tonnenweise') - .1, -13), ('groan', at(3, 'arbeiten'), -18), ('boom', at(4, 'Kilometer') + .3, -10), ('boom', at(4, 'null'), -13), ('crack', at(5, 'Schale') - .05, -9), ('lava', at(6, 'Meer') - .3, -9), ('boom', at(6, 'nicht') - .05, -11), ('shimmer', at(6, 'Diamanten') - .4, -9), ('shimmer', at(7, 'Diamanten') - .4, -13), ('shimmer', at(7, 'Wasser') - .1, -12), ('boom', at(8, 'Kilometer') + .3, -7), ('lava', st(8) + 2, -8), ('lava', st(8) + 8, -11), ('lava', st(8) + 13, -12), ('shimmer', at(8, 'Magnetfeld') - .2, -13), ('boom', at(9, 'Kilometer') + .3, -8), ('groan', at(9, 'presst') - .3, -9), ('boom', at(10, 'Kilometer') + .5, -7), ('shimmer', at(10, 'schwebst') - .3, -10), ('sonar', at(11, 'Wir'), -17), ('groan', at(11, 'verraten'), -13), ('whoosh', e, -15)]
    for i in (2, 3, 4, 5, 6, 7, 8, 9, 10): t0 = at(2, 'Nach') if i == 2 else st(i) - 1.6; E += [('drill', t0, -8 if i < 8 else -40), ('whoosh', t0, -17 if i < 8 else -12)]
    E += [('drill', at(3, 'Welt') + .2, -10)]; dstart, dend = st(4), st(8)
else:
    d = st(5) - 2; e = at(10, 'Wo', 2) - 1
    teil(hell, 0, d + 4, .6, 5); teil(tief, d, at(9, 'Und') + 2, 5, 5, -1); teil(hell, at(9, 'Und') - 2.5, T, 5, 5)
    wiese(0, 3.4, -17); wiese(en(1), 10.5, -17)
    E = [('luft', at(1, 'Könntest') - .6, -14), ('whoosh', at(1, 'senkrecht') - .2, -17), ('boom', at(1, 'Stunde') + .2, -13), ('luft', en(1) - .5, -13), ('boom', at(2, 'zehn') - .1, -14), ('luft', at(2, 'davon') + .1, -13), ('shimmer', at(2, 'Hälfte') - .5, -17), ('luft', st(3) - 1.0, -13), ('whoosh', at(3, 'stieß') - 1.0, -11), ('boom', at(3, 'zusammen'), -12), ('luft', st(4) - 1.6, -13), ('kochen', at(4, 'Wasser') - .1, -9), ('kochen', at(4, 'Speichel'), -9), ('luft', st(5) - 1.6, -13), ('boom', st(5) + 1.0, -11), ('whoosh', at(5, 'fiel') - .3, -9), ('crack', at(5, 'schneller') + .3, -24), ('boom', at(5, 'schneller') + .4, -10), ('rakete', en(5) + .1, -10), ('stern', at(6, 'verglühen') - .4, -10), ('stern', at(6, 'Sternschnuppen') + .2, -13), ('stern', at(6, 'Viele') - .3, -16), ('shimmer', at(6, 'Sandkorn') - .3, -15), ('rakete', st(7) - 2.0, -12), ('boom', at(7, 'Kilometer') + .3, -9), ('sonar', at(7, 'Diese'), -18), ('rakete', st(8) - 2.0, -12), ('sonar', at(8, 'rast'), -18), ('whoosh', at(8, 'angehoben') - .3, -15), ('rakete', st(9) - 1.9, -10), ('boom', at(9, 'Mond') - .1, -10), ('whoosh', at(9, 'Und') - .4, -13), ('shimmer', at(9, 'hauchdünner') - .2, -11), ('boom', at(9, 'sechshundert') + 1.2, -8), ('boom', at(9, 'nie'), -11), ('whoosh', e, -15)]
    dstart, dend = st(5), at(9, 'Und')
# tiefes Grundrauschen
t = np.arange(N) / SR; f = np.fft.rfft(rnd.standard_normal((N, 2)), axis=0); fr = np.fft.rfftfreq(N, 1 / SR); f *= (1 / (1 + (fr / 110) ** 3) * (fr > 25))[:, None]; br = np.fft.irfft(f, N, axis=0); br /= rms(br)
music += br * db(-37) * np.interp(t, [0, dstart, dstart + 6, dend, dend + 4], [.1, .3, .9, .9, 0])[:, None]
for n, tt, g in E: put(fx, X[n], tt, db(g))
v = np.abs(voice).max(1); hop = 480; e = v[:N // hop * hop].reshape(-1, hop).max(1); g = np.zeros(len(e)); s = 0.0
for i, x in enumerate(e): z = 1.0 if x > .02 else 0.0; s += (z - s) * (.12 if z > s else .012); g[i] = s
duck = np.interp(np.arange(N), np.arange(len(g)) * hop, np.concatenate([g[8:], g[-1:].repeat(8)]))[:, None]
mix = voice + music * db(-4.5) * (1 - duck * (1 - db(-8.5))) + fx * (1 - duck * (1 - db(-3.5))); mix *= np.interp(t, [0, .25, T - 3, T - .1], [0, 1, 1, 0])[:, None]
print('Spitze', round(float(np.abs(mix).max()), 2), 'Musik unter Stimme (dB)', round(20 * np.log10(rms(voice[v > .02]) / rms((music * db(-13))[v > .02])), 1))
subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', OUT], stdin=subprocess.PIPE).communicate(mix.astype(np.float32).tobytes())
