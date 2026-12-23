// En riktig fotboll: 12 svarta femhörningar och 20 vita sexhörningar, med sydda sömmar och lätt pösiga rutor. Mönstret räknas fram ur riktningen, så det är skarpt i alla storlekar.
import * as T from 'three';
const G = (1 + Math.sqrt(5)) / 2, norm = P => P.map(p => new T.Vector3(...p).normalize()), HORN = [], SIDA = [];
for (const a of [1, -1]) for (const b of [G, -G]) HORN.push([0, a, b], [a, b, 0], [b, 0, a]);
for (const a of [1, -1]) for (const b of [1, -1]) { for (const c of [1, -1]) SIDA.push([a, b, c]); SIDA.push([0, a / G, b * G], [a / G, b * G, 0], [b * G, 0, a / G]); }
const lista = (n, P) => `const vec3 ${n}[${P.length}] = vec3[${P.length}](${norm(P).map(v => `vec3(${v.x.toFixed(5)}, ${v.y.toFixed(5)}, ${v.z.toFixed(5)})`).join(', ')});`;
let mat = null; const material = () => { if (mat) return mat; mat = new T.MeshStandardMaterial({ roughness: .34, metalness: 0 });
  mat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vD; ${lista('HO', HORN)} ${lista('SI', SIDA)}
      // rutan man är i är den vars plan ligger längst ut: avstånden kommer ur den stympade ikosaedern. x = avstånd till närmaste söm, y = 1 i svart ruta, zw längs sömmen
      vec4 ruta(vec3 d, out vec3 mitt){ float a = 0., b = 0., sv = 0.; vec3 m = vec3(0.), m2 = vec3(0.); for (int i = 0; i < 12; i++) { float q = dot(d, HO[i]) / 2.32744; if (q > a) { b = a; m2 = m; a = q; m = HO[i]; sv = 1.; } else if (q > b) { b = q; m2 = HO[i]; } } for (int i = 0; i < 20; i++) { float q = dot(d, SI[i]) / 2.26728; if (q > a) { b = a; m2 = m; a = q; m = SI[i]; sv = 0.; } else if (q > b) { b = q; m2 = SI[i]; } } mitt = m; return vec4((a - b) * 2.3, sv, dot(d, normalize(cross(m, m2))), 0.); }`)
      .replace('#include <color_fragment>', `vec3 mitt, dR = normalize(vD); vec4 ru = ruta(dR, mitt); float w = fwidth(ru.x) + .0015, som = 1. - smoothstep(.010, .010 + w, ru.x), nara = 1. - smoothstep(.0, .085, ru.x);
        vec3 col = mix(vec3(.93, .93, .94), vec3(.022, .022, .026), ru.y); col *= 1. - .16 * nara * (1. - ru.y); col = mix(col, mix(vec3(.30), vec3(.012), ru.y), som * .85);
        float sty = smoothstep(.30, .42, abs(fract(ru.z * 15.) - .5)) * smoothstep(.016, .022, ru.x) * (1. - smoothstep(.040, .046, ru.x)); col = mix(col, mix(vec3(.55), vec3(.42), ru.y), sty * .55 * smoothstep(.02, .004, w)); diffuseColor.rgb = col;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 ut = normalize(mitt - dR * dot(mitt, dR) + 1e-5); normal = normalize(normal - normalize((viewMatrix * vec4(0.)).xyz + normalMatrixB * ut) * .34 * nara * nara); }`)
      .replace('varying vec3 vD;', 'varying vec3 vD; uniform mat3 normalMatrix;').replaceAll('normalMatrixB', 'normalMatrix').replace('normalize((viewMatrix * vec4(0.)).xyz + normalMatrix * ut)', 'normalize(normalMatrix * ut)'); };
  mat.customProgramCacheKey = () => 'fotboll'; return mat; };
export const fotboll = (r, d = 5) => { const g = new T.IcosahedronGeometry(r, d), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); n.setXYZ(i, v.x, v.y, v.z); } const o = new T.Mesh(g, material()); o.castShadow = o.receiveShadow = true; return o; };
