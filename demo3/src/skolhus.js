// Skolans hus: vita betongpaneler, mörka fönsterband, tegelsockel och platt tak med utskjutande kant som man kan springa på.
import { laga } from './bygge.js';
const { min, max, round } = Math;
export const HUS = [
  { x0: 97, x1: 157, H: 7.3 },                                  // långa huset, två våningar
  { x0: 166, x1: 204, H: 5.4, gron: 1 },                        // gymnastiksalen
  { x0: 398, x1: 462, H: 7.3, torn: { x0: 413.6, x1: 424.4, H: 8.9 } }, // huset med glasat trapphus
  { x0: 471, x1: 508, H: 4.5, varm: 1, namn: 'BIBLIOTEK' },
  { x0: 649, x1: 698.4, H: 7.3 },
  { x0: 702, x1: 716.4, H: 4.5, varm: 1, namn: 'MATSAL' }, { x0: 719.4, x1: 741, H: 6.0, gron: 1 }, // taken går i trappa
  { x0: 863, x1: 891, H: 5.4, gron: 1, namn: 'SLÖJD' }, { x0: 895.4, x1: 924, H: 7.3 } ];
export function skolhus({ b, markYZ, platta, mesh, T, PANEL, TEGEL, MORK, STAL }) {
  // ett band av fönster: mörk ram, rutor med glas, gardiner eller tänt ljus
  const band = (x0, x1, y, h, z, sd, varm) => { const n = max(1, round((x1 - x0) / 1.15)), w = (x1 - x0) / n; b(x0).lada(x1 - x0, h + .16, .14, MORK, 4, laga((x0 + x1) / 2, y, z), .01); for (let i = 0; i < n; i++) { const X = x0 + (i + .5) * w, q = (i * 7 + sd * 3) % 10, B = b(X), gardin = !varm && q > 5; B.lada(w - .26, h - .10, .06, gardin ? '#d6dad4' : '#ffffff', gardin ? 0 : varm || q === 3 ? 8 : 11, laga(X, y, z + .07), .01); if (!gardin && q === 1) B.lada(w - .26, h * .45, .07, '#cfd4cf', 0, laga(X, y + h * .24, z + .08), .01); B.lada(.13, h + .1, .12, MORK, 4, laga(x0 + i * w, y, z + .10), .015); } };
  const port = (x, y, z, varm) => { const B = b(x); B.lada(2.9, 2.7, .3, MORK, 4, laga(x, y + 1.35, z + .1), .03); for (const q of [-1, 1]) B.lada(1.12, 2.1, .08, '#ffffff', varm ? 8 : 11, laga(x + q * .64, y + 1.14, z + .26), .02).lada(1.12, .10, .06, MORK, 4, laga(x + q * .64, y + 1.0, z + .31), .01).lada(.05, .6, .08, '#d5dbda', 4, laga(x + q * .14, y + 1.2, z + .34), .01); B.lada(2.4, .3, .08, '#ffffff', varm ? 8 : 11, laga(x, y + 2.42, z + .26), .01); };
  const fasad = (x0, x1, y, z, H, { varm, gron, sd = 0, D = 8 } = {}) => { // en bit på högst 20 m
    const x = (x0 + x1) / 2, w = x1 - x0, B = b(x); B.lada(w, H, D, PANEL, varm ? 9 : 10, laga(x, y + H / 2, z - D / 2), .01).lada(w + .02, 1.05, .14, TEGEL, 2, laga(x, y + .52, z + .05), .01);
    band(x0 + .3, x1 - .3, y + 1.83, 1.4, z + .06, sd, varm);
    if (H > 6.2) { B.lada(w, .20, .12, MORK, 4, laga(x, y + 4.05, z + .05), .01); band(x0 + .3, x1 - .3, y + 5.45, 1.2, z + .06, sd + 2); }
    else if (gron) { B.lada(w, 1.0, .1, '#2f5a48', 9, laga(x, y + 3.75, z + .05), .01); }
    for (const X of [x0 + .05]) B.ror(.055, .055, H, '#3a4746', 4, laga(X, y + H / 2, z + .2), 8); };
  const delat = (x0, x1, fn) => { const n = max(1, round((x1 - x0) / 15)); for (let i = 0; i < n; i++) fn(x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n, i); };
  const tak = (x0, x1, y, z0, z1) => delat(x0, x1, (a, c) => { const x = (a + c) / 2, w = c - a, B = b(x), d = z1 - z0; B.lada(w, .40, d, PANEL, 10, laga(x, y - .24, (z0 + z1) / 2), .01).lada(w, .10, d + .10, MORK, 4, laga(x, y - .05, (z0 + z1) / 2 + .03), .01).lada(w, .03, d - .5, '#777d7c', 0, laga(x, y + .004, (z0 + z1) / 2 - .05), .005).lada(w, .08, .10, MORK, 4, laga(x, y - .46, z1 - .02), .01); });
  const text = (txt, x, y, z, h) => { const c = document.createElement('canvas'), g0 = c.getContext('2d'), f = '700 150px "Helvetica Neue",Arial,sans-serif'; g0.font = f; c.width = Math.ceil(g0.measureText(txt).width * 1.12) + 40; c.height = 200; const g = c.getContext('2d'); g.font = f; try { g.letterSpacing = '10px'; } catch {} g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1f2b2a'; g.fillText(txt, c.width / 2, 106); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const o = mesh(new T.PlaneGeometry(h * c.width / c.height, h), new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: .9 }), false); o.position.set(x, y, z); };
  // hus vid stigen: fasaden ligger bakom, taket skjuter ut över stigen
  const lang = h => { const z = -2.3, y = 0; delat(h.x0, h.x1, (a, c, i) => { fasad(a, c, y, z, h.H - .3, { ...h, sd: i }); if (i % 2 === 0) port((a + c) / 2 + 1.5, y, z + .05, h.varm); }); tak(h.x0 - .4, h.x1 + .4, h.H, -10, .95); platta({ x0: h.x0 - .4, x1: h.x1 + .4, y: h.H, typ: 'tak' });
    for (let x = h.x0 + .2; x <= h.x1; x += (h.x1 - h.x0 - .4) / round((h.x1 - h.x0) / 10)) b(x).ror(.075, .075, h.H - .4, '#3a4746', 4, laga(x, (h.H - .4) / 2, -.95), 10);
    for (let x = h.x0 + 5; x < h.x1 - 3; x += 9.5) { const B = b(x); B.lada(2.4, 1.3, 2.4, '#ffffff', 11, laga(x, h.H + .65, -6), .02).lada(2.6, .14, 2.6, MORK, 4, laga(x, h.H + 1.35, -6), .02); for (let i = 0; i <= 3; i++) B.lada(.07, 1.3, .07, MORK, 4, laga(x - 1.2 + i * .8, h.H + .65, -4.78), .01); }
    if (h.namn) text(h.namn, (h.x0 + h.x1) / 2, h.H - 1.05, z + .22, 1.0);
    if (h.torn) { const q = h.torn, x = (q.x0 + q.x1) / 2, w = q.x1 - q.x0, B = b(x), hh = q.H - h.H; B.lada(w, hh, 7, '#ffffff', 11, laga(x, h.H + hh / 2, -3.0), .01); for (let i = 0; i <= 9; i++) B.lada(.08, hh, .08, MORK, 4, laga(q.x0 + i * w / 9, h.H + hh / 2, .52), .01); B.lada(w, .07, .08, MORK, 4, laga(x, h.H + hh / 2, .52), .01); tak(q.x0 - .1, q.x1 + .1, q.H, -6.7, .8); platta({ x0: q.x0, x1: q.x1, y: q.H, typ: 'tak' }); 
      B.lada(6, h.H - .4, .3, '#ffffff', 11, laga(x, (h.H - .4) / 2, z + .25), .01); for (let i = 0; i <= 6; i++) B.lada(.09, h.H - .4, .12, MORK, 4, laga(x - 3 + i, (h.H - .4) / 2, z + .42), .01); for (let i = 0; i < 6; i++) B.lada(6, .08, .12, MORK, 4, laga(x, .3 + i * 1.3, z + .42), .01); } };
  // hus i bakgrunden, som på bilden från grusplanen
  const bakom = (x0, x1, z, H) => { const y = markYZ((x0 + x1) / 2, z) - .25; delat(x0, x1, (a, c, i) => fasad(a, c, y, z, H, { gron: H < 6, sd: i + 1 })); tak(x0 - .3, x1 + .3, y + H + .25, z - 8.3, z + .35); for (let x = x0 + 12; x < x1 - 6; x += 22) { const B = b(x); B.lada(3.2, 1.2, 2.4, '#ffffff', 11, laga(x, y + H + .8, z - 3), .02).lada(3.4, .14, 2.6, MORK, 4, laga(x, y + H + 1.45, z - 3), .02); for (let i = 0; i <= 4; i++) B.lada(.08, 1.2, .08, MORK, 4, laga(x - 1.6 + i * .8, y + H + .8, z - 1.78), .01); }
    const X = x1 - 14, B = b(X); B.lada(5, H + 1.4, 3, '#ffffff', 11, laga(X, y + (H + 1.4) / 2, z - 1), .01).lada(5.3, .16, 3.3, MORK, 4, laga(X, y + H + 1.45, z - 1), .02); for (let i = 0; i <= 5; i++) B.lada(.09, H + 1.4, .1, MORK, 4, laga(X - 2.5 + i, y + (H + 1.4) / 2, z + .54), .01); for (let i = 1; i < 7; i++) B.lada(5, .08, .1, MORK, 4, laga(X, y + i * 1.25, z + .54), .01); };
  // huvudentrén: låg byggnad med vitt plåtband, tegel och varmt ljus, och en högre del bakom
  const entre = (x, z) => { const y = 0, w = 44, x0 = x - 18, x1 = x0 + w; delat(x0, x1, (a, c, i) => { const X = (a + c) / 2, W = c - a, B = b(X); B.lada(W, 4.3, 8, PANEL, 9, laga(X, y + 2.15, z - 4), .01).lada(W, 1.05, .14, TEGEL, 2, laga(X, y + .52, z + .05), .01); band(a + .3, c - .3, y + 1.85, 1.45, z + .06, i, 1); B.lada(W, 3.4, 7, PANEL, 9, laga(X, y + 5.6, z - 6.5), .01).lada(W, 1.0, .1, '#24443a', 9, laga(X, y + 4.9, z - 2.95), .01); if (i !== 1) band(a + .8, c - .8, y + 6.1, 1.3, z - 2.9, i + 3, 1); }); tak(x0 - .3, x1 + .3, y + 4.5, z - 8.2, z + .5); tak(x0 - .3, x1 + .3, y + 7.5, z - 10.2, z - 2.5);
    // framskjuten entré
    const E = x + 16, B = b(E); B.lada(11, 4.9, 2.4, PANEL, 9, laga(E, y + 2.45, z + .6), .01).lada(11.1, 1.05, 2.5, TEGEL, 2, laga(E, y + .52, z + .62), .01); band(E - 5.2, E - 1.7, y + 1.85, 1.45, z + 1.88, 1, 1); band(E + 1.7, E + 5.2, y + 1.85, 1.45, z + 1.88, 2, 1); port(E, y, z + 1.8, 1); tak(E - 5.8, E + 5.8, y + 5.1, z - 1, z + 2.3); text('SKOLAN', E, y + 3.95, z + 1.96, 1.35); text('BIBLIOTEK', x - 6, y + 3.55, z + .2, .8); };
  return { lang, bakom, entre };
}
