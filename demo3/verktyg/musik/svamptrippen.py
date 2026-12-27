"""Svamptrippen, egen låt. 92 slag i minuten, 40 takter, e-moll som glider åt sidan (ljusa A, och F som inte borde vara där). Gungar i trioler.
Kalimba och fagott på tå - klarinetten slingrar sig - en röst långt inne i skogen - alla svampar lyser - allt svävar - klarinetten igen. Mjuk och lite tokig, aldrig läskig."""
import sys
from lat import *
L = Lat(92, 40, [('intro', 'Em A Em A', .46, .54), ('klar', 'Em A C G Em A C B', .58, .66), ('rost', 'Am Em F C Am Em F B', .58, .72), ('topp', 'C G A Em C G/B Am B', 1.0, .96), ('vila', 'Em F Em F', .50, .46), ('slut', 'Em A C G Em A C B', .54, .46)])
A = 'B4:1 E5:1 F#5:2 | E5:4/3 C#5:2/3 A4:2 | G4:1 C5:1 E5:2 | D5:3 B4:1 | B4:1 E5:1 G5:2 | A5:4/3 G5:2/3 E5:2 | G5:1 E5:1 C5:2 | D#5:2 F#5:1.6'
B = 'C5:2 E5:2 | B4:3 G4:1 | A4:1 C5:1 F5:2 | E5:3 D5:1 | A5:2 E5:1 C5:1 | B4:1 E5:1 G5:2 | F5:4/3 E5:2/3 C5:2 | B4:2 D#5:1.6'
T = 'E5:1 G5:1 C6:2 | B5:3 G5:1 | A5:1 C#6:1 E6:2 | B5:3 G5:1 | C6:2 G5:1 E5:1 | D6:3 B5:1 | C6:1 A5:1 E5:2 | F#5:2 B5:1.6'
W = 'E5:1 F#5:1 B5:2 | A5:3 C5:1 | B4:1 E5:1 G5:2 | F5:3.5'
D = L.start
for n, t in (('klar', A), ('rost', B), ('topp', T), ('vila', W)): L.kolla(t, D[n], n)
for b, d, k, bas, ack in L.takter():
    stor, luft = d == 'topp', d == 'vila'
    for i, n in enumerate(ack[:3]):
        L.ton('matta', 'altfiol', n, b, 0, 4.15, (.22 if not stor else .26) * k, pan=(-.35, .1, .4)[i], eko=.6, ansats=.7 if not stor else .3, slapp=1.0, ljus=2600 if not stor else 5000)
        if stor: L.ton('matta', 'fiol', n + 12, b, 0, 4.1, .20 * k, pan=(-.5, -.2, .3)[i], eko=.65, ansats=.4, slapp=.8, ljus=5200)
    if not stor: L.ton('matta', 'glas', ack[3], b, 0, 4.4, .11, pan=.3, eko=1.1)
    if stor: [L.ton('matta', 'horn', n - 12, b, 0, 4, .24 * k, pan=p, eko=.7, ansats=.35, slapp=.7) for n, p in ((ack[1], .3), (ack[2], .15))]
    # vibrafonen ligger och skimrar
    L.ton('matta', 'vibra', ack[1], b, 0, 3.6, .15 * (.6 + .5 * k), pan=-.3, eko=.8); L.ton('matta', 'vibra', ack[3], b, 2 / 3, 3, .12 * (.6 + .5 * k), pan=.35, eko=.8)
    # gunget: kalimba och marimba i trioler, med luckor
    if not luft:
        for q, i, v in ((0, 0, .30), (2, 2, .17), (3, 3, .22), (5, 1, .15), (6, 2, .26), (8, 3, .17), (9, 1, .20), (11, 2, .14)): L.ton('matta', 'kalimba' if d != 'topp' else 'marimba', ack[i] + (12 if stor and i > 1 else 0), b, q / 3, .8, v * (.65 + .4 * k), pan=.45 if q % 2 else .1, eko=.45)
        if d != 'intro' or b % 2: [L.ton('matta', 'pizz', n, b, q, .4, .15 * (.6 + .5 * k), pan=-.4, eko=.5) for q in (1, 3) for n in ack[1:3]]
        # fagotten går på tå
        for q, n, l, v in ((0, bas, .7, .30), (5 / 3, bas, .3, .15), (2, bas + (7 if (bas + 7) % 12 in L.ack[b][2][2] else 12), .7, .23)): L.ton('bas', 'fagott', n if n > 36 else n + 12, b, q, l, v * (.7 + .4 * k), pan=.2, eko=.4)
        L.ton('bas', 'cellopizz', bas, b, 0, 1.6, .34 * (.7 + .4 * k), pan=.05, eko=.35)
    L.ton('bas', 'cello', bas if bas > 38 else bas + 12, b, 0, 4.05, (.22 if not stor else .36) * k, pan=.2, eko=.5, ansats=.45, ljus=1800 if not stor else None)
    if stor or luft: L.ton('bas', 'bas', bas - (12 if bas > 41 else 0), b, 0, 3.9, (.38 if stor else .22) * k, pan=.1, eko=.3)
    if d in ('klar', 'rost', 'topp'):
        L.slag(LOGL, b, 0, .16 * k, -.2, .5); L.slag(LOGH, b, 5 / 3, .09 * k, .2, .5); L.slag(LOGH, b, 3, .11 * k, .2, .5); L.slag(SKAK, b, 1, .05 * k, .4, .4); L.slag(SKAKU, b, 8 / 3, .03 * k, .4, .4)
    if stor: L.slag(RAM, b, 0, .26 * k, 0, .6); L.slag(RAM, b, 8 / 3, .12 * k, 0, .6)
    if b % 4 == 3: [L.ton('mel', 'klockspel', n, b, q, 1, .045, pan=p, eko=1.1) for n, q, p in ((ack[3] + 12, 7 / 3, .5), (ack[2] + 24, 8 / 3, -.4), (ack[1] + 24, 10 / 3, .2))]
L.mel('kalimba', 'r:2 B5:1 F#5:1 | r:1 E5:3 | r:2 B5:1 G5:1 | r:1 A5:1 E5:2', 0, .34, eko=.8)
L.mel('klarinett', A, D['klar'], .46, eko=.65, pan=-.1); L.mel('kalimba', A, D['klar'], .20, lager=12, eko=.7, pan=.2)
L.sang(B, D['rost'], .70, 'o'); L.mel('flojt', B, D['rost'], .18, eko=.75, pan=.25, ansats=.1); L.mel('vibra', B, D['rost'], .16, eko=.8, pan=-.2)
L.mel('fiolstark', T, D['topp'], .40, eko=.6, pan=-.25, ansats=.09, slapp=.30); L.mel('klarinett', T, D['topp'], .30, lager=-12, eko=.55, pan=.2); L.sang(T, D['topp'], .62, 'a', lager=-12); L.mel('klockspel', T, D['topp'], .06, lager=12, eko=.9)
L.mel('vibra', W, D['vila'], .26, eko=1.0); L.mel('okarina', W, D['vila'], .22, eko=1.0, pan=.1, ansats=.1)
L.mel('klarinett', A, D['slut'], .34, eko=.75, pan=-.1); L.mel('kalimba', A, D['slut'], .26, lager=12, eko=.8, pan=.2)
L.virvel(D['topp'], .13); L.slag(SPEL_NER, D['vila'], 0, .06, .3, 1.1, 6); L.slag(SPEL_UPP, D['klar'] - 1, 1, .04, -.3, 1.0, 5)
if __name__ == '__main__': L.skriv({'matta': .85, 'bas': 1.1, 'slag': 2.4, 'mel': 1.35}, sys.argv[1:], ir=sal(4.2))
