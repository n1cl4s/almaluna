// Gruvbanans ritning och vagnens fysik. Ingen grafik här, så att roboten i provet kan räkna på exakt samma bana.
// Upplägget är Donkey Kongs: en sak lärs ut på säker plats, sedan med risk, sedan blandad med något nytt. Farten ökar för varje våning.
const { abs, max, min } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const FART = [0, 10, 10.8, 11.6, 12.2, 13], HOPP = 12.3, G = 29.5, GOLV = .42;
export function ritning() {
  const R = { SP: [], KL: [], BJ: [], BA: [], RAS: [], CP: [], BU: [], stj: [], ord: [], app: [], mynt: [] };
  const spår = (l, d, pkt, extra = {}) => { const P = [...pkt].sort((a, b) => a[0] - b[0]), y = x => { x = clamp(x, P[0][0], P.at(-1)[0]); let i = 0; while (i < P.length - 2 && x > P[i + 1][0]) i++; return mix(P[i][1], P[i + 1][1], ss(P[i][0], P[i + 1][0], x)); }, s = { l, d, x0: P[0][0], x1: P.at(-1)[0], y, ...extra }; R.SP.push(s); return s; };
  // en sköldpadda som lägger räls: alla mått i meter i färdriktningen
  const åk = (l, d, x, y) => { let pkt = [[x, y]]; const båge = (len, dy, h, n = 5) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n; R.stj.push([x + d * len * t, y + dy * t + 1.1 + 4 * h * t * (1 - t)]); } }, T = {
    r(len, dy = 0) { if (abs(dy) > .5 || len > 11) for (let q = 2; q < len - 1; q += 2) R.stj.push([x + d * q, y + dy * ss(0, len, q) + 1.1]); x += d * len; y += dy; pkt.push([x, y]); return T; },
    klar(o) { const s = spår(l, d, pkt, o); pkt = null; return s; },
    gap(len, dy = 0) { T.klar(); båge(len, dy, 2); x += d * len; y += dy; pkt = [[x, y]]; return T; },
    ras(len) { T.klar(); R.RAS.push({ l, d, x0: min(x, x + d * len), x1: max(x, x + d * len), y }); båge(len, 0, 2); x += d * len; pkt = [[x, y]]; return T; },
    k() { R.KL.push({ x, y, l }); for (const [q, h] of [[-3, 1.5], [0, 2.5], [3, 1.5]]) R.stj.push([x + q, y + 1.1 + h * .8]); return T; },
    bj() { R.BJ.push({ x, y, l }); R.stj.push([x, y + .9]); return T; },
    b(f) { R.BA.push({ x, y: y + .15, l, gar: [x - .5, x + .5], f }); return T; },
    fl(n, s = FART[l] * .765) { T.klar(); const x0 = x; for (let i = 0; i < n; i++) { const q = FART[l] * .66 + s * i; R.BA.push({ x: x + d * q, y: y + 1.2, l, flyg: 1 }); for (const e of [-3.6, 0]) R.stj.push([x + d * (q + e), y + (e ? 3.9 : 3)]); } x = x0 + d * (FART[l] * .66 + s * (n - 1) + FART[l] * .5); pkt = [[x, y]]; return T; },
    // ett andra spår ovanför: mynten är där uppe
    övre(len) { const a = x + d * 7, b = a + d * len, u = y + 2.15; spår(l, d, [[a, u], [b, u]], { upp: 1 }); for (let q = 2; q < len; q += 4) R.mynt.push([a + d * q, u + 1.2]); return T; },
    cp() { R.CP.push({ x, l, d }); return T; }, bok(c, h = 3.4) { R.ord.push([c, x, y + h]); return T; }, ä(h = 4.2) { R.app.push([x, y + h]); return T; }, m(h = 3.8) { R.mynt.push([x, y + h]); return T; },
    slut(dy = 8.4) { R.BU.push({ x: x - d * .6, y, l, d, mal: [x - d * 9, y + dy], b: 3.6 }); T.klar(); return [x - d * 6, y + dy]; }, get x() { return x; }, get y() { return y; } }; return T; };
  // ==== Våning 1 → lagunen: gap, block, gående baggar, två block tätt, ras ====
  let p = åk(1, 1, 19.8, 1.8).r(12).cp().r(8, 1.6).r(8, -1.4).r(6).gap(5).r(13).k().bok('D', 4.4).r(14).gap(5.6, .4).r(9, 1.2).r(9, -1.2).b().r(15).k().r(12).k().r(14).gap(6).r(6.5).gap(6).m().cp().r(14).k().r(9.6).k().ä().r(14).gap(6.6, -.4).r(10).b().bok('J').r(12).k().r(13).ras(6).r(14).slut();
  // ==== Våning 2 ← trädkronorna: flygande baggar, räls som rasar framför en ====
  p = åk(2, -1, ...p).r(13).cp().gap(6).r(9, 1.2).r(9, -1.2).fl(2).r(14).k().r(13).ras(6.4).r(6.8).ras(6.4).r(15).b().bok('U').r(13).gap(7).cp().r(13).k().r(10.2).k().r(14).fl(3).m(4.6).r(15).k().r(12).ras(7).r(15).slut();
  // ==== Våning 3 → templet: stockar som hänger lågt, så att man inte får hoppa för högt eller i onödan ====
  p = åk(3, 1, ...p).r(13).cp().bj().r(15).k().r(15).bj().bok('N', 1.1).r(13).gap(6.5).r(14).k().r(9.5).bj().r(12).gap(7).r(8).cp().r(9, 1.4).r(9, -1.4).k().r(12).k().r(8.6).bj().r(12).ras(7).r(7.2).gap(7).ä().r(14).b().r(12).bj().r(13).k().r(14).gap(7).m().r(9, 1).r(9, -1).slut();
  // ==== Våning 4 ← ovanför trädtopparna: dubbla spår och snabb rytm ====
  p = åk(4, -1, ...p).r(13).cp().övre(20).r(16).k().r(18).gap(7.4).r(8).fl(2).r(15).k().r(11).k().bok('G').r(11).k().r(15).ras(7.4).r(7.4).ras(7.4).r(7).cp().r(12).bj().r(12).fl(3).r(14).b().r(13).gap(8).m().r(15).slut();
  // ==== Våning 5 → klotet jagar: allt på en gång, och sedan rakt ner ====
  const T5 = åk(5, 1, ...p).r(14).cp().k().r(14).gap(7.8).r(14).k().r(9).bj().r(14).ras(7.8).r(7.8).ras(7.8).r(8).gap(8.2).r(15).k().r(12).k().bok('E').r(15).fl(2).r(6).cp().r(12).bj().r(13).gap(8.2).r(15).k().r(9).bj().r(15).fl(3).ä(5).r(14).k().r(12).k().r(15).gap(8).cp().r(12);
  const y5 = T5.y; T5.r(27, -(y5 - 21)).r(9, 1.6).r(30, -18.6).r(6).r(6, 1.8); R.slut = { x: T5.x, y: T5.y }; T5.klar({ sista: 1 });
  R.pa = (l, x, y = null) => { let b = null, by = -1e9; for (const s of R.SP) if (s.l === l && x >= s.x0 - .12 && x <= s.x1 + .12) { const q = s.y(x); if (y === null ? q > by && !s.upp || by < -1e8 : q <= y + .3 && q > by) { b = s; by = q; } } return b; };
  return R;
}
// ett litet steg för vagnen q = { x, y, vx, vy, mark, kant, buf, hall, l, d, s, lut, bort }. Svarar med vad som hände.
export function fysik(R, q, dt) {
  const d = q.d, F = FART[q.l], s0 = q.mark ? q.s : null, lut = s0 ? (s0.y(q.x + .1) - s0.y(q.x - .1)) / .2 * d : 0, mal = clamp(F - lut * 3.2, F - 1.4, F + 3); let ut = null;
  q.lut = lut; q.kant = q.mark ? .13 : q.kant - dt; q.vx += clamp(d * mal - q.vx, -9 * dt, 9 * dt);
  if (q.buf > 0 && q.kant > 0) { q.vy = HOPP; q.fri = 0; q.mark = false; q.kant = 0; q.buf = 0; ut = 'hopp'; }
  const x0 = q.x, y0 = q.y; if (!q.mark) { const hall = q.hall || q.fri, g = q.vy > 0 ? (!hall ? G * 1.75 : q.vy < 2.5 ? G * .52 : G) : q.vy > -2.5 && hall ? G * .58 : G * 1.2; q.vy = max(-17, q.vy - g * dt); q.y += q.vy * dt; } q.x += q.vx * dt; q.buf -= dt;
  if (q.mark) { const s = q.s && q.x >= q.s.x0 - .12 && q.x <= q.s.x1 + .12 ? q.s : null; if (s) { q.y = s.y(q.x); q.vy = 0; } else { q.mark = false; q.vy = 0; if (q.s?.sista) return 'slut'; } }
  else if (q.vy <= 0) { for (const s of R.SP) { if (s.l !== q.l || q.x < s.x0 - .12 || q.x > s.x1 + .12) continue; const y = s.y(q.x), ny = x0 < s.x0 - .12 || x0 > s.x1 + .12 ? .75 : .1; if (q.y <= y && y0 >= y - ny - .25) { q.fall = -q.vy; q.y = y; q.vy = 0; q.mark = true; q.s = s; ut = 'land'; break; } } }
  for (const k of R.KL) if (k.l === q.l && abs(q.x - k.x) < .95 && q.y < k.y + .5 && q.y > k.y - 1) return 'miss';
  for (const k of R.BJ) if (k.l === q.l && abs(q.x - k.x) < .75 && q.y > k.y + .75 && q.y < k.y + 3.5) return 'miss';
  for (const b of R.BA) { if (b.l !== q.l || q.bort(b) || abs(q.x - b.x) > (b.flyg ? 1.5 : 1.35)) continue; if (!q.mark && q.vy < 5 && q.y < b.y + 1.15 && q.y > b.y - (b.flyg ? 1.3 : .1)) { q.vy = 10.8; q.fri = 1; q.kant = 0; q.bagge = b; return 'bagge'; } if (!b.flyg && abs(q.x - b.x) < 1 && q.y < b.y + .3 && q.y > b.y - 1.2) return 'miss'; }
  for (const b of R.BU) if (b.l === q.l && (b.x - q.x) * d < 1.15 && (b.x - q.x) * d > -.6 && q.y < b.y + 3.4) { q.bu = b; return 'fjäder'; }
  const s = R.pa(q.l, q.x) || q.s; if (q.y < (s ? s.y(q.x) : 0) - 4.6) return 'miss';
  return ut;
}
