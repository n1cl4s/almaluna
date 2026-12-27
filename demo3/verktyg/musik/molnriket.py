"""Molnriket, egen låt. 104 slag i minuten, 48 takter, G-dur. Harpan är vinden, flöjten är flickorna.
Stjärnklar natt (harpa) - flöjten lyfter - en röst bland molnen - det blåser upp - hela himlen - stilla luft - flöjten igen. Börjar med samma steg uppåt som de andra drömlåtarna."""
import sys
from lat import *
L = Lat(104, 43, [('intro', 'G C/G G C/G', .42, .52), ('flojt', 'G D/F# Em C G/B C Am7 D', .56, .64), ('rost', 'Em C G D Em C Am7 Dsus', .60, .70), ('vaxer', 'C D Bm Em C G/B Am7 D', .74, .98), ('topp', 'C G/B D Em C G/D Am7 D', 1.12, 1.0), ('vila', 'G C/G Em D', .52, .48), ('slut', 'G D/F# Em C G/B C Am7 D', .56, .46)])
A = 'D5:1 G5:1 A5:2 | F#5:3 D5:1 | E5:1 G5:1 B5:2 | C6:1.5 B5:.5 G5:2 | D5:1 G5:1 B5:2 | E6:2 C6:1 G5:1 | A5:1.5 G5:.5 E5:2 | F#5:1 E5:1 D5:2'
B = 'B4:2 E5:2 | G5:3 E5:1 | D5:1.5 E5:.5 D5:1 B4:1 | A4:3.5 | B4:2 G5:2 | G5:1 E5:1 C5:2 | C5:1 D5:1 E5:2 | D5:3.5'
V = 'E5:1 G5:1 C6:2 | A5:3 F#5:1 | F#5:1 B5:1 D6:2 | B5:3 G5:1 | E5:1 G5:1 E6:2 | D6:3 B5:1 | C6:1.5 B5:.5 A5:1 G5:1 | A5:2 D6:1.6'
T = 'G5:1 C6:1 D6:2 | D6:1.5 B5:.5 G5:2 | A5:1 D6:1 E6:2 | E6:3 B5:1 | E6:2 D6:1 C6:1 | D6:3 B5:1 | C6:1 B5:1 A5:1 G5:1 | A5:3.5'
W = 'D5:1 G5:1 A5:2 | G5:3 E5:1 | B4:1 E5:1 G5:2 | F#5:3.5'
D = L.start
for n, t in (('flojt', A), ('rost', B), ('vaxer', V), ('topp', T), ('vila', W)): L.kolla(t, D[n], n)
VAG = (0, 1, 2, 3, 2, 1, 2, 3)
for b, d, k, bas, ack in L.takter():
    stor, luft = d == 'topp', d in ('intro', 'vila')
    # molnen: ljusa stråkar som andas in och ut över två takter, aldrig tunga
    for i, n in enumerate(ack[:3]):
        L.ton('matta', 'altfiol', n, b, 0, 4.15, (.26 if not luft else .17) * k, pan=(-.4, .1, .45)[i], eko=.65, ansats=.7 if not stor else .25, slapp=1.0, ljus=3600 if not stor else None)
        if d in ('rost', 'vaxer', 'topp', 'slut'): L.ton('matta', 'fiol', n + (12 if d != 'slut' else 0), b, 0, 4.1, (.10 if d in ('rost', 'slut') else .20) * k, pan=(-.55, -.2, .35)[i], eko=.7, ansats=.6, slapp=.9, ljus=6000)
    if not stor and b % 2 == 0: L.ton('matta', 'glas', ack[3] + (12 if ack[3] < 69 else 0), b, 0, 7.5, .10, pan=.3, eko=1.1)
    # harpan: vinden, åttondelar som vandrar från vänster till höger
    for q in range(8): n = ack[VAG[q]] + (12 if (stor and q % 4 > 1) or (luft and q > 4) else 0); L.ton('matta', 'harpa', n, b, q / 2, 1.5, (.28 if q % 4 == 0 else .17) * (.6 + .5 * k), pan=-.5 + q / 7, eko=.6)
    L.ton('bas', 'cello', bas if bas > 38 else bas + 12, b, 0, 4.05, .36 * k, pan=.2, eko=.45, ansats=.3)
    if d in ('vaxer', 'topp') or b % 2 == 0: L.ton('bas', 'bas', bas - (12 if bas > 41 else 0), b, 0, 3.9, (.40 if d in ('vaxer', 'topp') else .20) * k, pan=.1, eko=.3)
    if d in ('vaxer', 'topp'): [L.ton('matta', 'horn', n - 12, b, 0, 4, (.18 if d == 'vaxer' else .30) * k, pan=p, eko=.75, ansats=.35, slapp=.7) for n, p in ((ack[1], .3), (ack[2], .15))]
    # vinden får fart: lätta stråkhopp och en mjuk trumma
    if d in ('vaxer', 'topp'):
        for q in range(8): L.ton('matta', 'altspic', ack[(0, 2, 1, 2)[q % 4]], b, q / 2, .4, (.16 if q % 2 == 0 else .10) * k, pan=.35, eko=.5)
        L.slag(RAM, b, 0, .30 * k, -.1, .6); L.slag(RAM, b, 2.5, .17 * k, .1, .6)
        if stor: L.slag(PUKA, b, 0, .24 if b % 4 == 0 else .13, eko=.7); L.ton('matta', 'darr', ack[3] + 12, b, 0, 4, .09 * k, pan=-.4, eko=.7)
    if b % 4 == 3 and not stor: [L.ton('mel', 'klockspel', n, b, q, 1, .045, pan=p, eko=1.0) for n, q, p in ((ack[2] + 24, 2.5, .5), (ack[1] + 24, 3.25, -.45))]
L.mel('harpa', 'r:2 D6:2 | r:2 G5:2 | r:2 D6:1 B5:1 | r:1 G5:3', 0, .30, eko=.8, slapp=1.8)
L.mel('flojt', A, D['flojt'], .52, eko=.75, pan=-.1, ansats=.08); L.mel('harpa', A, D['flojt'], .20, eko=.7, slapp=1.8)
L.sang(B, D['rost'], .72, 'o'); L.mel('solofiol', B, D['rost'], .13, eko=.8, pan=-.3, ansats=.2)
L.mel('solofiol', V, D['vaxer'], .30, eko=.65, pan=-.2); L.mel('flojt', V, D['vaxer'], .28, eko=.7, pan=.2, ansats=.08); L.mel('oboe', V, D['vaxer'], .12, eko=.7, pan=.3)
L.mel('fiolstark', T, D['topp'], .46, eko=.6, pan=-.25, ansats=.09, slapp=.30); L.mel('altfiol', T, D['topp'], .26, lager=-12, eko=.5, pan=.3, ansats=.1); L.sang(T, D['topp'], .66, 'a', lager=-12); L.mel('flojt', T, D['topp'], .20, eko=.7, pan=.2)
L.mel('okarina', W, D['vila'], .34, eko=.95, pan=-.1)
L.mel('flojt', A, D['slut'], .36, eko=.85, pan=-.1, ansats=.09); L.sang(A.split('|', 4)[4], D['slut'] + 4, .28, 'o', eko=1.4)
L.virvel(D['topp'], .22); L.virvel(D['vaxer'], .07); L.slag(SPEL_UPP, D['topp'] - 1, 1, .07, .3, 1.0, 5); L.slag(SPEL_NER, D['vila'], 0, .05, -.3, 1.1, 6)
if __name__ == '__main__': L.skriv({'matta': .80, 'bas': 1.05, 'slag': 1.5, 'mel': 1.35}, sys.argv[1:], ir=sal(4.6))
