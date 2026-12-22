import * as T from 'three'; import { inflateSync } from 'three/examples/jsm/libs/fflate.module.js'; import bin from './figurer.bin'; import { väljFigurdata } from './brotlistod.js';
// Packar upp figurerna som verktyg/forma.js har skulpterat.
// I den fristående filen är bin redan inbäddad. I webbversionen är bin en URL till en separat, cachevänlig fil.
export async function laddaFigurer() {
  let u8;
  if (__FIGURER_EXTERN__) {
    // Testa Brotli-stödet innan Brotli-filen hämtas, så webbläsare utan stöd bara laddar ner deflate-filen en gång.
    ({ u8 } = await väljFigurdata({ br: __FIGURER_BR__, bin }));
  } else u8 = inflateSync(bin);
  const buf = u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength);
  const l = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, l))), o = 4 + l, ut = {};
  for (const k of ['alma', 'luna']) {
    const h = head[k], a = (C, [p, n]) => new C(buf, o + p, n), g = new T.BufferGeometry(), src = a(Int16Array, h.pos), pos = new Float32Array(src.length); for (let i = 0; i < src.length; i++) pos[i] = src[i] / 16000;
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(a(Int8Array, h.nor), 3, true)); g.setAttribute('fx', new T.BufferAttribute(a(Uint8Array, h.fx), 4));
    g.setAttribute('skinIndex', new T.BufferAttribute(a(Uint8Array, h.si), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(a(Uint8Array, h.sw), 4, true)); g.setIndex(new T.BufferAttribute(a(Uint16Array, h.idx), 1));
    ut[k] = { g, J: h.J, D: h.D, hy: h.hy, partX: h.partX, B: head.B };
  }
  ut.lo = {}; for (const n in head.lo) { const h = head.lo[n], a = (C, [p, n]) => new C(buf, o + p, n), g = new T.BufferGeometry(), s = a(Int16Array, h.pos), pos = new Float32Array(s.length); for (let i = 0; i < s.length; i++) pos[i] = s[i] / 16000; g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(a(Int8Array, h.nor), 3, true)); g.setIndex(new T.BufferAttribute(a(Uint16Array, h.idx), 1)); ut.lo[n] = { g, piv: h.piv }; }
  return ut;
}
