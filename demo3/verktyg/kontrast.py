# Räknar WCAG-kontrasten mellan den man styr och en ring 12-24 punkter utanför henne. Bilderna kommer från test/kontrast.mjs.
# kropp: hela henne mot ringen. andel: hur stor del av hennes kontur som har minst 3:1 mot ringen (hon har både ljusa och mörka kläder, så det är det som avgör om hon syns).
import sys, glob, os, numpy as np, cv2
def lum(b): c = b[..., ::-1] / 255.; c = np.where(c <= .03928, c / 12.92, ((c + .055) / 1.055) ** 2.4); return c @ [.2126, .7152, .0722]
R = {}
for f in sorted(glob.glob(sys.argv[1] + '/*_1.png')):
    a, b = cv2.imread(f), cv2.imread(f.replace('_1.png', '_0.png')); d = (np.abs(a.astype(int) - b).max(2) > 26).astype(np.uint8); d = cv2.morphologyEx(d, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); d = cv2.morphologyEx(d, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); n, l, s, _ = cv2.connectedComponentsWithStats(d)
    if n < 2: continue
    k = 1 + max(range(n - 1), key=lambda i: s[i + 1][4] * (s[i + 1][3] > 60)); m = (l == k).astype(np.uint8); E = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2); ring = (cv2.dilate(m, E(24)) - cv2.dilate(m, E(12))) > 0; kant = (m - cv2.erode(m, E(7))) > 0; L = lum(a); r = float(np.median(L[ring])); q = lambda x: (np.maximum(x, r) + .05) / (np.minimum(x, r) + .05)
    n = os.path.basename(f).split('_'); hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV); R.setdefault((n[0], n[2]), []).append((float(q(L[m > 0].mean())), float((q(L[kant]) >= 3).mean()), r, hsv[..., 1][ring].mean() / 255))
for k, v in sorted(R.items()): print(f"{k[0]:12} {k[1]}: kropp " + ' '.join(f'{x[0]:.1f}' for x in v) + '  andel ' + ' '.join(f'{x[1]*100:.0f}' for x in v) + '  ring ' + ' '.join(f'{x[2]:.2f}' for x in v))
