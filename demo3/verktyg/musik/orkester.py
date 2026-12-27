"""En liten orkester av inspelade instrument. Spelar noter ur VSCO 2 CE och VCSL (båda CC0, fria att använda) och lägger allt i samma sal.
Hämta ljuden först, se LAS-MIG.md, avsnittet Inspelad musik. Sätt PROV till mappen där vsco och vcsl ligger."""
import os, re, glob, zlib
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, fftconvolve, butter, sosfilt
SR = 44100; PROV = os.environ.get('PROV', '/tmp/prov')
NAMN = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
# mapp, filter, start i ljudet, mjuk ansats, släpp, nivå
I = {
 'piano': ('vcsl/Chordophones/Zithers/Grand Piano, Steinway B/Sus', '_vl2_', 0, .002, 1.1, 1.0),
 'harpa': ('vcsl/Chordophones/Composite Chordophones/Concert Harp', '_mf', 0, .002, 1.4, 1.0),
 'fiol': ('vsco/Strings/Violin Section/susVib', '_v1', .05, .16, .45, 1.0),
 'fiolstark': ('vsco/Strings/Violin Section/susVib', '_v2', .04, .10, .40, 1.0),
 'darr': ('vsco/Strings/Violin Section/Trem', '_v1', .05, .5, .8, 1.0),
 'altfiol': ('vsco/Strings/Viola Section/susvib', '_v1_', .05, .25, .6, 1.0),
 'cello': ('vsco/Strings/Cello Section/susvib', '_v1_', .05, .22, .6, 1.0),
 'bas': ('vsco/Strings/Solo Contrabass/SusVib', '_v1_', .03, .18, .6, 1.0),
 'flojt': ('vsco/Woodwinds/Flute/susvib', '_1.wav', .02, .06, .22, 1.0),
 'oboe': ('vsco/Woodwinds/Oboe/Vib', '_v1_', .02, .06, .22, 1.0),
 'okarina': ('vcsl/Aerophones/Edge-blown Aerophones/Ocarina, Typical/Sustains/SusVib', '', .02, .05, .25, 1.0),
 'horn': ('vsco/Brass/F Horn/sus', '_v1_', .02, .12, .40, 1.0),
 'klockspel': ('vsco/Percussion/Glock', '', 0, .001, 1.5, 1.0),
 # nedan: tillagda för Molnriket och framåt
 'vibra': ('vcsl/Idiophones/Struck Idiophones/Vibraphone/Soft Mallets', '_v2_', 0, .002, .9, 1.0),
 'marimba': ('vcsl/Idiophones/Struck Idiophones/Marimba', '_med_', 0, .001, .5, 1.0),
 'kalimba': ('vcsl/Idiophones/Plucked Idiophones/Kalimba, Kenya', '', 0, .001, .9, 1.0),
 'handklocka': ('vcsl/Idiophones/Struck Idiophones/Hand Chimes', '', 0, .003, 1.6, 1.0),
 'balafon': ('vcsl/Idiophones/Struck Idiophones/Balafon/Soft Mallet', '_vl2_', 0, .001, .4, 1.0),
 'trumpet': ('vsco/Brass/Trumpet/susvib', '_v1_', .02, .05, .22, 1.0),
 'trombon': ('vsco/Brass/Tenor Trombone/sus', '_v1_', .03, .07, .25, 1.0),
 'tuba': ('vsco/Brass/Tuba/sus', '_v1_', .03, .05, .2, 1.0),
 'klarinett': ('vsco/Woodwinds/Clarinet/susLong', '_v1_', .03, .06, .2, 1.0),
 'fagott': ('vsco/Woodwinds/Bassoon/vib', '_v1_', .02, .04, .15, 1.0),
 'pizz': ('vsco/Strings/Violin Section/Pizz', '_v1_rr1', 0, .001, .4, 1.0),
 'cellopizz': ('vsco/Strings/Cello Section/pizzT', '_v1_RR1', 0, .001, .7, 1.0),
 'spic': ('vsco/Strings/Violin Section/Spic', '_v1_rr1', 0, .001, .3, 1.0),
 'altspic': ('vsco/Strings/Viola Section/spic', '_v1_rr1', 0, .001, .3, 1.0),
 'cellospic': ('vsco/Strings/Cello Section/spic', '_v1_RR1', 0, .001, .4, 1.0),
 'solofiol': ('vsco/Strings/Solo Violin/Arco Vib', '_p', .06, .12, .35, 1.0),
 'xylofon': ('vsco/Percussion/Xylo', '', 0, .001, .4, 1.0),
 'glas': ('vcsl/Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow', '', .3, 1.0, 1.4, 1.0),
}
def tonhojd(x, sr, gissa):
    """Mäter tonen i ljudet nära den ton som står i filnamnet, så att allt stämmer. Ger midi med decimaler."""
    n = min(len(x), int(sr * .8)); s = min(int(sr * .25), max(0, len(x) - n)); y = x[s:s + n] * np.hanning(len(x[s:s + n])); F = np.abs(np.fft.rfft(y, 1 << 18)); fr = sr / (1 << 18); bast = (0, gissa)
    for c in np.arange(-.7, .71, .02):
            m = gissa + c; f0 = 440 * 2 ** ((m - 69) / 12); v = sum(F[int(round(f0 * h / fr))] * w for h, w in ((1, 1.0), (2, .6), (3, .5), (4, .3), (5, .25)) if f0 * h < sr / 2.1) - .6 * sum(F[int(round(f0 * h / fr))] for h in (.5, 1.5))
            if v > bast[0]: bast = (v, m)
    return bast[1]
LJUD = {}; KORTA = {'marimba', 'kalimba', 'handklocka', 'balafon', 'pizz', 'cellopizz', 'spic', 'altspic', 'cellospic', 'xylofon', 'vibra'}   # korta ljud mäts också på anslaget, annars blir de spikar
def ladda(namn):
    if namn in LJUD: return LJUD[namn]
    mapp, fil, *_ = I[namn]; ut = []
    for p in sorted(glob.glob(f'{PROV}/{glob.escape(mapp)}/*.wav')):
        b = os.path.basename(p)
        if fil and fil not in b or 'MainSpirit_B4' in b: continue   # den kalimbatonen klingar en oktav fel
        m = re.search(r'_([A-G]#?)(-?\d)(?=[_.])', b); x, sr = sf.read(p, always_2d=True, dtype='float32'); x = x[:, :2] if x.shape[1] > 1 else np.repeat(x, 2, 1); mono = x.mean(1)
        a = np.abs(mono); topp = a.max(); st = int(np.argmax(a > topp * .02)); x = x[max(0, st - 60):int(st + sr * 9)]; mono = mono[max(0, st - 60):int(st + sr * 9)]
        gis = NAMN[m[1]] + 12 * (int(m[2]) + (1 if namn in ('piano', 'harpa', 'solofiol') else 2)) # de flesta filnamnen räknar oktaverna från en lägre nolla
        t = tonhojd(mono, sr, gis); r = np.sqrt((mono[int(.05 * sr):int(1.2 * sr)] ** 2).mean()); r = max(r, np.abs(x).max() * .065) if namn in KORTA else r
        if sr != SR: x = resample_poly(x, SR // 100, sr // 100, axis=0).astype('float32')
        ut.append((t, x * (.09 / max(r, 1e-5)), b))
    ut.sort(key=lambda q: q[0]); LJUD[namn] = ut; return ut
class Spar:
    def __init__(s, sek): s.n = int(sek * SR); s.torr = np.zeros((s.n, 2), 'float64'); s.vat = np.zeros((s.n, 2), 'float64')
    def lagg(s, x, t, v=1, pan=0, eko=.35):
        i = int(round(t * SR)); g = np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.414 * v; idx = (np.arange(len(x)) + i) % s.n
        y = x * g; np.add.at(s.torr, idx, y); np.add.at(s.vat, idx, y * eko)   # slutet går runt till början, så att låten kan gå i slinga utan skarv
R = np.random.default_rng(7)
def spela(spar, namn, midi, t, l, v=1, pan=0, eko=.35, ansats=None, slapp=None, ljus=None):
    _, _, st, an, sl, niva = I[namn]; an = an if ansats is None else ansats; sl = sl if slapp is None else slapp; L = ladda(namn); ton, x, _ = min(L, key=lambda q: abs(q[0] - midi)); k = 2 ** ((midi - ton) / 12)
    n = int((l + sl) * SR); pos = st * SR + np.arange(n) * k; pos = pos[pos < len(x) - 2]; i = pos.astype(int); f = (pos - i)[:, None]; y = x[i] * (1 - f) + x[i + 1] * f; n = len(y); e = np.ones(n); a = max(1, int(an * SR)); e[:min(a, n)] = .5 - .5 * np.cos(np.pi * np.arange(min(a, n)) / a)
    s0 = min(n, int(l * SR)); r = n - s0
    if r > 0: e[s0:] *= .5 + .5 * np.cos(np.pi * np.arange(r) / r)
    else: q = min(n, 4000); e[-q:] *= np.linspace(1, 0, q)
    y = y * e[:, None]
    if ljus: y = sosfilt(butter(1, ljus, 'low', fs=SR, output='sos'), y, axis=0)
    spar.lagg(y, t + R.normal(0, .006), v * niva * (1 + R.normal(0, .04)), pan, eko)
def rost(spar, noter, v=1, pan=0, eko=.8, vokal='o', oktav=0):
    """En mjuk sångröst utan ord. noter: (tid, längd, midi). Rösten glider mellan tonerna, vibratot kommer efter en stund."""
    FORM = {'o': [(430, 90, 1), (860, 110, .34), (2700, 200, .05), (3400, 260, .025)], 'a': [(760, 120, 1), (1220, 140, .55), (2850, 220, .11), (3700, 300, .05)]}
    t0 = noter[0][0] - .15; t1 = noter[-1][0] + noter[-1][1] + 1.0; n = int((t1 - t0) * SR); T = t0 + np.arange(n) / SR; ut = np.zeros((n, 2))
    for d, p, lv in ((0, 0, 1), (-7, -.35, .55), (8, .35, .55)):
        m = np.full(n, float(noter[0][2])); amp = np.zeros(n); vib = np.zeros(n)
        for j, (a, l, no) in enumerate(noter):
            a += R.normal(0, .012); u = np.clip((T - a + .07) / .16, 0, 1); u = u * u * (3 - 2 * u); m = m * (1 - u) + no * u; paus = j + 1 == len(noter) or noter[j + 1][0] > a + l + .05
            on = np.clip((T - a + .05) / .28, 0, 1); av = np.clip((a + l + (.35 if paus else .12) - T) / (.55 if paus else .24), 0, 1); amp = np.maximum(amp, (np.sin(on * np.pi / 2) * np.sin(av * np.pi / 2)) * (.80 + .20 * np.sin(np.pi * np.clip((T - a) / max(l, .1), 0, 1)))); vib = np.maximum(vib, np.clip((T - a - .45) / .7, 0, 1) * (T < a + l + .4))
        f0 = 440 * 2 ** ((m + oktav + d / 100 + vib * .26 * np.sin(2 * np.pi * 5.1 * T + p * 9) + .05 * np.interp(T, np.arange(t0, t1 + .3, .25), R.normal(0, 1, len(np.arange(t0, t1 + .3, .25)))) - 69) / 12); fas = 2 * np.pi * np.cumsum(f0) / SR; y = np.zeros(n)
        for h in range(1, 26):
            F = f0 * h; g = sum(w * np.exp(-.5 * ((F - c) / (b * 1.6)) ** 2) for c, b, w in FORM[vokal]) + .02 / h; y += np.sin(fas * h + h * .7) * g * h ** -.55 * (F < 9000)
        luft = sosfilt(butter(2, (1800, 6500), 'band', fs=SR, output='sos'), R.normal(0, 1, n)) * .035; y = (y + luft) * amp; ut += np.stack([y * np.cos((p + 1) * np.pi / 4), y * np.sin((p + 1) * np.pi / 4)], 1) * lv
    spar.lagg(ut * .11, t0, v, pan, eko)
def sal(sek=3.8, forst=.028, lp=5200):
    """Salens efterklang: bruset klingar ut långsammare i basen än i diskanten."""
    n = int(sek * 1.3 * SR); r = np.random.default_rng(3); T = np.arange(n) / SR; ut = np.zeros((n, 2))
    for lo, hi, tid, g in ((60, 300, 1.05, .8), (300, 1200, 1.0, 1.0), (1200, 3500, .78, .75), (3500, 9000, .42, .40)):
        ut += sosfilt(butter(2, (lo, hi), 'band', fs=SR, output='sos'), r.normal(0, 1, (n, 2)), axis=0) * np.exp(-6.9 * T / (sek * tid))[:, None] * g
    ut *= np.clip(T / .05, 0, 1)[:, None] ** .5; ut = np.vstack([np.zeros((int(forst * SR), 2)), ut]); return ut / np.sqrt((ut ** 2).sum(0))
def klinga(spar, ir, v=1):
    n = spar.n; m = 1 << int(np.ceil(np.log2(n + len(ir)))); y = np.fft.irfft(np.fft.rfft(spar.vat, m, axis=0) * np.fft.rfft(ir, m, axis=0), m, axis=0); w = y[:n].copy(); rest = y[n:n + len(ir)]; w[:len(rest)] += rest; return spar.torr + w * v
def fil(p):
    """En hel ljudfil ur VSCO (eller VCSL, om den börjar med vcsl/), till exempel en cymbal. Störst utslag är 1."""
    x, sr = sf.read(f'{PROV}/{p if p.startswith("vcsl/") else "vsco/" + p}', always_2d=True); x = np.repeat(x[:, :1], 2, 1) if x.shape[1] < 2 else x[:, :2]; return resample_poly(x, SR // 100, sr // 100, axis=0) / np.abs(x).max()
def skriv(G, NIVA, N, TAKT, mappar, ir=None):
    """Lägger spåren i salen och skriver dem till den första mappen. Finns en andra mapp får den bitarna som spelet hämtar:
    fyra takter var, g = matta, bas och slag, m = melodin. Lite extra i båda ändar, så att bitarna kan tonas ihop"""
    import subprocess
    ir = sal() if ir is None else ir; hp = butter(2, 32, 'high', fs=SR, output='sos'); M = {}
    for k, s in G.items(): y = klinga(s, ir) * NIVA[k]; M[k] = sosfilt(hp, np.vstack([y[-SR:], y]), axis=0)[SR:]
    allt = sum(M.values()); g = min(10 ** (-21 / 20) / np.sqrt((allt ** 2).mean()), .89 / np.abs(allt).max()); print({k: round(20 * np.log10(np.sqrt((v ** 2).mean()) * g + 1e-9), 1) for k, v in M.items()})
    os.makedirs(mappar[0], exist_ok=True)
    for k, v in (*M.items(), ('allt', allt)): sf.write(f'{mappar[0]}/{k}.wav', v * g, SR, subtype='PCM_16')
    if len(mappar) < 2: return
    os.makedirs(mappar[1], exist_ok=True); L4 = 4 * TAKT; KANT = .15; bit = f'/tmp/bit{os.getpid()}.wav'   # en egen fil per körning, så att två låtar kan skrivas samtidigt
    for namn, y in (('g', M['matta'] + M['bas'] + M['slag']), ('m', M['mel'])):
        for c in range(N // 4): i = (int(round((c * L4 - KANT) * SR)) + np.arange(int(round((L4 + 2 * KANT) * SR)))) % len(y); sf.write(bit, y[i] * g, SR, subtype='PCM_16'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', bit, '-c:a', 'aac', '-b:a', '88k', '-movflags', '+faststart', '-map_metadata', '-1', f'{mappar[1]}/{c}{namn}.m4a'], check=True)
def klocka(spar, midi, t, v=1, pan=0, eko=1.0, lang=5.5):
    """En stor grottklocka, framräknad: mjukt anslag, rena övertoner och ett långsamt svaj i efterklangen."""
    n = int(lang * SR); T = np.arange(n) / SR; f = 440 * 2 ** ((midi - 69) / 12); y = np.zeros((n, 2))
    for r, a, d in ((.5, .35, 1.0), (1, 1, .85), (2, .55, .55), (3, .22, .36), (4.02, .16, .24), (5.43, .07, .12)):
        if f * r < 9000: y += np.stack([np.sin(2 * np.pi * f * r * (1 + s * .0006) * T + r) for s in (-1, 1)], 1) * (a * np.exp(-5 * T / (lang * d)))[:, None]
    spar.lagg(y * (np.clip(T / .006, 0, 1) * np.clip((lang - T) / .3, 0, 1))[:, None] * .10, t, v, pan, eko)
