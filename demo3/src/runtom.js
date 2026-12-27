// Studssaker som står på marken (trummor, sköldar, muffins ...) springer man runt, på framsidan, i stället för rakt igenom.
// Det är bara var figuren ritas i djupled. Spelet är likadant: hoppar man landar man på dem som förut, och ingen fastnar.
const { abs, max, min } = Math, ss = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const RUNT = 1.42; // så långt fram: utanför saken men innanför kanten på marken
/** Hur mycket närmare kameran figuren ska stå vid x på höjden y, 0..1 */
export function runtom(bana, x, y) {
  let k = 0; for (const p of bana.plattor || []) { if (p.typ !== 'studs' || p.runt === false) continue; const w = (p.x1 - p.x0) / 2, c = (p.x0 + p.x1) / 2, d = abs(x - c); if (w > 1.35 || w < .7 || d > w + 3) continue;
    const m = bana.mark(c), topp = p.yAt(c) - m; if (m < -2.5 || topp > 3.6) continue; /* låga saker kliver man över, och är man på väg upp på den går man in mitt för den */
    k = max(k, ss(.38, .62, topp) * (1 - ss(w + .6, w + 2.9, d)) * (1 - ss(.45, .9, (y - m) / max(.1, topp)))); } return k; }
