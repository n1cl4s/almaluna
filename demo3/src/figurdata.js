import * as T from 'three'; import { del } from './del.js'; import { packaUpp } from './packning.js';
const gast = {}, gaster = k => { if (!gast.L) gast.L = oppna('gaster'); return gast[k] ||= gast.L.packa(k); };
/** Målvakten på Fotbollsplanen packas upp först när hans bana byggs */
export const laddaMalvakt = () => gaster('malvakt');
/** Mamma behövs bara i slutet, och packas upp först då */
export const laddaMamma = () => gaster('mamma');
// Packar upp figurerna som verktyg/forma.js har skulpterat.
function oppna(namn) {
  const { head, buf, o } = packaUpp(del(namn)), ut = {};
  const packa = k => {
    const h = head[k], a = (C, [p, n]) => new C(buf, o + p, n), g = new T.BufferGeometry(), src = a(Int16Array, h.pos), pos = new Float32Array(src.length); for (let i = 0; i < src.length; i++) pos[i] = src[i] / 16000;
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(a(Int8Array, h.nor), 3, true)); g.setAttribute('fx', new T.BufferAttribute(a(Uint8Array, h.fx), 4));
    g.setAttribute('skinIndex', new T.BufferAttribute(a(Uint8Array, h.si), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(a(Uint8Array, h.sw), 4, true)); g.setIndex(new T.BufferAttribute(a(Uint16Array, h.idx), 1));
    ut[k] = { g, J: h.J, D: h.D, hy: h.hy, partX: h.partX, B: head.B }; return ut[k];
  };
  return { head, buf, o, packa, ut };
}
export function laddaFigurer() {
  const { head, buf, o, packa, ut } = oppna('tjejer'); packa('alma'); packa('luna');
  ut.lo = {}; for (const n in head.lo) { const h = head.lo[n], a = (C, [p, n]) => new C(buf, o + p, n), g = new T.BufferGeometry(), s = a(Int16Array, h.pos), pos = new Float32Array(s.length); for (let i = 0; i < s.length; i++) pos[i] = s[i] / 16000; g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(a(Int8Array, h.nor), 3, true)); g.setIndex(new T.BufferAttribute(a(Uint16Array, h.idx), 1)); ut.lo[n] = { g, piv: h.piv }; }
  return ut;
}
