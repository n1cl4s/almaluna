"""Dimdjungeln, egen låt. Skriven i 58 slag i minuten, halva banans tempo (116), så varje takt i låten är två i spelet (bit: 8). 32 takter, e-moll.
Handtrummor och trä i dimman - flöjten ropar - rösten svarar - Urdjuret reser sig (horn, stråkar, trummor) - bara dimman kvar."""
import sys
from lat import *
L = Lat(58, 40, [('intro', 'Em Em D Em', .48, .56), ('flojt', 'Em G D Am C G D Em', .60, .68), ('rost', 'C D Em Bm C G/B Am D', .68, .86), ('topp', 'Em C G D/F# Em C Am B', 1.08, .98), ('vila', 'Em D C D', .54, .46)])
A = 'B4:.5 E5:.5 F#5:2 G5:.5 F#5:.5 | D5:3 B4:1 | A4:.5 D5:.5 E5:1.5 F#5:.5 D5:1 | E5:2 C5:1 A4:1 | E5:.5 G5:.5 B5:2 A5:.5 G5:.5 | B5:1.5 A5:.5 G5:2 | F#5:1.5 E5:.5 D5:2 | E5:3.5'
B = 'G4:2 C5:1 D5:1 | A4:1 D5:1 F#5:2 | G5:3 E5:1 | F#5:1.5 E5:.5 D5:2 | E5:2 G5:1 E5:1 | D5:3 B4:1 | C5:1 E5:1 A5:2 | F#5:3.5'
T = 'E5:.5 G5:.5 B5:2 E6:1 | E6:1.5 D6:.5 C6:1 G5:1 | B5:1 D6:2 B5:1 | A5:3 F#5:1 | G5:.5 B5:.5 E6:2 D6:1 | C6:1.5 B5:.5 G5:2 | A5:1 C6:1 E6:2 | D#6:2 B5:1.6'
W = 'B4:.5 E5:.5 F#5:3 | A5:1 F#5:1 D5:2 | G5:1 E5:3 | D5:3.5'
D = L.start
for n, t in (('flojt', A), ('rost', B), ('topp', T), ('vila', W)): L.kolla(t, D[n], n)
for b, d, k, bas, ack in L.takter():
    stor, luft = d == 'topp', d in ('intro', 'vila')
    for i, n in enumerate(ack[:3]):
        L.ton('matta', 'altfiol', n, b, 0, 4.12, (.24 if not stor else .28) * k, pan=(-.35, .1, .4)[i], eko=.6, ansats=1.0 if not stor else .3, slapp=1.2, ljus=2200 if luft else 3400 if not stor else None)
        if d in ('rost', 'topp'): L.ton('matta', 'fiol', n + (12 if stor else 0), b, 0, 4.1, (.12 if not stor else .22) * k, pan=(-.5, -.2, .3)[i], eko=.65, ansats=.6, slapp=.9, ljus=5200)
    if not stor: L.ton('matta', 'glas', ack[3], b, 0, 4.3, .10, pan=.3, eko=1.1)
    if stor: L.ton('matta', 'darr', ack[3] + 12, b, 0, 4, .09 * k, pan=-.4, eko=.7); [L.ton('matta', 'horn', n - 12, b, 0, 4, .34 * k, pan=p, eko=.7, ansats=.3, slapp=.7) for n, p in ((ack[0], .3), (ack[2], .15))]
    # trädet: balafon och marimba i sextondelar, ett mönster som haltar (3+3+2) i stället för att mala
    for q, i in ((0, 0), (3, 2), (6, 1), (8, 3), (11, 2), (14, 1)) if luft else ((0, 0), (2, 2), (3, 1), (6, 3), (8, 0), (10, 2), (11, 3), (14, 1)): L.ton('matta', 'marimba', ack[i] + (12 if stor and i > 1 else 0), b, q / 4, .7, (.30 if q in (0, 8) else .19) * (.6 + .45 * k), pan=-.3 if q % 2 else -.05, eko=.45)
    if d in ('flojt', 'rost', 'topp'): [L.ton('matta', 'balafon', ack[i] + 12, b, q / 4, .4, .10 * (.6 + .5 * k), pan=.5, eko=.5) for q, i in ((1, 1), (5, 2), (9, 3), (13, 2))]
    L.ton('bas', 'cello', bas if bas > 38 else bas + 12, b, 0, 4.05, .38 * k, pan=.2, eko=.45, ansats=.35)
    if d != 'intro' or b % 2: L.ton('bas', 'bas', bas - (12 if bas > 41 else 0), b, 0, 3.9, (.40 if stor else .26) * k, pan=.1, eko=.3)
    # handtrummorna: den djupa ramtrumman är hjärtat, bongon svarar
    if d != 'vila' or b % 2 == 0: L.slag(RAM, b, 0, .32 * k, 0, .6); L.slag(RAM, b, 1.5, .17 * k, 0, .6); L.slag(RAM, b, 2.5, .22 * k, 0, .6)
    if not luft or d == 'intro' and b > 1:
        for q, f, v in ((1, BONGOL, .14), (1.75, BONGOH, .09), (3, BONGOL, .15), (3.25, BONGOH, .08), (3.5, BONGOH, .11)): L.slag(f, b, q, v * k, .35, .45)
        for q in range(8): L.slag(SKAK if q % 2 == 0 else SKAKU, b, q / 2, (.045 if q % 2 else .028) * k, -.45, .35)
    if d in ('rost', 'topp') and b % 2: [L.slag(LOGL if q != 3.75 else LOGH, b, q, .12 * k, -.3, .5) for q in (2.25, 3.25, 3.75)]
    if stor: L.slag(TOM, b, 0, .26 * k, .1, .6); L.slag(TOM, b, 2.5, .15 * k, .1, .6); L.slag(TOMH, b, 3.5, .15 * k, -.1, .6); b % 4 == 0 and L.slag(PUKA, b, 0, .22, eko=.7)
L.mel('okarina', 'r:4 | r:1 B4:.5 E5:.5 F#5:2 | r:4 | r:1 G5:.5 F#5:.5 E5:2', 0, .22, eko=1.5, pan=.4)
L.mel('flojt', A, D['flojt'], .54, eko=.8, pan=-.1, ansats=.07); L.mel('okarina', 'r:4 | r:2 D5:.5 G5:.5 B5:1 | r:4 | r:2 E5:.5 C5:.5 A4:1 | r:4 | r:3 D5:.5 B4:.5 | r:4 | r:2 B4:.5 E5:.5 F#5:1', D['flojt'], .13, eko=1.7, pan=.55)
L.sang(B, D['rost'], .82, 'o'); L.mel('cello', B, D['rost'], .16, lager=-12, eko=.55, pan=.3, ansats=.2)
L.mel('fiolstark', T, D['topp'], .42, eko=.6, pan=-.25, ansats=.09, slapp=.30); L.mel('altfiol', T, D['topp'], .28, lager=-12, eko=.5, pan=.3, ansats=.1); L.sang(T, D['topp'], .74, 'a', lager=-12); L.mel('horn', T, D['topp'], .22, lager=-12, eko=.7, pan=.2, ansats=.12)
L.mel('okarina', W, D['vila'], .36, eko=1.1, pan=-.05); L.mel('flojt', W, D['vila'], .12, eko=1.2, pan=.3, ansats=.12)
L.virvel(D['topp'], .20); L.virvel(D['topp'] + 4, .09)
if __name__ == '__main__': L.skriv({'matta': .80, 'bas': 1.05, 'slag': 2.0, 'mel': 1.4}, sys.argv[1:], ir=sal(4.0))
