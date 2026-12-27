"""Frusna Månsjön, egen låt. 92 slag i minuten, 40 takter, g-moll. Månsjöns egen melodi, men i moll och som en skridskovals i trioler, spelad på is.
En speldosa under stjärnorna - valsen - rösten som blev kvar under isen - hela sjön dansar - stilla - speldosan igen."""
import sys
from lat import *
L = Lat(92, 43, [('intro', 'Gm Eb Gm Eb', .42, .50), ('vals', 'Gm Dm Eb Bb Cm Gm Eb D', .56, .66), ('rost', 'Eb F Bb Gm Cm Gm Eb D', .62, .82), ('topp', 'Gm Eb Bb F Gm Eb Cm D', 1.06, .98), ('vila', 'Eb Gm Eb D', .52, .46), ('slut', 'Gm Dm Eb Bb Cm Gm Eb D', .52, .44)])
A = 'D5:1 G5:1 A5:2 | A5:5/3 G5:1/3 F5:2 | Eb5:1 G5:1 Bb5:2 | Bb5:5/3 A5:1/3 F5:2 | Eb5:1 G5:1 C6:2 | Bb5:5/3 A5:1/3 G5:2 | G5:1 F5:1 Eb5:2 | D5:2 F#5:1.6'
B = 'Bb4:2 Eb5:2 | C5:3 A4:1 | D5:2 F5:2 | D5:3 Bb4:1 | C5:1 Eb5:1 G5:2 | D5:3 Bb4:1 | Eb5:5/3 D5:1/3 Bb4:2 | A4:2 D5:1.6'
T = 'D6:5/3 Bb5:1/3 G5:2 | Eb6:5/3 D6:1/3 Bb5:2 | F5:1 Bb5:1 D6:2 | C6:3 A5:1 | D6:2 G5:1 Bb5:1 | Eb6:2 Bb5:2 | C6:1 Eb6:1 C6:2 | A5:2 F#5:1.6'
W = 'G5:2 Bb5:2 | D5:1 G5:1 A5:2 | G5:3 Eb5:1 | D5:3.5'
D = L.start
for n, t in (('vals', A), ('rost', B), ('topp', T), ('vila', W)): L.kolla(t, D[n], n)
for b, d, k, bas, ack in L.takter():
    stor, luft = d == 'topp', d in ('intro', 'vila')
    for i, n in enumerate(ack[:3]):
        L.ton('matta', 'altfiol', n, b, 0, 4.15, (.22 if not stor else .28) * k, pan=(-.35, .1, .4)[i], eko=.65, ansats=.8 if not stor else .3, slapp=1.0, ljus=2600 if not stor else None)
        if d in ('rost', 'topp'): L.ton('matta', 'fiol', n + 12, b, 0, 4.1, (.10 if not stor else .22) * k, pan=(-.5, -.2, .3)[i], eko=.7, ansats=.5, slapp=.8, ljus=6000)
    # isen: vinglas som ligger kvar och sjunger
    L.ton('matta', 'glas', ack[3] + (12 if ack[3] < 70 else 0), b, 0, 4.4, .13 if not stor else .07, pan=.35, eko=1.2); b % 2 and L.ton('matta', 'glas', ack[2] + 12, b, 1.5, 3, .07, pan=-.5, eko=1.2)
    # valsen: ett-två-tre i varje halv takt, skären glider på tvåan och trean
    if not luft:
        for h in (0, 2):
            for q, n, v in ((0, (ack[0], ack[2])[h // 2], .24), (2 / 3, ack[1], .15), (4 / 3, ack[3], .17)): L.ton('matta', 'harpa', n + (12 if stor else 0), b, h + q, 1.4, v * (.6 + .5 * k), pan=.4 - q / 2, eko=.6)
            if d != 'slut': [L.ton('matta', 'pizz', n, b, h + q, .4, .13 * (.6 + .5 * k), pan=-.4, eko=.55) for q in (2 / 3, 4 / 3) for n in ack[1:3]]
        L.ton('bas', 'cellopizz', bas, b, 0, 1.6, .34 * (.6 + .5 * k), pan=.05, eko=.4); L.ton('bas', 'cellopizz', bas + (7 if bas < 44 else -5), b, 2, 1.4, .22 * (.6 + .5 * k), pan=.05, eko=.4)
    else:
        for q, n, v in ((0, ack[0], .22), (2 / 3, ack[2], .15), (5 / 3, ack[3], .16), (8 / 3, ack[1] + 12, .13)): L.ton('matta', 'harpa', n, b, q, 2.4, v, pan=-.4 + q / 4, eko=.85)
    L.ton('bas', 'cello', bas if bas > 38 else bas + 12, b, 0, 4.05, .32 * k, pan=.2, eko=.5, ansats=.4)
    if stor or b % 2 == 0: L.ton('bas', 'bas', bas - (12 if bas > 41 else 0), b, 0, 3.9, (.38 if stor else .22) * k, pan=.1, eko=.35)
    if stor: [L.ton('matta', 'horn', n - 12, b, 0, 4, .24 * k, pan=p, eko=.75, ansats=.35, slapp=.7) for n, p in ((ack[1], .3), (ack[2], .15))]; L.slag(PUKA, b, 0, .18 if b % 2 == 0 else .10, eko=.75); L.slag(TRI, b, 2, .04, .5, .8); L.slag(TAMB, b, 4 / 3, .03, -.3, .5); L.slag(TAMB, b, 10 / 3, .03, -.3, .5)
    if d in ('vals', 'rost', 'slut') and b % 4 == 3: [L.ton('mel', 'klockspel', n, b, q, 1, .045, pan=p, eko=1.1) for n, q, p in ((ack[1] + 24, 8 / 3, -.4), (ack[2] + 24, 3, .1), (ack[3] + 12, 10 / 3, .5))]
L.mel('handklocka', 'r:2 D5:1 G5:1 | Bb5:4 | r:2 D5:1 G5:1 | A5:1 G5:3', 0, .30, eko=1.1); L.mel('klockspel', 'r:2 D6:1 G6:1 | Bb6:4 | r:2 D6:1 G6:1 | A6:1 G6:3', 0, .05, eko=1.2)
L.mel('handklocka', A, D['vals'], .46, eko=.9); L.mel('klockspel', A, D['vals'], .07, lager=12, eko=1.0, pan=.2); L.mel('flojt', A.split('|', 4)[4], D['vals'] + 4, .20, eko=.8, pan=-.2, ansats=.09)
L.sang(B, D['rost'], .72, 'o', eko=1.3); L.mel('cello', B, D['rost'], .15, lager=-12, eko=.65, pan=.3, ansats=.25)
L.mel('fiolstark', T, D['topp'], .44, eko=.65, pan=-.25, ansats=.08, slapp=.30); L.mel('altfiol', T, D['topp'], .24, lager=-12, eko=.55, pan=.3, ansats=.1); L.sang(T, D['topp'], .56, 'a', lager=-12); L.mel('klockspel', T, D['topp'], .07, lager=12, eko=1.0); L.mel('handklocka', T, D['topp'], .20, eko=.9)
L.mel('okarina', W, D['vila'], .30, eko=1.1, pan=-.1); L.mel('handklocka', W, D['vila'], .16, eko=1.1, pan=.2)
L.mel('handklocka', A, D['slut'], .40, eko=1.0); L.mel('klockspel', A, D['slut'], .06, lager=12, eko=1.1, pan=.2); L.sang(A.split('|', 4)[4], D['slut'] + 4, .24, 'o', lager=-12, eko=1.6)
L.virvel(D['topp'], .13); L.slag(SPEL_NER, D['vila'], 0, .06, -.3, 1.2, 6)
if __name__ == '__main__': L.skriv({'matta': .85, 'bas': 1.05, 'slag': 1.8, 'mel': 1.35}, sys.argv[1:], ir=sal(5.0, .035))
