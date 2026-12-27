"""Månsjön, egen låt. 76 slag i minuten (hälften av banans gamla tempo), 40 takter som går runt.
Vattenytan (harpan droppar) - under ytan (sången långt borta) - upp genom ytan (hela orkestern) - lugnt vatten. De tre första tonerna är samma steg uppåt som i skogens låt."""
import sys
from orkester import *
BPM = 76; S = 60 / BPM; TAKT = 4 * S; N = 40
G = {k: Spar(N * TAKT) for k in ('matta', 'bas', 'slag', 'mel')}
def ton(sp, ins, midi, takt, slag, l, v=1, **k): spela(G[sp], ins, midi, (takt * 4 + slag) * S % (N * TAKT), l * S, v, **k)
F, CE, Dm, Bb, FA, Gm, Cs, C, Am = (41, (60, 65, 69, 79)), (40, (60, 67, 72, 76)), (38, (57, 65, 69, 72)), (46, (58, 62, 65, 69)), (45, (60, 65, 69, 72)), (43, (58, 62, 65, 70)), (36, (60, 65, 67, 72)), (36, (60, 64, 67, 72)), (45, (57, 60, 64, 72))
YTA = [F, CE, Dm, Bb, FA, Bb, Gm, Cs]; UNDER = [Dm, Bb, F, C, Gm, Dm, Bb, C]; UPP = [Bb, C, Am, Dm, Bb, FA, Gm, C]
ACK = [F, Dm, F, Bb] + YTA + UNDER + UPP + [F, Bb, Dm, C] + YTA[:7] + [C]; assert len(ACK) == N
A = [[(0, 1, 72), (1, 1, 77), (2, 2, 79)], [(0, 1.5, 79), (1.5, .5, 77), (2, 2, 76)], [(0, 1, 74), (1, 1, 77), (2, 2, 81)], [(0, 3, 77), (3, 1, 74)], [(0, 1, 72), (1, 1, 77), (2, 1, 79), (3, 1, 84)], [(0, 1.5, 82), (1.5, .5, 81), (2, 2, 77)], [(0, 1, 79), (1, 1, 77), (2, 2, 74)], [(0, 3.6, 72)]]
B = [[(0, 2, 69), (2, 2, 74)], [(0, 3, 77), (3, 1, 74)], [(0, 1.5, 72), (1.5, .5, 74), (2, 2, 69)], [(0, 3.6, 67)], [(0, 2, 70), (2, 2, 74)], [(0, 3, 77), (3, 1, 76)], [(0, 2, 74), (2, 1, 72), (3, 1, 70)], [(0, 3.5, 72)]]
T = [[(0, 1, 77), (1, 1, 82), (2, 2, 86)], [(0, 1.5, 84), (1.5, .5, 86), (2, 2, 79)], [(0, 3, 88), (3, 1, 84)], [(0, 1.5, 86), (1.5, .5, 84), (2, 2, 81)], [(0, 2, 89), (2, 1, 86), (3, 1, 82)], [(0, 3, 84), (3, 1, 81)], [(0, 1.5, 82), (1.5, .5, 84), (2, 2, 86)], [(0, 2, 88), (2, 1.6, 84)]]
V = [[(0, 1, 72), (1, 1, 77), (2, 2, 81)], [(0, 3, 77), (3, 1, 74)], [(0, 1, 74), (1, 1, 77), (2, 2, 76)], [(0, 3.5, 72)]]
KR = [.45, .48, .52, .56] + [.6, .62, .65, .66, .70, .70, .66, .58] + [.52, .55, .58, .60, .66, .74, .82, .92] + [1.1, 1.1, 1.12, 1.12, 1.18, 1.12, 1.0, .85] + [.54, .52, .50, .50] + [.55, .58, .62, .64, .66, .62, .55, .47]
def del_(b): return 'intro' if b < 4 else 'yta' if b < 12 else 'under' if b < 20 else 'upp' if b < 28 else 'vila' if b < 32 else 'slut'
VAG = [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1]   # harpan går i trioler, som små vågor
for b, (bas, ack) in enumerate(ACK):
    d, k = del_(b), KR[b]; stor, djup = d == 'upp', d == 'under'
    for i, n in enumerate(ack[:3]):
        ton('matta', 'altfiol', n, b, 0, 4.15, .28 * k, pan=(-.35, .1, .4)[i], eko=.6, ansats=.6 if not stor else .25, slapp=1.0, ljus=1500 if djup else 3600 if not stor else None)
        if d in ('upp', 'slut'): ton('matta', 'fiol', n + (12 if stor else 0), b, 0, 4.1, (.23 if stor else .12) * k, pan=(-.5, -.2, .3)[i], eko=.6, ansats=.5, slapp=.8, ljus=5200)
    if not stor: ton('matta', 'glas', ack[3], b, 0, 4.4, .13 if djup else .09, pan=.25, eko=1.0); djup and ton('matta', 'glas', ack[1] + 12, b, 2, 3, .07, pan=-.5, eko=1.0)
    if stor: ton('matta', 'darr', ack[3] + 12, b, 0, 4, .10 * k, pan=-.4, eko=.7); [ton('matta', 'horn', n - 12, b, 0, 4, .32 * k, pan=p, eko=.7, ansats=.35, slapp=.7) for n, p in ((ack[0], .3), (ack[2], .15))]
    ton('bas', 'cello', bas, b, 0, 4.05, (.50 if djup else .40) * k, pan=.22, eko=.45, ansats=.35, ljus=1100 if djup else None)
    if d in ('under', 'upp') or b % 2 == 0: ton('bas', 'bas', bas - (12 if bas > 41 else 0), b, 0, 3.9, (.44 if d in ('under', 'upp') else .22) * k, pan=.1, eko=.3)
    if d in ('intro', 'vila'):   # droppar, glesa och ojämna
        for q, n, v in ((0, bas + 12, .34), (1, ack[1], .24), (1.5, ack[2], .22), (2.5, ack[3], .26), (3.25, ack[2] + 12, .14)): ton('matta', 'harpa', n, b, q, 2.5, v * 1.5, pan=-.4 + .22 * q, eko=.8)
    else:
        for q in range(12): n = ack[VAG[q]] + (12 if (stor and q >= 6) or (d == 'slut' and 3 <= q <= 8) else 0); ton('matta', 'harpa', n, b, q / 3, 1.3, (.24 if q % 3 == 0 else .15) * (.55 + .5 * k), pan=.5 - q / 14, eko=.55, ljus=1800 if djup else None)
    if d in ('yta', 'slut', 'upp'): [ton('matta', 'piano', n, b, q, 2, v * (.6 + .4 * k), pan=-.12, eko=.45, slapp=1.0, ljus=2400) for q, n, v in ((0, bas, .32), (0, bas + 12, .20), (2, ack[0], .17))]
    if b % 2 == 1 and not djup: [ton('mel', 'klockspel', n + 24 if n < 74 else n + 12, b, q, 1, v, pan=p, eko=1.0) for n, q, v, p in ((ack[2], 2.67, .045, .5), (ack[1], 3.33, .04, -.4))]
def melodi(ins, delen, start, v, lager=0, **k):
    for i, tk in enumerate(delen):
        for a, l, n in tk: ton('mel', ins, n + lager, start + i, a, l * 1.04, v * (.85 + .25 * KR[start + i]) * (1.06 if a == 0 else 1), **k)
def sang(delen, start, v, vokal, lager=0, pan=0, eko=.85, spar=None):
    fras = [((start + i) * TAKT + a * S, l * S, n + lager) for i, tk in enumerate(delen) for a, l, n in tk]; m = sum(len(tk) for tk in delen[:4])
    for h in (fras[:m], fras[m:]): rost(spar or G['mel'], h, v, pan, eko, vokal) if h else None
melodi('harpa', A, 4, .44, eko=.6, slapp=1.8); melodi('flojt', A[2:], 6, .20, eko=.65, pan=-.2, ansats=.09)
# under ytan: sången för sig, nästan bara eko och utan det ljusa, så att den låter långt borta. Ljusnar när de närmar sig ytan
langt = Spar(N * TAKT); sang(B[:4], 12, .40, 'o', eko=1.9, spar=langt); langt.torr = sosfilt(butter(1, 900, 'low', fs=SR, output='sos'), langt.torr, axis=0) * .55; langt.vat = sosfilt(butter(1, 1300, 'low', fs=SR, output='sos'), langt.vat, axis=0)
narmare = Spar(N * TAKT); sang(B[4:], 16, .52, 'o', eko=1.4, spar=narmare); narmare.torr = sosfilt(butter(1, 2600, 'low', fs=SR, output='sos'), narmare.torr, axis=0) * .8
for q in (langt, narmare): G['mel'].torr += q.torr; G['mel'].vat += q.vat
melodi('cello', B, 12, .17, lager=-12, eko=.7, pan=.3, ansats=.25, ljus=1600)
melodi('fiolstark', T, 20, .56, eko=.55, pan=-.25, ansats=.09, slapp=.30); melodi('altfiol', T, 20, .34, lager=-12, eko=.5, pan=.3, ansats=.1); sang(T, 20, .85, 'a', lager=-12)
melodi('okarina', V, 28, .36, eko=.85, pan=-.1); sang(A, 32, .46, 'o', eko=1.0); melodi('harpa', A, 32, .34, eko=.7, slapp=1.8); melodi('oboe', A[4:7], 36, .13, eko=.7, pan=.2, ansats=.09)
# upp genom ytan: cymbalen växer fram till takt 20, och pukan slår när de bryter igenom
cy = fil('VSCO 1 Percussion/varMetal/Cymbals/susp/susp_hit_woodmall_roll_cresc.wav'); pk = int(np.argmax(np.convolve(np.abs(cy).mean(1), np.ones(2000) / 2000, 'same'))); pu = fil('Percussion/Timpani/Timpani2_Hit_v3_rr1_Sum.wav')[:SR * 3]
for b, v in ((20, .24), (24, .11)): G['slag'].lagg(cy * v, b * TAKT - pk / SR, eko=.7)
for b in range(20, 28): [G['slag'].lagg(pu * v, (b * 4 + q) * S, eko=.7) for q, v in ((0, .20 if b == 20 else .15), (2.67, .06))]
if __name__ == '__main__': skriv(G, {'matta': .84, 'bas': 1.15, 'slag': 3.4, 'mel': 1.5}, N, TAKT, sys.argv[1:], ir=sal(4.4))
