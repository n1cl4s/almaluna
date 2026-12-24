// En enklare form som bara används i skuggkartan. Själva föremålet ritas precis som förut.
// Punkter som ligger inom samma lilla ruta (cell meter) slås ihop. Den enklare formen läggs sist i samma indexlista, och skuggritningen får bara den delen.
import * as T from 'three';
export function skuggLod(mesh, cell = .02) {
  const g = mesh.geometry, d = g.userData; if (!d.skugga) {
    if (!g.index || g.groups.length) return mesh; const p = g.attributes.position, I = g.index.array, n = I.length, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, rep = new Map(), v = new Uint32Array(p.count);
    for (let i = 0; i < p.count; i++) { let b = 0; if (si) { let m = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > m) { m = w; b = si.getComponent(i, k); } } } const k = `${Math.round(p.getX(i) / cell)},${Math.round(p.getY(i) / cell)},${Math.round(p.getZ(i) / cell)},${b}`; if (!rep.has(k)) rep.set(k, i); v[i] = rep.get(k); }
    const ut = [], sett = new Set(); for (let i = 0; i < n; i += 3) { const a = v[I[i]], b = v[I[i + 1]], c = v[I[i + 2]]; if (a === b || b === c || a === c) continue; const m = Math.min(a, b, c), k = m === a ? `${a},${b},${c}` : m === b ? `${b},${c},${a}` : `${c},${a},${b}`; if (sett.has(k)) continue; sett.add(k); ut.push(a, b, c); }
    if (ut.length > n * .7) return mesh; const ny = new I.constructor(n + ut.length); ny.set(I); ny.set(ut, n); g.setIndex(new T.BufferAttribute(ny, 1)); g.setDrawRange(0, n); d.skugga = [n, ut.length];
  }
  const [n, m] = d.skugga; mesh.onBeforeShadow = () => g.setDrawRange(n, m); mesh.onAfterShadow = () => g.setDrawRange(0, n); return mesh;
}
