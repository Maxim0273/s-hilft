"""Tonmischung: python3 mix.py <audio-ordner> <timeline.json> <ausgabe.wav>
s01..s14 = Sprache, x01/x02 = Musik (oben/tief), x03..x11 = Effekte"""
import sys, json, subprocess, numpy as np
A, TL, OUT = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
SR = 48000; N = int(TL['total'] * SR); S = TL['sections']
def load(f):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{A}/{f}.mp3', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, 2).astype(np.float64)
db = lambda x: 10 ** (x / 20)
rms = lambda a: np.sqrt((a ** 2).mean() + 1e-12)
def put(bus, a, t, g=1.0):
    i = int(t * SR)
    if i < 0: a, i = a[-i:], 0
    a = a[:max(0, N - i)]; bus[i:i + len(a)] += a * g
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
    """Schleife mit weicher Überblendung (gleiche Leistung)"""
    n, x = int(length * SR), int(xf * SR); out = np.zeros((n + len(a), 2)); p = 0
    fi, fo = np.sin(np.linspace(0, np.pi / 2, x))[:, None], np.cos(np.linspace(0, np.pi / 2, x))[:, None]
    while p < n:
        b = a.copy()
        if p: b[:x] *= fi
        b[-x:] *= fo; out[p:p + len(b)] += b; p += len(a) - x
    return out[:n]
voice, music, fx = (np.zeros((N, 2)) for _ in range(3))
for i, s in enumerate(S, 1):
    v = load(f's{i:02d}'); put(voice, fade(v, .005, .03), s['start'], db(-19) / rms(v[np.abs(v).max(1) > .02]))
# Musik: Pegel von Stück 1 über die Länge angleichen, damit die Schleife nicht springt
m1, m2 = load('x01'), load('x02')
def level(m, win=4.0):
    n = int(win * SR); e = np.array([rms(m[max(0, j - n):j + n]) for j in range(0, len(m), SR // 2)])
    g = np.clip(db(-20) / e, .2, 2.5); return m * np.interp(np.arange(len(m)), np.arange(len(g)) * SR // 2, g)[:, None]
m1, m2 = level(m1), level(m2)
dark = at(5, 'Licht'); endt = at(14, 'Wie') - .5
put(music, fade(loop(m1, dark + 1.2), .6, 1.0), 0)                                   # oben, bis das Licht ausgeht
put(music, fade(loop(m2, endt - dark + 2), 5, 5), dark + .8, db(-1))                 # Tiefe
put(music, fade(loop(m1, TL['total'] - endt), 4, 5), endt)                           # Schluss
# Tiefes Grundrauschen, selbst erzeugt, wird mit der Tiefe stärker
t = np.arange(N) / SR; R = np.random.default_rng(1); w = R.standard_normal((N, 2)); f = np.fft.rfft(w, axis=0); fr = np.fft.rfftfreq(N, 1 / SR)
f *= (1 / (1 + (fr / 110) ** 3) * (fr > 25))[:, None]; br = np.fft.irfft(f, N, axis=0); br /= rms(br)
drone = sum(np.sin(2 * np.pi * h * t + p) * a for h, p, a in [(36.71, 0, 1), (55.0, 1, .5), (73.42, 2, .6), (73.9, .5, .4)]); drone = (drone / rms(drone))[:, None] * np.ones(2)
env = np.interp(t, [0, S[1]['start'] + 4, dark, S[8]['start'], S[11]['start'], S[13]['start'], S[13]['start'] + 8], [0, .15, .6, .85, 1, .8, 0])[:, None]
music += (br * db(-37) + drone * db(-36) * (.8 + .2 * np.sin(2 * np.pi * .07 * t))[:, None]) * env
# Effekte, auf Spitzenpegel normiert
X = {n: (lambda a: a / np.abs(a).max())(load(f)) for n, f in dict(sea='x03', splash='x04', whoosh='x05', sonar='x06', whale='x07', groan='x08', boom='x09', shimmer='x10', crack='x11').items()}
put(fx, fade(np.tile(X['sea'], (4, 1))[:int(13.2 * SR)], .5, 1.5), 0, db(-19)); put(fx, fade(np.tile(X['sea'], (2, 1))[:int(9 * SR)], 1.5, 3), S[0]['end'] + .3, db(-21))
E = [('boom', at(1, 'Dann') + .3, -13), ('boom', at(1, 'Grund'), -15), ('splash', at(2, 'Doch') - .1, -13), ('whoosh', S[0]['end'] - .5, -15)]
E += [('whoosh', S[i]['start'] - d, g) for i, d, g in [(2, 1.7, -14), (3, 1.5, -15), (4, 1.6, -15), (5, 2.0, -12), (6, 1.5, -14), (8, 1.4, -15), (9, 1.3, -13), (11, 2.2, -11)]]
E += [('whoosh', at(3, 'dreihundert') - .8, -18), ('whoosh', at(14, 'Welche') - 1.8, -15), ('sonar', S[2]['start'] + .8, -17), ('sonar', S[6]['start'] + 1.9, -17), ('sonar', S[8]['start'] + 1.0, -17), ('sonar', S[13]['start'] + 3, -20),
      ('boom', dark, -9), ('shimmer', at(5, 'Aber') + .4, -14), ('shimmer', at(5, 'Rund'), -16), ('shimmer', at(5, 'locken') - .2, -15), ('shimmer', at(5, 'Mit', 2) - .2, -12), ('whale', S[5]['start'] + 1.4, -13), ('whale', at(6, 'gemessen') - .3, -16),
      ('groan', at(7, 'Titanic') - .2, -15), ('groan', at(7, 'Dreiund'), -18), ('boom', at(9, 'Hadal') - .1, -10), ('boom', at(11, 'Everest') + .4, -14), ('boom', at(12, 'Boden'), -7), ('crack', at(12, 'sprang') + .1, -9),
      ('boom', at(13, 'Plastik') - .1, -10), ('shimmer', at(14, 'null') - .1, -17)]
for n, tt, g in E: put(fx, X[n], tt, db(g))
# Musik und Effekte weichen der Stimme aus
v = np.abs(voice).max(1); hop = 480; e = v[:N // hop * hop].reshape(-1, hop).max(1); g = np.zeros(len(e)); s = 0.0
for i, x in enumerate(e): tgt = 1.0 if x > .02 else 0.0; s += (tgt - s) * (.12 if tgt > s else .012); g[i] = s
duck = np.interp(np.arange(N), np.arange(len(g)) * hop, np.concatenate([g[8:], g[-1:].repeat(8)]))[:, None]
mix = voice + music * db(-4.5) * (1 - duck * (1 - db(-8.5))) + fx * (1 - duck * (1 - db(-3.5)))
mix *= np.interp(t, [0, .25, TL['total'] - 3, TL['total'] - .1], [0, 1, 1, 0])[:, None]
print('Spitze', round(float(np.abs(mix).max()), 2), 'Stimme/Musik unter Stimme dB', round(20 * np.log10(rms(voice[v > .02]) / rms((music * db(-4.5) * db(-8.5))[v > .02])), 1))
p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', OUT], stdin=subprocess.PIPE); p.communicate(mix.astype(np.float32).tobytes())
