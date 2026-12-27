"""Den lysande skogen, egen låt. 70 slag i minuten, 40 takter som går runt. Skriver fyra spår (matta, bas, slag, mel), samma grupper som i src/ljud.js."""
import sys, numpy as np, soundfile as sf
from orkester import *
BPM = 70; S = 60 / BPM; TAKT = 4 * S; N = 40; SEK = N * TAKT
G = {k: Spar(SEK) for k in ('matta', 'bas', 'slag', 'mel')}
def ton(sp, ins, midi, takt, slag, l, v=1, **k): spela(G[sp], ins, midi, (takt * 4 + slag) * S % SEK, l * S, v, **k)
# ackorden: (baston, tonerna i mellanläget)
Am9, F7, CE, Gs, Dm9, Em = (45, (60, 64, 67, 71)), (41, (57, 60, 64, 69)), (40, (60, 64, 67, 72)), (43, (59, 62, 67, 69)), (38, (60, 65, 69, 76)), (40, (59, 62, 64, 67))
F, G_, Am, C, GB, E_ = (41, (60, 65, 69, 72)), (43, (59, 62, 67, 71)), (45, (60, 64, 69, 72)), (36, (60, 64, 67, 72)), (47, (59, 62, 67, 71)), (40, (59, 64, 68, 71))
VERS = [Am9, F7, CE, Gs, Am9, F7, Dm9, Em]; SANG = [F, G_, Em, Am, F, G_, C, GB]; TOPP = [F, CE, G_, Am, F, C, Dm9, E_]; VILA = [Am, F7, C, Gs]
ACK = [Am9, F7, Am9, F7] + VERS + SANG + TOPP + VILA + VERS; assert len(ACK) == N
A = [[(0, 1.5, 76), (1.5, .5, 81), (2, 2, 83)], [(0, 1.5, 84), (1.5, .5, 81), (2, 2, 76)], [(0, 1.5, 79), (1.5, .5, 76), (2, 1, 74), (3, 1, 76)], [(0, 3, 74), (3, .5, 71), (3.5, .5, 74)],
     [(0, 1.5, 76), (1.5, .5, 81), (2, 1, 83), (3, 1, 88)], [(0, 1.5, 86), (1.5, .5, 84), (2, 2, 81)], [(0, 1, 77), (1, 1, 81), (2, 1.5, 76), (3.5, .5, 74)], [(0, 4, 76)]]
B = [[(0, 2, 69), (2, 1, 72), (3, 1, 74)], [(0, 3, 74), (3, 1, 71)], [(0, 1.5, 71), (1.5, .5, 74), (2, 2, 79)], [(0, 3, 76), (3, 1, 74)], [(0, 2, 72), (2, 1, 77), (3, 1, 76)], [(0, 1.5, 74), (1.5, .5, 76), (2, 2, 79)], [(0, 3, 76), (3, 1, 72)], [(0, 3.4, 74)]]
T = [[(0, 1.5, 81), (1.5, .5, 84), (2, 2, 89)], [(0, 3, 88), (3, 1, 84)], [(0, 1.5, 86), (1.5, .5, 88), (2, 2, 83)], [(0, 3, 84), (3, 1, 88)], [(0, 2, 89), (2, 1, 88), (3, 1, 84)], [(0, 3, 88), (3, 1, 86)], [(0, 1.5, 89), (1.5, .5, 88), (2, 1, 86), (3, 1, 81)], [(0, 2, 83), (2, 1.6, 80)]]
D = [[(0, 1, 76), (1, 1, 81), (2, 2, 84)], [(0, 1.5, 81), (1.5, .5, 79), (2, 2, 76)], [(0, 1, 79), (1, 1, 84), (2, 2, 86)], [(0, 3.5, 83)]]
# hur stark varje takt är, så att allt sväller och sjunker tillsammans
KR = [.45, .5, .55, .6] + [.6, .62, .64, .66, .68, .7, .68, .62] + [.70, .74, .78, .80, .84, .88, .92, .96] + [1.05, 1.05, 1.08, 1.1, 1.15, 1.12, 1.0, .85] + [.55, .52, .52, .5] + [.55, .58, .6, .62, .64, .62, .56, .48]
def del_(b): return 'intro' if b < 4 else 'vers' if b < 12 else 'sang' if b < 20 else 'topp' if b < 28 else 'vila' if b < 32 else 'slut'
for b, (bas, ack) in enumerate(ACK):
    d, k = del_(b), KR[b]; stor = d == 'topp'
    # mattan: stråkar som andas, och vinglasen i de tysta delarna
    for i, n in enumerate(ack[:3]):
        ton('matta', 'altfiol', n - (0 if n < 68 else 12), b, 0, 4.15, .30 * k, pan=(-.35, .1, .4)[i], eko=.5, ansats=.55 if not stor else .25, slapp=.9, ljus=3800 if not stor else None)
        if d in ('sang', 'topp'): ton('matta', 'fiol', n + (12 if stor else 0), b, 0, 4.1, (.17 if not stor else .22) * k, pan=(-.5, -.2, .3)[i], eko=.6, ansats=.5, slapp=.8, ljus=5200)
    if d in ('intro', 'vila', 'slut', 'vers'): ton('matta', 'glas', ack[3] + (12 if ack[3] < 69 else 0), b, 0, 4.4, .11, pan=.25, eko=.9)
    if stor: ton('matta', 'darr', ack[3] + 12, b, 0, 4, .10 * k, pan=-.4, eko=.7); [ton('matta', 'horn', n - 12, b, 0, 4, .30 * k, pan=p, eko=.7, ansats=.35, slapp=.7) for n, p in ((ack[0], .3), (ack[2], .15))]
    # basen
    ton('bas', 'cello', bas + (12 if bas < 41 else 0), b, 0, 4.05, .42 * k, pan=.22, eko=.4, ansats=.3)
    if d in ('sang', 'topp', 'slut') or b % 2 == 0: ton('bas', 'bas', bas - (12 if bas > 43 else 0), b, 0, 3.9, (.40 if d in ('sang', 'topp') else .24) * k, pan=.1, eko=.25)
    # pianots vänsterhand och harpan: brutna ackord som rör sig hela tiden
    vag = [bas, bas + 7, ack[0], ack[1], ack[2], ack[1], ack[0], bas + 12]
    if d in ('intro', 'vers', 'vila', 'slut'): [ton('matta', 'piano', n, b, q * .5, 1.6, (.30 if q == 0 else .20) * (.75 + .4 * k), pan=-.12, eko=.42, slapp=.9, ljus=2600) for q, n in enumerate(vag)]
    upp = [ack[0], ack[1], ack[2], ack[3], ack[1] + 12, ack[3], ack[2], ack[1]]
    if d != 'intro':
        steg = 8 if d != 'topp' else 16
        for q in range(steg): n = upp[q % 8] + (12 if stor and q % 16 >= 8 else 0); ton('mel' if d == 'vila' else 'matta', 'harpa', n, b, q * 4 / steg, 1.2, (.20 if q % 4 else .28) * (.6 + .5 * k), pan=.45 - .25 * (q % 8) / 7, eko=.5)
    # klockspelet glittrar till som en lysmask
    if b % 2 == 1 and d != 'intro': [ton('mel', 'klockspel', n + 24, b, q, 1, v, pan=p, eko=.9) for n, q, v, p in ((ack[2], 2.5, .055, .5), (ack[3], 3, .045, -.4))]
def melodi(ins, delen, start, v, sp='mel', lager=0, **k):
    for i, tk in enumerate(delen):
        for (a, l, n) in tk: ton(sp, ins, n + lager, start + i, a, l * 1.04, v * (.85 + .25 * KR[start + i]) * (1.06 if a == 0 else 1), **k)
melodi('piano', [[(0, 3, 76)], [(0, 3, 72)], [(0, 2, 76), (2, 2, 71)], [(0, 3.5, 72)]], 0, .50, eko=.55, slapp=1.4)
melodi('piano', A, 4, .62, eko=.5, slapp=1.2); melodi('flojt', A[4:], 8, .16, eko=.6, pan=-.2, ansats=.09)
def sang(delen, start, v, vokal, lager=0, pan=0):
    fras = []
    for i, tk in enumerate(delen): fras += [((start + i) * TAKT + a * S, l * S, n + lager) for a, l, n in tk]
    for h in (fras[:len(fras)//2 + 1], fras[len(fras)//2 + 1:]): rost(G['mel'], h, v, pan, .85, vokal)
sang(B, 12, .92, 'o'); melodi('cello', B, 12, .16, lager=-12, eko=.5, pan=.3, ansats=.2)
melodi('fiolstark', T, 20, .34, eko=.55, pan=-.25, ansats=.09, slapp=.30); melodi('altfiol', T, 20, .22, lager=-12, eko=.5, pan=.3, ansats=.1); sang(T, 20, .62, 'a', lager=-12)
melodi('okarina', D, 28, .30, eko=.75, pan=-.1); melodi('oboe', A[:7], 32, .26, eko=.6, pan=.15, ansats=.08); melodi('piano', [[(0, 1, 76)], [(0, 1, 72)], [(0, 1, 79)], [(0, 1, 74)], [(0, 1, 76)], [(0, 1, 72)], [(0, 1, 77)], [(0, 3.5, 76)]], 32, .34, eko=.6, slapp=1.3)
# slagen: bara en pukvirvel och en cymbal som lyfter in i höjdpunkten, och mjuka hjärtslag under den
def fil(p): x, sr = sf.read(f'{PROV}/vsco/{p}', always_2d=True); x = np.repeat(x[:, :1], 2, 1) if x.shape[1] < 2 else x[:, :2]; return resample_poly(x, SR // 100, sr // 100, axis=0) / np.abs(x).max()
cy = fil('VSCO 1 Percussion/varMetal/Cymbals/susp/susp_hit_woodmall_roll_cresc.wav'); pk = int(np.argmax(np.convolve(np.abs(cy).mean(1), np.ones(2000) / 2000, 'same'))); G['slag'].lagg(cy * .20, 20 * TAKT - pk / SR, eko=.6); G['slag'].lagg(cy * .11, 24 * TAKT - pk / SR, eko=.6)
for b in range(20, 28): [G['slag'].lagg(p * v, (b * 4 + q) * S, eko=.7) for p in [fil('Percussion/Timpani/Timpani2_Hit_v3_rr1_Sum.wav')[:SR * 3]] for q, v in ((0, .17), (2.5, .07))]
if __name__ == '__main__':
    ut = sys.argv[1]; ir = sal(); NIVA = {'matta': .60, 'bas': .95, 'slag': 2.6, 'mel': 1.55}; M = {k: klinga(s, ir, 1.0) * NIVA[k] for k, s in G.items()}; hp = butter(2, 32, 'high', fs=SR, output='sos')
    for k in M: y = np.vstack([M[k][-SR:], M[k]]); M[k] = sosfilt(hp, y, axis=0)[SR:]
    allt = sum(M.values()); g = 10 ** (-21 / 20) / np.sqrt((allt ** 2).mean()); g = min(g, .89 / np.abs(allt).max()); print('topp', np.abs(allt).max(), {k: round(20 * np.log10(np.sqrt((v ** 2).mean()) * g + 1e-9), 1) for k, v in M.items()})
    for k, v in M.items(): sf.write(f'{ut}/{k}.wav', v * g, SR, subtype='PCM_16')
    sf.write(f'{ut}/allt.wav', allt * g, SR, subtype='PCM_16')
    # spelet hämtar låten i bitar om fyra takter: g = matta, bas och slag, m = melodin. Lite extra i båda ändar, så att bitarna kan tonas ihop
    if len(sys.argv) > 2:
        import subprocess, os; mal = sys.argv[2]; os.makedirs(mal, exist_ok=True); L4 = 4 * TAKT; KANT = .15
        for namn, y in (('g', M['matta'] + M['bas'] + M['slag']), ('m', M['mel'])):
            for c in range(N // 4):
                i = (int(round((c * L4 - KANT) * SR)) + np.arange(int(round((L4 + 2 * KANT) * SR)))) % len(y); sf.write('/tmp/bit.wav', y[i] * g, SR, subtype='PCM_16'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/bit.wav', '-c:a', 'aac', '-b:a', '88k', '-movflags', '+faststart', '-map_metadata', '-1', f'{mal}/{c}{namn}.m4a'], check=True)
