"""Det som låtarna har gemensamt: ackord med namn, melodier som text, kraft per del och slagverk. Används från Molnriket och framåt.
Ackord: 'G', 'Em', 'D/F#', 'Am7', 'Cmaj7', 'Dsus'. Melodi: 'D5:1 G5:1 A5:2 | ...', ton:längd i taktslag (C5 = 72), r är paus, takterna skilda med |."""
from fractions import Fraction
from orkester import *
PC = {**NAMN, 'Db': 1, 'Eb': 3, 'Gb': 6, 'Ab': 8, 'Bb': 10}
TYP = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'maj7': (0, 4, 7, 11), 'sus': (0, 5, 7)}
def midi(t): m = re.match(r'([A-G][#b]?)(\d)$', t); return PC[m[1]] + 12 * (int(m[2]) + 1)
def noter(s):
    """Text till [[(slag, längd, midi), ...] per takt]"""
    ut = []
    for tk in s.split('|'):
        a, rad = 0.0, []
        for n in tk.split():
            t, l = n.split(':'); l = float(Fraction(l)); t != 'r' and rad.append((a, l, midi(t))); a += l
        assert a < 4.01, f'för lång takt: {tk}'; ut.append(rad)
    return ut
class Lat:
    def __init__(s, bpm, rot, delar):
        """delar: [(namn, 'ackord ackord ...', kraft i början, kraft i slutet)]"""
        s.S = 60 / bpm; s.TAKT = 4 * s.S; s.rot = rot; s.del_, s.ack, s.KR, s.start = [], [], [], {}; fore = (57, 60, 64, 69)
        for namn, ack, k0, k1 in delar:
            L = ack.split(); s.start[namn] = len(s.ack)
            for i, a in enumerate(L):
                m = re.match(r'([A-G][#b]?)(maj7|m7|m|7|sus)?(?:/([A-G][#b]?))?$', a); r, typ = PC[m[1]], m[2] or ''; P = [(r + t) % 12 for t in TYP[typ]]; b = PC[m[3]] if m[3] else r
                stege = [n for n in range(53, 84) if n % 12 in P]; kand = [tuple(stege[j:j + 4]) for j in range(len(stege) - 3) if stege[j] < 62]; v = min(kand, key=lambda q: sum(abs(x - y) for x, y in zip(q, fore)) + .3 * abs(sum(q) / 4 - 63)); fore = v
                s.ack.append((36 + b if b > 1 else 48 + b, v, (r, typ, P))); s.del_.append(namn); s.KR.append(k0 + (k1 - k0) * i / max(1, len(L) - 1))
        s.N = len(s.ack); assert s.N % 4 == 0; s.G = {k: Spar(s.N * s.TAKT) for k in ('matta', 'bas', 'slag', 'mel')}
    def ch(s):
        """Ackorden så som raden insp i src/musik.js vill ha dem"""
        return ' '.join(f"{(r - s.rot) % 12}{ {'m': 'm', 'm7': 'm', 'sus': 's'}.get(t, '')}" for _, _, (r, t, _) in s.ack)
    def tid(s, takt, slag=0): return (takt * 4 + slag) * s.S % (s.N * s.TAKT)
    def ton(s, sp, ins, m, takt, slag, l, v=1, **k): spela(s.G[sp], ins, m, s.tid(takt, slag), l * s.S, v, **k)
    def takter(s):
        for b, (bas, v, _) in enumerate(s.ack): yield b, s.del_[b], s.KR[b], bas, v
    def mel(s, ins, text, start, v, lager=0, sp='mel', **k):
        for i, tk in enumerate(noter(text)):
            for a, l, n in tk: s.ton(sp, ins, n + lager, start + i, a, l * 1.04, v * (.85 + .25 * s.KR[(start + i) % s.N]) * (1.06 if a == 0 else 1), **k)
    def sang(s, text, start, v, vokal='o', lager=0, pan=0, eko=.95, sp='mel'):
        T = noter(text)
        for h in range(0, len(T), 4):
            f = [((start + h + i) * s.TAKT + a * s.S, l * s.S, n + lager) for i, tk in enumerate(T[h:h + 4]) for a, l, n in tk]; f and rost(s.G[sp], f, v, pan, eko, vokal)
    def kor(s, start, antal, v, vokal='a', eko=1.2, sp='mel'):
        for i, (w, p) in enumerate(((1, -.7), (1, .7), (.9, -.3))): rost(s.G[sp], [((start + j) * s.TAKT, 3.9 * s.S, s.ack[start + j][1][i + 1]) for j in range(antal)], v * w, p, eko, vokal)
    def slag(s, fil_, takt, slag, v, pan=0, eko=.4, lang=3, sp='slag', ljus=None):
        """Ett slag ur en ljudfil, från själva anslaget. lang = sekunder som får klinga"""
        x = klipp(fil_, lang, ljus); s.G[sp].lagg(x, s.tid(takt, slag) + R.normal(0, .003), v * (1 + R.normal(0, .06)), pan, eko)
    def virvel(s, takt, v, eko=.7):
        """Cymbalen som växer fram till en takt"""
        cy = fil('VSCO 1 Percussion/varMetal/Cymbals/susp/susp_hit_woodmall_roll_cresc.wav'); pk = int(np.argmax(np.convolve(np.abs(cy).mean(1), np.ones(2000) / 2000, 'same'))); s.G['slag'].lagg(cy * v, takt * s.TAKT - pk / SR, eko=eko)
    def kolla(s, text, start, namn=''):
        """Skriver ut långa toner som inte hör till ackordet, så att inget skaver av misstag. Nian och stora septiman är med flit"""
        for i, tk in enumerate(noter(text)):
            r, t, P = s.ack[(start + i) % s.N][2]
            for a, l, n in tk:
                d = (n - r) % 12
                if n % 12 not in P and l >= 1 and not (d == 2 or d == 11 and t in ('', 'maj7') or d == 10 and t == 'm'): print(f'  {namn} takt {start + i}: {n} mot {r}{t}, steg {d}, längd {l}')
    def skriv(s, NIVA, mappar, ir=None): print('ch:', s.ch()); skriv(s.G, NIVA, s.N, s.TAKT, mappar, ir)
KLIPP = {}
def klipp(p, lang=3, ljus=None):
    if (p, lang, ljus) not in KLIPP:
        x = fil(p); a = np.abs(x).max(1); st = max(0, int(np.argmax(a > .08)) - 40); x = x[st:st + int(lang * SR)].copy(); q = min(len(x), int(.25 * lang * SR)); x[-q:] *= np.linspace(1, 0, q)[:, None] ** 1.5
        if ljus: x = sosfilt(butter(1, ljus, 'low', fs=SR, output='sos'), x, axis=0)
        KLIPP[(p, lang, ljus)] = x
    return KLIPP[(p, lang, ljus)]
S_ = 'vcsl/Membranophones/Struck Membranophones/'; I_ = 'vcsl/Idiophones/Struck Idiophones/'
PUKA = 'Percussion/Timpani/Timpani2_Hit_v3_rr1_Sum.wav'; STOR = S_ + 'Bass Drum 1/BDrumNew_hit_v3_rr1_Sum.wav'; STORHARD = S_ + 'Bass Drum 1/BDrumNew_hit_v5_rr1_Sum.wav'
RAM, RAMD, RAML = (S_ + 'Frame Drum/HDrum' + q + '_rr1_Sum.wav' for q in ('L_Hit_v2', 'L_HitMuted_v2', 'S_Hit_v2')); BONGOH, BONGOL = (S_ + f'Bongos/Bongo{q}_Hit1_v2_rr1_Mid.wav' for q in 'HL'); TOM = S_ + 'Tom 2/Mallet/TomL_HitM_v3_rr1_Mid.wav'; TOMH = S_ + 'Tom 1/Mallet/TomH_HitM_v3_rr1_Mid.wav'
SKAK, SKAKU = (I_ + f'Shaker, Small/Mid_ShakerDouble_{q}_rr1.wav' for q in ('Down', 'Up')); VIRV = 'Percussion/Snare2-HitSN_v5_rr1_Sum.wav'; VIRVL = 'Percussion/Snare2-HitSN_v1_rr1_Sum.wav'; HATT = I_ + 'Hi-Hat Cymbal/HiHat_HitC_v2_rr1_Mid.wav'; HATTO = I_ + 'Hi-Hat Cymbal/HiHat_HitO_rr1_Mid.wav'
KLAPP = [I_ + f'Claps/Clap_rr{q}.wav' for q in (1, 2, 3, 4)]; KRASCH = 'VSCO 1 Percussion/varMetal/Cymbals/clash/crash_hit_ff_loose.wav'; TRI = 'Percussion/Triangle6-Hit_v1_rr1_Sum.wav'; SPEL_UPP = I_ + 'Mark Trees/Legacy/windchimes_slowAsc1.wav'; SPEL_NER = I_ + 'Mark Trees/Legacy/windchimes_slowDesc1.wav'
LOGH, LOGL = (I_ + f'Slit Drum/LogDrum{q}_MedM_v2_rr1_Sum.wav' for q in ('Hi', 'Lo')); TAMB = I_ + 'Tambourine 1/Tamb1_Hit_v1_rr1_Mid.wav'
