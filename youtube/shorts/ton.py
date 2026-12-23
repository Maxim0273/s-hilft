"""Ton der Shorts: python3 ton.py <materialordner> <ausgabeordner>. Alles liegt auf einem Kreis der Länge T, darum läuft die Schleife ohne Loch weiter."""
import sys, json, os, subprocess, numpy as np
SP, OUT = sys.argv[1], sys.argv[2]; SR = 48000; B = os.path.dirname(os.path.abspath(__file__)) + '/../'
ST = {1: SP + '/audio', 2: SP + '/ep2/audio', 3: SP + '/ep3/audio'}
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
db = lambda x: 10 ** (x / 20); rms = lambda a: np.sqrt((a ** 2).mean() + 1e-12); norm = lambda a: a / np.abs(a).max()
def fade(a, i, o):
    a = a.copy(); n, m = int(i * SR), int(o * SR); a[:n] *= np.linspace(0, 1, n)[:, None]; a[-m:] *= np.linspace(1, 0, m)[:, None]; return a
def ton(a, k): n = int(len(a) / k); x = np.arange(n) * k; return np.stack([np.interp(x, np.arange(len(a)), a[:, c]) for c in (0, 1)], 1)  # k > 1 = höher und kürzer
def spitze(a): w = SR // 50; e = np.convolve(np.abs(a).max(1), np.ones(w) / w, 'same'); return int(e.argmax())
def ring(bus, a, i, g):  # über das Ende hinaus geht es am Anfang weiter
    a = a[:len(bus)]; idx = (np.arange(len(a)) + i) % len(bus); np.add.at(bus, idx, a * g)
X = {n: norm(load(f'{SP}/{f}.mp3')) for n, f in dict(whoosh='audio/x05', sonar='audio/x06', groan='audio/x08', boom='audio/x09', shimmer='audio/x10', crack='audio/x11', drill='sfx/audio/n01', lava='sfx/audio/n03', luft='sfx/audio/n04', rakete='sfx/audio/n05', stern='sfx/audio/n06', kochen='sfx/audio/n07').items()}
MU = {'hell': load(f'{SP}/audio/x01.mp3'), 'tief': load(f'{SP}/audio/x02.mp3')}; TON = dict(tauch=.8, steig=1.15, quer=1.25, zoom=.95, auge=1.05, blende=.9)
for nr, p in enumerate(json.load(open(B + 'shorts/plan.json')), 1):
    N = int(round(p['T'] * SR)); voice, fx = np.zeros((N, 2)), np.zeros((N, 2)); S = json.load(open(f"{B}{p['folge']}/src/timeline.json"))['sections']
    for c in p['clips']:
        q = np.zeros((int((c['b'] - c['a']) * SR), 2))
        for i, s in enumerate(S, 1):
            if s['end'] + 1 < c['a'] or s['start'] > c['b']: continue
            v = load(f"{ST[p['nr']]}/s{i:02d}.mp3"); v *= db(-19) / rms(v[np.abs(v).max(1) > .02]); o = int((s['start'] - c['a']) * SR); a0, a1 = max(0, o), min(len(q), o + len(v))
            if a1 > a0: q[a0:a1] += v[a0 - o:a1 - o]
        q = fade(q, .008, .02); i = int(c['t'] * SR); q = q[:N - i]; voice[i:i + len(q)] += q
    # Musik: Ausschnitt, dessen Ende in das übergeht, was vor seinem Anfang liegt
    m = MU[p['musik']]; x = int(1.2 * SR); o = (4 + (nr * 5) % 12) * SR; 
    while o + N > len(m) - SR: o -= SR
    assert o >= x, p['id']; z = m[o:o + N].copy(); w = np.linspace(0, np.pi / 2, x)[:, None]; z[-x:] = z[-x:] * np.cos(w) + m[o - x:o] * np.sin(w); z *= db(-20) / rms(z)
    mitte = []  # (Zeitpunkt der höchsten Geschwindigkeit, Klang, Lautstärke)
    for k, c in enumerate(p['clips']): mitte.append((c['t'] if k else p['T'] - .28, TON[c['ue']], -9 if c['ue'] != 'blende' else -16))
    for c in p['clips']:
        for u, v in zip(c['cam'], c['cam'][1:]):
            d = np.hypot(v[1] - u[1], v[2] - u[2]) / u[3] + 1.2 * abs(np.log(v[3] / u[3]))
            if d > .45: mitte.append((c['t'] + v[0] - c['a'] + .2, 1.35, -23 + 7 * min(1, d - .45)))
    for t, k, g in mitte: a = ton(X['whoosh'], k); ring(fx, a, int(t * SR) - spitze(a), db(g))
    for t in p['wucht']: ring(fx, X['boom'], int(t * SR) - spitze(X['boom']) + int(.02 * SR), db(-8))
    for t, *_ in p['stempel']:
        n = int(.09 * SR); e = np.exp(-np.arange(n) / SR * 55)[:, None]; ring(fx, np.sin(2 * np.pi * 190 * np.arange(n) / SR)[:, None] * e * np.ones((1, 2)), int(t * SR), db(-15))
    for n, t, g in p['fx']: ring(fx, fade(X[n], .02, .3), int(t * SR), db(g))
    hop = 480; v = np.abs(voice).max(1); e = v[:N // hop * hop].reshape(-1, hop).max(1); g = np.zeros(len(e)); s = 0.
    for _ in (0, 1):
        for i, y in enumerate(e): q = 1. if y > .02 else 0.; s += (q - s) * (.14 if q > s else .02); g[i] = s
    du = np.interp(np.arange(N), np.arange(len(g)) * hop, np.roll(g, -8))[:, None]
    mix = voice + z * db(-4) * (1 - du * (1 - db(-8.5))) + fx * (1 - du * (1 - db(-4)))
    raw = f'{OUT}/{nr}.roh.wav'; f = lambda af, ziel, src: subprocess.run(['ffmpeg', '-y', '-v', 'info', '-i', src, '-af', af, *ziel], capture_output=True, text=True, check=True).stderr
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', raw], input=mix.astype(np.float32).tobytes(), check=True)
    lu = lambda f0: float([l for l in f('ebur128', ['-f', 'null', '-'], f0).splitlines() if 'I:' in l][-1].split()[1]); gain = -14 - lu(raw); fin = f'{OUT}/{nr}.wav'
    for _ in range(3): f(f'volume={gain:.2f}dB,alimiter=limit=0.84:level=false:attack=3:release=60', ['-c:a', 'pcm_s24le', fin], raw); l = lu(fin); gain += -14 - l
    print(p['id'], 'LUFS', l, 'Stimme über Musik dB', round(20 * np.log10(rms(voice[v > .02]) / rms((z * db(-12.5))[v > .02])), 1), 'Sprung an der Schleife', round(float(np.abs(mix[0] - mix[-1]).max()), 4))
