// Packar upp det verktyg/packa.js har packat. Figurernas tal ligger kvar exakt som de skulpterats: här läggs de bara tillbaka i rätt ordning.
// Talen packas som skillnaden mot grannen, en riktning i taget, och de stora och små byten var för sig. Då blir filen hälften så stor utan att något ändras.
import { inflateSync } from 'three/examples/jsm/libs/fflate.module.js';
/** u8 är den packade delen. Svarar med { head, buf, o }: huvudet, talen och var de börjar. */
export function packaUpp(u8) {
  const d = inflateSync(u8), v = new DataView(d.buffer, d.byteOffset), hl = v.getUint32(0, true), { head, langd, L } = JSON.parse(new TextDecoder().decode(d.subarray(4, 4 + hl))), buf = new ArrayBuffer(langd); let q = 4 + hl;
  for (const [p, n, b, k, skillnad] of L) { const N = n / k; if (b === 1) { const ut = new Uint8Array(buf, p, n); for (let c = 0; c < k; c++) { let f = 0; for (let i = c; i < n; i += k) { const e = d[q++]; ut[i] = f = skillnad ? f + e & 255 : e; } } }
    else { const ut = new Uint16Array(buf, p, n), h = q + n; let j = 0; for (let c = 0; c < k; c++) { let f = 0; for (let i = 0; i < N; i++, j++) { const z = d[q + j] | d[h + j] << 8, e = z >> 1 ^ -(z & 1); ut[i * k + c] = f = (skillnad ? f + e : e) & 65535; } } q += 2 * n; } }
  return { head, buf, o: 0 };
}
