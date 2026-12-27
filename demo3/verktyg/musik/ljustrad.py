"""Ljusträdets krona, egen låt. Skriven i 65 slag i minuten, halva banans tempo (130), så varje takt i låten är två i spelet (bit: 8). 40 takter, F-dur.
Trädet sover - en ensam fiol börjar klättra - rösten inifrån stammen - ljuset når kronan - norrskenet - klättringen igen. Melodin går uppåt steg för steg, som banan."""
import sys
from lat import *
L = Lat(65, 41, [('intro', 'F Bb F C', .44, .54), ('klattra', 'F Am Bb F/A Dm Bb Gm C', .58, .72), ('rost', 'Dm Am Bb F Gm Dm Eb C', .66, .92), ('topp', 'F Bb Dm C Bb F/A Gm C', 1.14, 1.02), ('vila', 'Db Eb F C', .60, .50), ('slut', 'F Am Bb F/A Dm Bb Gm C', .54, .46)])
A = 'C5:1 F5:1 G5:1 A5:1 | C6:2 A5:1 E5:1 | D5:1 F5:1 Bb5:2 | A5:3 F5:1 | D5:1 F5:1 A5:1 D6:1 | D6:2 Bb5:1 F5:1 | G5:1.5 A5:.5 Bb5:2 | G5:3.5'
B = 'A4:2 D5:1 E5:1 | E5:3 C5:1 | D5:2 F5:1 D5:1 | C5:3.5 | Bb4:1 D5:1 G5:2 | F5:3 D5:1 | G5:2 Bb5:1 G5:1 | G5:2 E5:1.6'
T = 'A5:1 C6:1 F6:2 | D6:3 Bb5:1 | A5:1 D6:1 F6:2 | E6:2 D6:1 C6:1 | D6:2 F6:1 D6:1 | C6:3 A5:1 | Bb5:1 C6:1 D6:2 | E6:2 C6:1.6'
W = 'Ab4:1 Db5:1 Eb5:2 | G5:3 Eb5:1 | C5:1 F5:1 A5:2 | G5:3.5'
D = L.start
for n, t in (('klattra', A), ('rost', B), ('topp', T), ('vila', W)): L.kolla(t, D[n], n)
for b, d, k, bas, ack in L.takter():
    stor, luft = d == 'topp', d in ('intro', 'vila')
    for i, n in enumerate(ack[:3]):
        L.ton('matta', 'altfiol', n, b, 0, 4.12, (.26 if not stor else .30) * k, pan=(-.35, .1, .4)[i], eko=.6, ansats=.8 if not stor else .25, slapp=1.0, ljus=3000 if not stor else None)
        if d in ('rost', 'topp', 'vila'): L.ton('matta', 'fiol', n + (12 if stor or d == 'vila' else 0), b, 0, 4.1, (.13 if not stor else .24) * k, pan=(-.5, -.2, .3)[i], eko=.7, ansats=.6, slapp=.9, ljus=5600)
    if not stor: L.ton('matta', 'glas', ack[3] + (12 if d == 'vila' and ack[3] < 69 else 0), b, 0, 4.3, .11, pan=.3, eko=1.1)
    if stor: L.ton('matta', 'darr', ack[3] + 12, b, 0, 4, .10 * k, pan=-.4, eko=.7); [L.ton('matta', ins, n - 12, b, 0, 4, v * k, pan=p, eko=.7, ansats=.3, slapp=.7) for ins, n, v, p in (('horn', ack[0], .32, .3), ('horn', ack[2], .32, .15), ('trombon', ack[1], .16, .35))]
    # klättringen: pizzicato och harpa som alltid går uppåt genom takten, ett steg till för varje varv
    upp = [ack[0], ack[1], ack[2], ack[3], ack[1] + 12, ack[2] + 12, ack[3] + 12, ack[2] + 12]
    for q in range(8): L.ton('matta', 'harpa', upp[q], b, q / 2, 1.5, (.28 if q % 4 == 0 else .18) * (.55 + .5 * k), pan=.45 - q / 9, eko=.55)
    if not luft: [L.ton('matta', 'pizz' if ack[i] > 59 else 'cellopizz', ack[i], b, q / 2 + .25, .4, .13 * (.6 + .5 * k), pan=-.4 + q / 14, eko=.5) for q, i in ((0, 0), (1, 1), (2, 2), (4, 0), (5, 2), (6, 3))]
    if d in ('klattra', 'slut'): [L.ton('matta', 'piano', n, b, q, 3, v * (.7 + .4 * k), pan=-.12, eko=.5, slapp=1.2, ljus=2400) for q, n, v in ((0, bas, .28), (0, bas + 12, .18), (2, ack[1], .15))]
    L.ton('bas', 'cello', bas if bas > 38 else bas + 12, b, 0, 4.05, .40 * k, pan=.2, eko=.45, ansats=.35)
    if d in ('rost', 'topp', 'vila') or b % 2 == 0: L.ton('bas', 'bas', bas - (12 if bas > 41 else 0), b, 0, 3.9, (.42 if stor else .26) * k, pan=.1, eko=.3)
    # savens puls i stammen: två mjuka slag, som ett hjärta
    if d in ('klattra', 'rost', 'topp'): L.slag(STOR, b, 0, .24 * k, 0, .5, 1.6, ljus=900); L.slag(STOR, b, .75, .13 * k, 0, .5, 1.6, ljus=900); d != 'klattra' and L.slag(STOR, b, 2, .17 * k, 0, .5, 1.6, ljus=900)
    if stor: L.slag(PUKA, b, 0, .24 if b % 4 == 0 else .14, eko=.7); L.slag(PUKA, b, 3.5, .08, eko=.7)
    # knopparna tänds, en efter en
    if b % 2 == 1: [L.ton('mel', 'klockspel', n + 24 if n < 74 else n + 12, b, q, 1, .045, pan=p, eko=1.0) for n, q, p in ((ack[1], 2.5, -.5), (ack[2], 3, .1), (ack[3], 3.5, .5))]
L.mel('handklocka', 'C5:4 | r:1 F5:3 | C5:1 F5:1 G5:2 | r:1 E5:3', 0, .36, eko=1.0)
L.mel('solofiol', A, D['klattra'], .30, eko=.75, pan=-.1, ljus=4200); L.mel('piano', A, D['klattra'], .22, eko=.6, slapp=1.4); L.mel('flojt', A.split('|', 4)[4], D['klattra'] + 4, .20, eko=.7, pan=.25, ansats=.09)
L.sang(B, D['rost'], .86, 'o'); L.mel('cello', B, D['rost'], .17, lager=-12, eko=.55, pan=.3, ansats=.2)
L.mel('fiolstark', T, D['topp'], .50, eko=.6, pan=-.25, ansats=.09, slapp=.30); L.mel('altfiol', T, D['topp'], .30, lager=-12, eko=.5, pan=.3, ansats=.1); L.sang(T, D['topp'], .80, 'a', lager=-12); L.mel('horn', T, D['topp'], .20, lager=-12, eko=.7, pan=.2, ansats=.12)
L.kor(D['topp'], 8, .26)
L.mel('okarina', W, D['vila'], .32, eko=1.0, pan=-.1); L.kor(D['vila'], 4, .15, 'o')
L.mel('piano', A, D['slut'], .40, eko=.75, slapp=1.8); L.mel('oboe', A.split('|', 4)[4], D['slut'] + 4, .20, eko=.8, pan=.2, ansats=.09)
L.virvel(D['topp'], .24); L.virvel(D['topp'] + 4, .10); L.slag(SPEL_UPP, D['topp'] - 1, 1.5, .06, .3, 1.0, 5); L.slag(SPEL_NER, D['vila'], 0, .06, -.3, 1.2, 6)
if __name__ == '__main__': L.skriv({'matta': .80, 'bas': 1.05, 'slag': 1.6, 'mel': 1.4}, sys.argv[1:], ir=sal(4.6))
