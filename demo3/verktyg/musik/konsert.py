"""Konserten, egen låt i två delar. 140 slag i minuten, för varje studs landar på ett taktslag: slaget ska alltid höras. Hela drömorkestern har blivit ett band.
python3 konsert.py <mapp> ../../musik/konsert      G-dur, 48 takter
python3 konsert.py 2 <mapp> ../../musik/konsert2   extranumret i C-dur, 32 takter: blåset tar över"""
import sys
from lat import *
EXTRA = len(sys.argv) > 1 and sys.argv[1] == '2'; arg = sys.argv[2 if EXTRA else 1:]
def band(L, tyst=(), trum=1.0):
    """Trummor, bas och komp: samma band i båda låtarna. tyst = delar där bara det viktigaste spelar"""
    for b, d, k, bas, ack in L.takter():
        lugn, stor = d in tyst, d.startswith('topp'); fyll = b + 1 == L.N or L.del_[b + 1] != d
        for q in range(4): L.slag(STORHARD, b, q, (.31 if q % 2 == 0 else .25) * (.75 if lugn else 1) * trum, 0, .10, .30, ljus=5000)   # bastrumman på varje slag, kort så att den är tydlig
        for q in (1, 3): L.slag(KLAPP[(b + q) % 4], b, q, .21 * trum, .15, .35, .5); lugn or L.slag(VIRV, b, q, .19 * k * trum, -.05, .30, .6)
        for q in range(8): L.slag(HATTO if q % 2 and stor else HATT, b, q / 2, (.055 if q % 2 else .035) * (.6 if lugn else 1) * trum, .4, .12, .25)
        if fyll and not lugn: [L.slag(TOMH if q < 3.5 else TOM, b, q, .16 + .05 * (q - 2.5), .1, .35, 1.0) for q in (2.5, 2.75, 3, 3.25, 3.5, 3.75)]
        if stor and L.start[d] == b: L.slag(KRASCH, b, 0, .20, -.3, .5, 3.5)
        # basen: cello och kontrabas som studsar i åttondelar
        for q in range(8):
            if not lugn or q % 4 == 0: L.ton('bas', 'cellospic' if not lugn else 'cellopizz', bas + (12 if q % 4 == 3 else 0), b, q / 2, .45, (.40 if q % 2 == 0 else .26) * (.7 + .3 * k), pan=.1, eko=.2)
        L.ton('bas', 'bas', bas - (12 if bas > 41 else 0), b, 0, 3.8, .30 * k, pan=.05, eko=.2, ansats=.06)
        # kompet: piano på baktakten, stråkhopp i åttondelar
        for q in (.5, 1.5, 2.5, 3.5): [L.ton('matta', 'piano', n, b, q, .45, .13 * (.6 + .4 * k), pan=-.2, eko=.25, slapp=.15) for n in ack[:3]]
        if not lugn: [L.ton('matta', 'spic' if stor else 'altspic', ack[(0, 2, 1, 3, 2, 3, 1, 2)[q]] + (12 if stor else 0), b, q / 2, .3, .19 * k, pan=.35, eko=.35) for q in range(8)]
        for i, n in enumerate(ack[:3]): L.ton('matta', 'fiol', n + (12 if stor else 0), b, 0, 4.1, (.20 if stor else .15) * k, pan=(-.5, -.1, .4)[i], eko=.5, ansats=.12, slapp=.4)
        if stor: [L.ton('matta', ins, n - 12, b, q, l, .20 * k, pan=p, eko=.4) for ins, n, p in (('horn', ack[1], .3), ('trombon', ack[2], .4)) for q, l in ((0, 1.3), (1.5, .4), (2.5, 1.2))]
if not EXTRA:
    L = Lat(140, 43, [('intro', 'G G Em C G G C D', .62, .80), ('vers', 'G Bm C D Em Bm C D', .80, .88), ('brygga', 'Em C G D Em C Am D', .84, .98), ('topp1', 'G D Em C G D C D', 1.12, 1.12), ('andas', 'C D Em G/B C D Em D', .62, .84), ('topp2', 'G D Em C G D C D', 1.14, 1.14)])
    A = 'D5:1 G5:1 A5:1 B5:1 | A5:1.5 F#5:.5 D5:2 | E5:1 G5:1 C6:1 B5:1 | A5:3 F#5:1 | B5:1 G5:1 E5:1 G5:1 | F#5:1.5 D5:.5 B4:2 | C5:1 E5:1 G5:1 E5:1 | F#5:1 E5:1 D5:2'
    B = 'G5:1.5 F#5:.5 E5:2 | E5:1 D5:1 C5:2 | B4:1 D5:1 G5:2 | F#5:3 D5:1 | G5:1.5 A5:.5 B5:2 | G5:1 E5:1 C5:2 | C5:1 E5:1 A5:2 | A5:2 D6:1.6'
    T = 'B5:1.5 D6:.5 D6:1 B5:1 | A5:1.5 B5:.5 A5:1 F#5:1 | G5:1 B5:1 E6:2 | E6:1.5 D6:.5 C6:2 | B5:1.5 D6:.5 D6:1 G5:1 | A5:1 D6:1 A5:2 | C6:1 E6:1 D6:1 C6:1 | D6:3 A5:.6'
    W = 'G4:2 C5:2 | D5:3 A4:1 | B4:2 E5:2 | D5:3 B4:1 | E5:2 G5:2 | F#5:3 D5:1 | G5:2 B5:2 | A5:3.5'
    D = L.start; band(L, ('andas',))
    for n, t in (('vers', A), ('brygga', B), ('topp1', T), ('andas', W)): L.kolla(t, D[n], n)
    L.mel('pizz', 'r:4 | r:2 D5:1 G5:1 | A5:1 G5:1 E5:2 | r:4 | r:4 | r:2 D5:1 G5:1 | A5:1 C6:1 B5:1 G5:1 | A5:2 F#5:1 D5:1', 0, .55, eko=.5); L.mel('klockspel', 'r:4 | r:2 D6:1 G6:1 | A6:1 G6:1 E6:2 | r:4 | r:4 | r:2 D6:1 G6:1 | A6:1 C7:1 B6:1 G6:1 | A6:2 F#6:1 D6:1', 0, .10, eko=.6)
    L.mel('piano', A, D['vers'], .40, eko=.35, slapp=.5); L.mel('xylofon', A, D['vers'], .16, lager=12, eko=.4, pan=.2); L.mel('klarinett', A, D['vers'], .22, eko=.4, pan=-.2)
    L.sang(B, D['brygga'], 1.05, 'a', eko=.6); L.mel('fiolstark', B, D['brygga'], .24, eko=.45, pan=-.3, ansats=.06)
    for t in ('topp1', 'topp2'): L.mel('trumpet', T, D[t], .66, eko=.4, pan=.15); L.mel('fiolstark', T, D[t], .56, eko=.45, pan=-.25, ansats=.05, slapp=.2); L.sang(T, D[t], .84, 'a', lager=-12, eko=.6); L.mel('klockspel', T, D[t], .08, lager=12, eko=.6)
    L.kor(D['topp2'], 8, .24, eko=.8); L.kor(D['andas'], 8, .20, 'o'); L.mel('flojt', W, D['andas'], .46, eko=.7, ansats=.06); L.mel('harpa', W, D['andas'], .28, eko=.6, slapp=1.2)
    for t in ('topp1', 'topp2'): L.virvel(D[t], .12, .4)
else:
    L = Lat(140, 48, [('vers', 'C G/B Am F C G F G', .86, .94), ('brygga', 'Am F C G Am F Dm G', .86, 1.0), ('topp1', 'C F Am G F C/E Dm G', 1.14, 1.14), ('topp2', 'F G Em Am F G C G', 1.16, 1.2)])
    A = 'G5:1 C6:1 D6:1 E6:1 | D6:1.5 B5:.5 G5:2 | C6:1 A5:1 E5:1 A5:1 | A5:1.5 G5:.5 F5:2 | G5:1 C6:1 D6:1 E6:1 | D6:3 B5:1 | C6:1 A5:1 C6:1 F6:1 | D6:2 G5:1.6'
    B = 'E5:1.5 D5:.5 C5:2 | A4:1 C5:1 F5:2 | E5:1.5 D5:.5 C5:1 G4:1 | B4:1 D5:1 G5:2 | A5:1.5 G5:.5 E5:2 | F5:1 A5:1 C6:2 | D6:1 C6:1 A5:1 F5:1 | G5:3.5'
    T = 'E6:1.5 D6:.5 C6:1 G5:1 | A5:1 C6:1 F6:2 | E6:1.5 D6:.5 C6:1 A5:1 | B5:1 D6:1 G5:2 | A5:1 C6:1 F6:1 E6:1 | E6:1.5 D6:.5 C6:2 | D6:1 F6:1 D6:1 A5:1 | D6:3.5'
    U = 'C6:1.5 D6:.5 C6:1 A5:1 | B5:1.5 C6:.5 D6:2 | G5:1 B5:1 E6:2 | C6:1 B5:1 A5:2 | A5:1 C6:1 F6:2 | D6:1 F6:1 D6:2 | E6:3 C6:1 | D6:1 B5:1 G5:1.6'
    D = L.start; band(L, trum=1.12)
    for n, t in (('vers', A), ('brygga', B), ('topp1', T), ('topp2', U)): L.kolla(t, D[n], n)
    for b, d, k, bas, ack in L.takter():
        L.ton('bas', 'tuba', bas, b, 0, .8, .34 * k, pan=.1, eko=.25); L.ton('bas', 'tuba', bas, b, 2, .8, .28 * k, pan=.1, eko=.25)
        for q in (0, 1.5, 3): [L.ton('matta', ins, n, b, q, .4, .17 * k, pan=p, eko=.35) for ins, n, p in (('trombon', ack[0] - 12, .45), ('trombon', ack[1] - 12, .3), ('trumpet', ack[2], -.35))]
        if d.startswith('topp'): [L.slag(VIRVL, b, q / 4, .05, -.05, .25, .3) for q in range(16) if q % 4 != 0]
    L.mel('trumpet', A, 0, .56, eko=.4, pan=-.1); L.mel('fiolstark', A, 0, .30, eko=.45, pan=-.3, ansats=.05, slapp=.2); L.mel('xylofon', A, 0, .12, lager=12, eko=.4, pan=.25)
    L.sang(B, D['brygga'], 1.05, 'a', eko=.6); L.mel('horn', B, D['brygga'], .34, eko=.5, pan=.2, ansats=.06); L.mel('klarinett', B, D['brygga'], .20, eko=.45, pan=-.2)
    for t, m in (('topp1', T), ('topp2', U)): L.mel('trumpet', m, D[t], .54, eko=.4, pan=.1); L.mel('fiolstark', m, D[t], .42, eko=.45, pan=-.25, ansats=.05, slapp=.2); L.sang(m, D[t], .64, 'a', lager=-12, eko=.6); L.mel('trombon', m, D[t], .20, lager=-12, eko=.4, pan=.35); L.mel('klockspel', m, D[t], .08, lager=12, eko=.6)
    L.kor(D['topp1'], 16, .26, eko=.8); L.virvel(D['topp1'], .14, .4); L.virvel(D['topp2'], .10, .4)
if __name__ == '__main__': L.skriv({'matta': .95, 'bas': 1.15, 'slag': 2.7, 'mel': 1.15}, arg, ir=sal(1.9, .018))
