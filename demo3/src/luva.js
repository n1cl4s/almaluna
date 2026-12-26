// Lunas luva när den är uppfälld: ett mjukt skal i samma tyg som hoodien, öppet runt ansiktet och löst baktill.
// Den sitter mellan huvudet och bröstkorgen, och fälls upp bakifrån. Nedfälld är den en del av hoodiens egen form.
import * as T from 'three';
const { sin, cos, PI, exp, max, min, abs } = Math, ss = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Banorna där hon har luvan uppe hela tiden: kallt, mörkt eller läskigt */
export const LUVBANOR = new Set([]); // tom: luvan är nere överallt. Den satt uppe på glass, klockgrotta, morkskogen och skuggslottet
/** Hur länge hon ska springa riktigt fort innan vinden tar luvan, och hur länge den sitter kvar när hon lugnat sig */
export const LUV = { fart: Infinity /* 1.18 fäller upp den när hon springer fort */, efter: .4, kvar: 3 };
// en punkt på skalet: f går från nacken (0) till kanten runt ansiktet (1), a runt om (0 = rakt upp). Måtten räknas från hakan
const yta = (f, a, ut) => { const w = f * 2.02, s = sin(w), c = cos(a), ner = ss(-.15, -.9, c), vik = (ner * .0035 * sin(a * 5 + f * 6) + .0035 * sin(f * 13 + a * 3)) * ss(.12, .5, f); // vecken
  const bak = exp(-(((f - .38) / .26) ** 2)) * (1 - (1 - ss(-.7, .3, c)) * ss(.05, .5, f)), rx = .174 - .020 * ner, ry = .194 + .074 * ss(.35, -.75, c), rz = .156 + .004 * bak; // tajt baktill: luvan trycker ihop håret mot huvudet
  return [(rx + ut + vik) * s * sin(a), .170 + (ry + ut + vik) * s * c + .010 * bak - .012 * ss(.7, 1, f) * max(0, c), -.032 - (rz + ut + vik) * cos(w) + .016 * ss(.75, 1, f) * max(0, c)]; };
/** hy: hakans höjd i figurens egna mått, så att tygets mönster hamnar rätt */
export const luvNat = hy => { const NU = 56, NV = 22, P = [], FX = [], I = [], lager = (ut, ao, vand, f0 = 0) => { const o = P.length / 3; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const f = f0 + (1 - f0) * j / NV; P.push(...yta(max(.004, f), i / NU * PI * 2, ut)); FX.push(ao(f), 2, 0, 0); if (i < NU && j < NV) { const q = o + j * (NU + 1) + i, t = [q, q + 1, q + NU + 1, q + 1, q + NU + 2, q + NU + 1]; I.push(...(vand ? t.reverse() : t)); } } };
  lager(0, f => 200 + 55 * ss(0, .6, f), true); lager(-.013, f => 40 + 90 * ss(.55, 1, f), false);
  { const o = P.length / 3, R = .0125, M = 8; for (let i = 0; i <= NU; i++) { const a = i / NU * PI * 2, p = yta(1, a, -.006), q = yta(.95, a, -.006), n = [p[0], p[1] - .17, 0], l = Math.hypot(...n) || 1, fr = [p[0] - q[0], p[1] - q[1], p[2] - q[2]], fl = Math.hypot(...fr) || 1; for (let k = 0; k <= M; k++) { const b = k / M * PI * 2; P.push(...[0, 1, 2].map(c => p[c] + R * (cos(b) * n[c] / l + sin(b) * fr[c] / fl))); FX.push(235, 2, 0, 0); if (i < NU && k < M) { const v = o + i * (M + 1) + k; I.push(v, v + M + 1, v + 1, v + 1, v + M + 1, v + M + 2); } } } } // fållen
  for (let i = 1; i < P.length; i += 3) P[i] += hy;
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('fx', new T.BufferAttribute(new Uint8Array(FX), 4)); g.setIndex(I); g.computeVertexNormals();
  const N = g.attributes.normal; for (const o of [0, (NU + 1) * (NV + 1)]) for (let j = 0; j <= NV; j++) { const a = o + j * (NU + 1), b = a + NU, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  return g; };
