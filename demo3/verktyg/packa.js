// Delar upp och packar spelets stora data till filerna i del/. Körs av verktyg/bygg.js. Varje del packas upp igen och jämförs byte för byte, så inget kan ändras på vägen.
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import crypto from 'crypto'; import { fileURLToPath } from 'url'; import { buildSync } from 'esbuild';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), las = f => fs.readFileSync(path.join(R, 'src', f));
const upp = await import('data:text/javascript;base64,' + Buffer.from(buildSync({ entryPoints: [path.join(R, 'src/packning.js')], bundle: true, format: 'esm', write: false }).outputFiles[0].text).toString('base64'));
const oppna = f => { const u = zlib.inflateRawSync(las(f)), l = u.readUInt32LE(0); return { head: JSON.parse(u.subarray(4, 4 + l)), data: u.subarray(4 + l) }; };
const TAL = { pos: [2, 3], idx: [2, 3], nor: [1, 3], fx: [1, 4], si: [1, 4], sw: [1, 4] };
// skillnad: false när verktyget redan har sparat skillnaderna (kläderna och syskonen)
function packa({ head, data }, skillnad) {
  const L = [], bitar = [], facit = []; let p = 0;
  const ny = h => { const u = Array.isArray(h) ? [] : {}; for (const k in h) { const q = h[k]; if (TAL[k] && Array.isArray(q)) { const [b, n] = TAL[k], ra = data.subarray(q[0], q[0] + q[1] * b), K = skillnad ? n : 1; u[k] = [p, q[1]]; L.push([p, q[1], b, K, skillnad ? 1 : 0]); facit.push([p, ra]); p += ra.length + (4 - ra.length % 4) % 4; bitar.push(plan(ra, q[1], b, K, skillnad)); } else u[k] = q && typeof q === 'object' && !Array.isArray(q) ? ny(q) : q; } return u; };
  const h = ny(head), hj = Buffer.from(JSON.stringify({ head: h, langd: p, L })), l = Buffer.alloc(4); l.writeUInt32LE(hj.length); const ut = zlib.deflateRawSync(Buffer.concat([l, hj, ...bitar]), { level: 9, memLevel: 9 });
  const t = Buffer.from(upp.packaUpp(ut).buf); for (const [p, ra] of facit) if (!t.subarray(p, p + ra.length).equals(ra)) throw new Error('packningen ändrade något'); return ut;
}
function plan(ra, n, b, K, skillnad) { const N = n / K, ut = Buffer.alloc(n * b); let j = 0; for (let c = 0; c < K; c++) { let f = 0; for (let i = 0; i < N; i++, j++) { const x = b === 2 ? ra.readUInt16LE((i * K + c) * 2) : ra[i * K + c], e = skillnad ? x - f : x; f = x; if (b === 1) ut[j] = e & 255; else { const s = e << 16 >> 16, z = (s << 1 ^ s >> 31) & 65535; ut[j] = z & 255; ut[n + j] = z >> 8; } } } return ut; }
/** Ger { namn: { v: version, js: filens text } } */
export function delar() {
  const F = oppna('figurer.bin'), { malvakt, mamma, ...tjejer } = F.head, B = F.head.B, D = { tjejer: packa({ head: tjejer, data: F.data }, true), gaster: packa({ head: { malvakt, mamma, B }, data: F.data }, true), klader: packa(oppna('klader.bin'), false), syskon: packa(oppna('syskon.bin'), false), heja: las('heja.bin') }, ut = {};
  for (const k in D) ut[k] = { v: crypto.createHash('sha1').update(D[k]).digest('hex').slice(0, 8), js: `(window.DEL??={}).${k}="${D[k].toString('base64')}"` }; return ut;
}
