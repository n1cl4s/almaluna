// Lika mycket att samla på alla banor. Hundra samlade är ett nytt liv, så antalet bestämmer hur mycket hjälp en bana ger.
// Banorna lägger ut sina stjärnor längs hoppen som vanligt, och här glesas de ut eller fylls på till MAL. De svåra banorna har lite fler än de lätta.
const { abs, min, max, round, floor, hypot, sqrt } = Math;
export const MAL = { skolgard: 180, skatepark: 110, emporia: 170, cykel: 170, xzone: 170, godis: 130, choklad: 130, glass: 130, glassmalt: 150, sockervadd: 140, bakverk: 140, orkester: 160, lysskog: 200, mansjo: 180, mansjois: 170, klockgrotta: 170, molnriket: 200, svamptrippen: 200, dimdjungel: 160, ljustrad: 150, konsert: 160, skuggstaden: 150, morkskogen: 160, nojesfaltet: 160, nattemporia: 160, fallet: 150, skuggslottet: 170, verkligheten: 170 };
// jämnt utspridda val ur en lista
const jamnt = (L, n) => Array.from({ length: min(n, L.length) }, (_, i) => L[floor((i + .5) / min(n, L.length) * L.length)]);
// färre: en del bågar försvinner helt och resten blir glesare, så att de som är kvar fortfarande visar vägen
function glesa(s, mal) {
  const B = []; for (const q of s) { const b = B.at(-1), p = b?.at(-1); if (p && hypot(q[0] - p[0], q[1] - p[1]) < 3.4) b.push(q); else B.push([q]); }
  const k = sqrt(mal / s.length); let i = 0; const kvar = B.filter(b => b.length > 2 ? (i++ * .618 + .3) % 1 < k * 1.06 : (i++ * .618 + .3) % 1 < k * k * 1.3).flatMap(b => jamnt(b, max(1, round(b.length * k)))); return kvar.length > mal ? jamnt(kvar, mal) : kvar;
}
// fler: nya mitt emellan två som redan ligger längs samma båge, och sedan rader på marken där det är långt mellan dem
function fyll(s, mal, b) {
  const upptagna = [...(b.applen || []), ...(b.bokst || []).map(q => [q[1], q[2]])], vagg = (x, y) => (b.vaggar || []).some(w => x > w.x0 - .3 && x < w.x1 + .3 && y < w.y + .2 && y > (w.y0 ?? -99) - .3), fri = (x, y, L) => !vagg(x, y) && !upptagna.some(q => hypot(q[0] - x, q[1] - y) < 1) && !L.some(q => abs(q[0] - x) < 1.2 && hypot(q[0] - x, q[1] - y) < (b.tatt || .95));
  let L = s.slice(); for (let varv = 0; varv < 2 && L.length < mal; varv++) { const S = L.slice().sort((a, c) => a[0] - c[0]), nya = []; const nast = q => { let r = null, d = 9; for (const c of S) { const dx = c[0] - q[0], a = hypot(dx, c[1] - q[1]); if (dx > .5 && a < d && a < 4.8 && abs(c[1] - q[1]) < 2.8) { d = a; r = c; } } return r; };
    const fore = new Map(); for (const q of S) { const n = nast(q); if (n && !fore.has(n)) fore.set(n, q); }
    for (const q of S) { const n = nast(q); if (!n) continue; const a = fore.get(q), z = nast(n), ut = a && z ? [(9 * (q[0] + n[0]) - a[0] - z[0]) / 16, (9 * (q[1] + n[1]) - a[1] - z[1]) / 16] : [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2]; if (fri(...ut, L) && fri(...ut, nya)) nya.push(ut); }
    L = L.concat(jamnt(nya, mal - L.length)); }
  // rader om fyra på marken. Bossens plats lämnas fri
  if (L.length < mal && b.mark) { const slut = b.mål?.x || b.klocka?.x || 0, S = L.slice().sort((a, c) => a[0] - c[0]), nya = []; let x = 9; for (const q of [...S, [slut - 4, 0]]) { for (; x < q[0] - 2.4; x += 1.7) { const m = b.mark(x); if (m < -1.5 || abs(b.mark(x + 1.2) - m) > .3 || abs(b.mark(x - 1.2) - m) > .3 || (b.vatten || []).some(v => x > v.x0 - 1 && x < v.x1 + 1) || (b.hot || []).some(h => abs(h.x - x) < 1.6) || b.boss && b.boss.x !== undefined && abs(b.boss.x - x) < 24) continue; if (S.every(c => abs(c[0] - x) > 2.4) && fri(x, m + 1.1, nya)) nya.push([x, m + 1.1]); } x = max(x, q[0] + 2.4); } const R = []; for (const q of nya) { const r = R.at(-1), p = r?.at(-1); if (p && r.length < 4 && q[0] - p[0] < 1.9) r.push(q); else R.push([q]); } const hela = R.filter(r => r.length > 2); L = L.concat(jamnt(hela, Math.ceil((mal - L.length) / 4)).flat()); }
  return L;
}
export function samla(b, id) {
  if (b.samlad || !MAL[id] || !b.stjarnor?.length) return; b.samlad = 1; const n = b.stjarnor.length, mal = MAL[id];
  b.stjarnor = n > mal ? glesa(b.stjarnor, mal) : fyll(b.stjarnor, mal, b); b.kr = b.pengar ? max(1, round(n / b.stjarnor.length)) : 1; // färre mynt är värda mer, så att pengarna räcker till samma saker
  if (b.fasta) b.stjarnor.push(...b.fasta); // det som alltid ska ligga kvar, till exempel mynten i klassrummet
}
