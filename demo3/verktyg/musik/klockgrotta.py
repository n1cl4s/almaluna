"""Klockgrottan, egen låt. 76 slag i minuten, 40 takter, a-moll som klockorna i banan.
En ensam klocka i mörkret - piano med mycket tystnad - en röst - kören när grottan lyser upp - bara klockorna - pianot igen. Börjar med samma steg uppåt som skogens och sjöns låtar."""
import sys
from orkester import *
BPM = 76; S = 60 / BPM; TAKT = 4 * S; N = 40; G = {k: Spar(N * TAKT) for k in ('matta', 'bas', 'slag', 'mel')}
def tid(takt, slag): return (takt * 4 + slag) * S % (N * TAKT)
def ton(sp, ins, midi, takt, slag, l, v=1, **k): spela(G[sp], ins, midi, tid(takt, slag), l * S, v, **k)
Am, Em, F, C, Dm, G_, E = (45, (57, 60, 64, 69)), (40, (55, 59, 64, 67)), (41, (57, 60, 65, 69)), (48, (55, 60, 64, 67)), (38, (57, 62, 65, 69)), (43, (55, 59, 62, 67)), (40, (57, 59, 64, 69))
VERS = [Am, Em, F, C, Dm, Am, F, G_]; ACK = [Am, Am, F, G_] + VERS + [F, C, G_, Am, F, C, Dm, G_] + [C, G_, Am, F, C, G_, F, E] + [Am, F, C, G_] + VERS; assert len(ACK) == N
A = [[(0, 1, 76), (1, 1, 81), (2, 2, 83)], [(0, 3, 79), (3, 1, 76)], [(0, 1, 72), (1, 1, 77), (2, 2, 81)], [(0, 3.5, 79)], [(0, 1, 77), (1, 1, 81), (2, 2, 86)], [(0, 3, 84), (3, 1, 83)], [(0, 2, 81), (2, 2, 76)], [(0, 3.5, 74)]]
B = [[(0, 3, 69), (3, 1, 72)], [(0, 3.5, 76)], [(0, 2, 74), (2, 2, 71)], [(0, 3.5, 72)], [(0, 2, 72), (2, 2, 77)], [(0, 3, 76), (3, 1, 79)], [(0, 2, 77), (2, 2, 74)], [(0, 3.5, 74)]]
T = [[(0, 2, 79), (2, 2, 84)], [(0, 3, 83), (3, 1, 79)], [(0, 1, 81), (1, 1, 84), (2, 2, 88)], [(0, 3, 84), (3, 1, 81)], [(0, 2, 88), (2, 1, 86), (3, 1, 84)], [(0, 3, 86), (3, 1, 83)], [(0, 2, 84), (2, 2, 81)], [(0, 2, 81), (2, 1.5, 83)]]
KR = [.4, .42, .46, .5] + [.55, .55, .58, .58, .62, .62, .58, .54] + [.6, .63, .66, .68, .74, .80, .86, .94] + [1.1, 1.1, 1.14, 1.12, 1.2, 1.16, 1.05, .9] + [.5, .48, .46, .46] + [.52, .54, .56, .58, .6, .58, .52, .44]
def del_(b): return 'intro' if b < 4 else 'vers' if b < 12 else 'rost' if b < 20 else 'topp' if b < 28 else 'vila' if b < 32 else 'slut'
for b, (bas, ack) in enumerate(ACK):
    d, k = del_(b), KR[b]; stor = d == 'topp'
    ton('matta', 'glas', ack[3], b, 0, 4.5, .15 * (.6 + .4 * k), pan=.3, eko=1.1); b % 2 and ton('matta', 'glas', ack[2] + 12, b, 1.5, 3, .07, pan=-.5, eko=1.1)
    if d in ('rost', 'topp', 'slut'):
        for i, n in enumerate(ack[:3]): ton('matta', 'altfiol', n, b, 0, 4.15, (.30 if d != 'slut' else .18) * k, pan=(-.35, .1, .4)[i], eko=.65, ansats=.7 if not stor else .3, slapp=1.0, ljus=2800 if not stor else None)
    if stor: [ton('matta', 'fiol', n + 12, b, 0, 4.1, .24 * k, pan=p, eko=.65, ansats=.4, slapp=.8, ljus=5200) for n, p in zip(ack[1:], (-.5, -.2, .3))]; [ton('matta', 'horn', n - 12, b, 0, 4, .28 * k, pan=p, eko=.75, ansats=.35, slapp=.7) for n, p in ((ack[1], .3), (ack[2], .15))]
    if d not in ('intro', 'vila'): ton('bas', 'cello', bas, b, 0, 4.05, .40 * k, pan=.2, eko=.5, ansats=.4)
    if d in ('rost', 'topp') or b % 2 == 0: ton('bas', 'bas', bas - (12 if bas > 41 else 0), b, 0, 3.9, (.44 if stor else .26) * k, pan=.1, eko=.35)
    if d in ('vers', 'slut'): [ton('matta', 'piano', n, b, q, 3, v * (.7 + .4 * k), pan=-.12, eko=.6, slapp=1.6, ljus=2200) for q, n, v in ((0, bas, .34), (0, bas + 12, .20), (1.5, ack[1], .17), (2.5, ack[2], .15))]
    if d in ('rost', 'topp'): [ton('matta', 'harpa' if stor else 'piano', ack[(0, 1, 2, 3, 2, 1, 2, 1)[q]] + (12 if stor else 0), b, q / 2, 1.6, (.24 if q % 4 == 0 else .16) * (.6 + .5 * k), pan=.4 - q / 10, eko=.65) for q in range(8)]
    # grottans klockor: glesa i mörkret, ringer på båda sidor när det lyser upp
    if d in ('intro', 'vila'): klocka(G['mel'], (69, 76, 69, 74)[b % 4] - (0 if b % 2 else 12), tid(b, 0), .60, -.3, 1.2, 7); klocka(G['mel'], (76, 72, 79, 74)[b % 4], tid(b, 2.5), .30, .5, 1.3)
    elif stor: [klocka(G['mel'], ack[(3, 1, 2, 1)[q]] + 12, tid(b, q), (.32, .16, .22, .16)[q] * k, (-.6, .6)[q % 2], 1.1, 4) for q in range(4)]
    elif b % 2 == 1: klocka(G['matta'], ack[3], tid(b, 3), .26, .5 if b % 4 == 1 else -.5, 1.4)
    if b % 4 == 2: [ton('mel', 'klockspel', n, b, q, 1, .05, pan=p, eko=1.1) for n, q, p in ((ack[3] + 24, 3, .5), (ack[2] + 24, 3.5, -.4))]
def melodi(ins, delen, start, v, lager=0, **k):
    for i, tk in enumerate(delen):
        for a, l, n in tk: ton('mel', ins, n + lager, start + i, a, l * 1.04, v * (.85 + .25 * KR[start + i]) * (1.06 if a == 0 else 1), **k)
def sang(delen, start, v, vokal, lager=0, pan=0, eko=.95):
    fras = [((start + i) * TAKT + a * S, l * S, n + lager) for i, tk in enumerate(delen) for a, l, n in tk]; m = sum(len(tk) for tk in delen[:4])
    for h in (fras[:m], fras[m:]): rost(G['mel'], h, v, pan, eko, vokal)
melodi('piano', A, 4, .60, eko=.75, slapp=2.2); sang(B, 12, .60, 'o'); melodi('cello', B, 12, .15, lager=-12, eko=.6, pan=.3, ansats=.25)
sang(T, 20, .80, 'a', lager=-12); melodi('fiolstark', T, 20, .40, eko=.65, pan=-.25, ansats=.09, slapp=.35)
# kören: varje stämma följer ackorden
for i, (v, p) in enumerate(((.42, -.7), (.42, .7), (.38, -.3))): sang([[(0, 3.9, ACK[20 + j][1][i + 1])] for j in range(8)], 20, v, 'a', pan=p, eko=1.2)
melodi('piano', A, 32, .50, eko=.85, slapp=2.4); rost(G['mel'], [((36 + i) * TAKT + a * S, l * S, n - 12) for i, tk in enumerate(A[4:]) for a, l, n in tk], .26, 0, 1.4, 'o')
cy = fil('VSCO 1 Percussion/varMetal/Cymbals/susp/susp_hit_woodmall_roll_cresc.wav'); pk = int(np.argmax(np.convolve(np.abs(cy).mean(1), np.ones(2000) / 2000, 'same'))); pu = fil('Percussion/Timpani/Timpani2_Hit_v3_rr1_Sum.wav')[:SR * 3]
G['slag'].lagg(cy * .20, 20 * TAKT - pk / SR, eko=.8)
for b in range(20, 28): G['slag'].lagg(pu * (.20 if b % 4 == 0 else .12), tid(b, 0), eko=.8)
if __name__ == '__main__': skriv(G, {'matta': .85, 'bas': 1.1, 'slag': 3.2, 'mel': 1.3}, N, TAKT, sys.argv[1:], ir=sal(5.6, .045))
