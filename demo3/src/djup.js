// Djup i världen: det man ser långt borta är platsen eller den man möter sedan. Samma former som på riktigt, bara längre bort.
// Ett landmärke räknas om i hörnen från kamerans plats, så det ligger rätt i varje bild utan att något flyttas i förväg.
import * as T from 'three';
const { max, min } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, mjuk01 = t => t * t * (3 - 2 * t);
/** Materialet på det som är långt borta. uP: sidled från kameran (andel av avståndet), avstånd, höjd. uZ: djupet det ritas på, mellan kulisserna. uD: hur mycket diset täcker */
export const fjarrMaterial = ({ dis, z, ljus = 1 }) => new T.ShaderMaterial({ fog: false, uniforms: { uP: { value: new T.Vector3(.3, 120, 0) }, uZ: { value: z }, uDis: { value: new T.Color(dis) }, uD: { value: .5 }, uL: { value: ljus } },
  vertexShader: `attribute vec3 color; varying vec3 c; uniform vec3 uP; uniform float uZ, uL; void main(){ vec4 q = vec4(position, 1.); vec3 n = normal;
    #ifdef USE_INSTANCING
    q = instanceMatrix * q; n = mat3(instanceMatrix) * n;
    #endif
    vec3 l = mat3(modelMatrix) * q.xyz + vec3(uP.x * uP.y, uP.z - cameraPosition.y, 0.); l.z -= uP.y; float s = (cameraPosition.z - uZ) / max(1., -l.z); n = normalize(mat3(modelMatrix) * n); c = color * uL * (.55 + .45 * max(0., dot(n, normalize(vec3(-.4, .6, .7))))); gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + l * s, 1.); }`,
  fragmentShader: 'varying vec3 c; uniform vec3 uDis; uniform float uD; void main(){ gl_FragColor = vec4(mix(c, uDis, uD), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
export const fjarr = (g, m, till, antal = 0) => { const o = antal ? new T.InstancedMesh(g, m, antal) : new T.Mesh(g, m); o.frustumCulled = false; o.castShadow = o.receiveShadow = false; till.add(o); return o; };
/** Avståndet krymper jämnt för ögat (1/avståndet) när man går från x0 till x1 */
export const narmare = (x, x0, x1, d0, d1) => 1 / mix(1 / d0, 1 / d1, clamp((x - x0) / (x1 - x0)));
/** Någon passerar långt borta när man kommer till vid. Vägen räknas från kameran, så att man hinner se den hur fort man än springer. En gång per försök. */
export const passager = L => { const S = L.map(() => ({ T: -1 })); return { nolla() { for (const s of S) s.T = -1; }, /** ger { i, u, T, o } för den som pågår, annars null */ steg(dt, x) { let ut = null; L.forEach((o, i) => { const s = S[i]; if (s.T < 0 && x > o.vid && x < (o.slut ?? o.vid + 30)) s.T = 0; if (s.T >= 0 && s.T < o.tid) { s.T += dt; ut = { i, o, T: s.T, u: clamp(s.T / o.tid) }; } }); return ut; } }; };
export { mjuk01 };
