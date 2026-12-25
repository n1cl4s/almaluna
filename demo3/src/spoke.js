// Tävla mot dig själv: det snabbaste varvet på varje bana sparas, och nästa gång springer det bredvid som en flicka av ljus.
// Tio lägen i sekunden sparas som korta heltal (alma3d-spoke-<bana>), ungefär 8 kB för en bana på hundra sekunder.
import * as T from 'three'; import { Flicka } from './flicka.js'; import { FX } from './kvalitet.js';
const HZ = 10, SKALA = 20, UTAN = ['cykel', 'emporia'], NYCKEL = 'alma3d-spoke-', { abs, min, max, floor, hypot, round } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const packa = L => { const u = new Uint8Array(new Int16Array(L).buffer); let s = ''; for (let i = 0; i < u.length; i += 4096) s += String.fromCharCode(...u.subarray(i, i + 4096)); return btoa(s); }, packaUpp = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Int16Array(u.buffer); };
// banor som byggts om får ett nytt nummer, så att spöket inte springer den gamla vägen
const OM = { godis: 2 }, nyck = id => NYCKEL + id + (OM[id] ? '-' + OM[id] : ''); const las = id => { try { const q = JSON.parse(localStorage.getItem(nyck(id)) || 'null'); return q && q.d ? { tid: q.t, luna: q.l, d: packaUpp(q.d) } : null; } catch { return null; } };
/** Det bästa varvet på en bana, för den som vill utmana en kompis */
export const varvet = id => UTAN.includes(id) ? null : las(id);
export const tidText = t => `${floor(t / 60)}:${String(floor(t % 60)).padStart(2, '0')},${floor(t * 10 % 10)}`;
export function spoke({ scen, data, KAN, utm = null }) {
  let id = '', kompis = false, nu = null, L = [], t = 0, klar = false, luna = 0, text = '', f = null, al = 0; const u = { a: { value: 0 }, f: { value: new T.Color('#8fe0ff') } };
  const mat = skinn => new T.ShaderMaterial({ transparent: true, depthWrite: true, fog: false, uniforms: u, side: skinn ? T.FrontSide : T.DoubleSide, vertexShader: '#include <common>\n#include <skinning_pars_vertex>\nvarying float k; varying float h; void main(){ #include <beginnormal_vertex>\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\n vec4 e = modelViewMatrix * vec4(transformed, 1.); vec3 n = normalize(normalMatrix * objectNormal); k = 1. - abs(dot(n, normalize(-e.xyz))); h = position.y; gl_Position = projectionMatrix * e; }'.replace('{ #', '{\n#'), fragmentShader: `varying float k, h; uniform float a; uniform vec3 f; void main(){ float r = k * k; gl_FragColor = vec4(mix(f * ${skinn ? '.55' : '.40'}, vec3(1.), smoothstep(.25, .8, k)) * 1.1, a * (${skinn ? '.34 + .66' : '.22 + .40'} * r)); }` });
  // figuren delar form med den riktiga. Bara den enklare skuggformen ritas, för mer syns ändå inte
  const skapa = vem => { f = new Flicka(vem, data[vem], scen); for (const [o, s] of [[f.mesh, 1], [f.hm, 0]]) { o.material.dispose(); o.material = mat(s); o.castShadow = o.receiveShadow = false; o.renderOrder = 6; o.userData.lager = FX; o.layers.set(FX); o.visible = false; } const g = f.mesh.geometry, q = g.userData.skugga; f.mesh.onBeforeShadow = f.mesh.onAfterShadow = () => {}; if (q) { f.mesh.onBeforeRender = () => g.setDrawRange(q[0], q[1]); f.mesh.onAfterRender = () => g.setDrawRange(0, q[0]); } };
  const nolla = () => { L = []; t = 0; klar = false; luna = 0; text = ''; al = 0; };
  return {
    get tid() { return t; }, get text() { return text; }, get har() { return !!nu; }, get kompis() { return kompis ? utm.tid : 0; }, get figur() { return f; }, nolla,
    bana(ny) { id = ny; nolla(); kompis = !!utm && utm.id === ny; u.f.value.set(kompis ? '#ffb347' : '#8fe0ff'); nu = UTAN.includes(ny) ? null : kompis ? utm : las(ny); if (nu && !f) skapa(nu.luna ? 'luna' : 'alma'); if (f) { f.mesh.visible = f.hm.visible = false; f.nyHar = true; } },
    steg(dt, S, spelar, kx, FL) {
      if (UTAN.includes(id)) return; if (spelar && !klar) { t += dt; while (L.length / 3 < t * HZ && L.length < 3 * HZ * 900) { L.push(round(S.x * SKALA), round(clamp(S.y, -1600, 1600) * SKALA), (S.mark ? 1 : 0) | (S.dir < 0 ? 2 : 0) | (S.vem === 'luna' ? 4 : 0) | (S.glid ? 8 : 0) | (S.rutsch ? 16 : 0)); luna += S.vem === 'luna' ? 1 : -1; } }
      if (!f) return; if (!nu || !spelar) { f.mesh.visible = f.hm.visible = false; return; }
      const D = nu.d, n = D.length / 3, q = t * HZ, i = min(n - 2, floor(q)); if (i < 0) return; const j = i * 3, e = clamp(q - i), hopp = abs(D[j + 3] - D[j]) > 3 * SKALA, x = (hopp ? D[j] : D[j] + (D[j + 3] - D[j]) * e) / SKALA, y = (D[j + 1] + (hopp ? 0 : D[j + 4] - D[j + 1]) * e) / SKALA, fl = D[j + 2], vx = hopp ? 0 : (D[j + 3] - D[j]) / SKALA * HZ, vy = hopp ? 0 : (D[j + 4] - D[j + 1]) / SKALA * HZ;
      // nära någon av tjejerna syns den inte alls, för då ser det ut som om de själva lyser
      const nara = min(hypot(x - FL.alma.pos.x, y - FL.alma.pos.y), hypot(x - FL.luna.pos.x, y - FL.luna.pos.y)), vill = q >= n - 1 || hopp ? 0 : clamp((nara - 2.6) / 2) * .85, syns = abs(x - kx) < 17; al += (vill - al) * (1 - Math.exp(-6 * dt)); u.a.value = al; f.mesh.visible = f.hm.visible = syns && al > .02; if (!syns) { f.nyHar = true; return; }
      f.pos.set(x, y, -.55); f.uppdatera(dt, { skala: 1, mark: !!(fl & 1), vx: abs(vx), vy, max: KAN.alma.max, dir: fl & 2 ? -1 : 1, glid: false, rutsch: !!(fl & 16), lut: 0, volt: 0 });
    },
    // i mål: var det snabbare än förut sparas varvet
    mal() { if (klar || UTAN.includes(id) || t < 5) return; klar = true; const forr = las(id)?.tid; if (!forr || t < forr) { text = forr ? ` · ${tidText(t)}, ${(forr - t).toFixed(1).replace('.', ',')} s snabbare!` : ` · ${tidText(t)}`; try { localStorage.setItem(nyck(id), JSON.stringify({ t: +t.toFixed(2), l: luna > 0 ? 1 : 0, d: packa(L) })); } catch { /* lagringen är full eller låst */ } if (!kompis) nu = las(id) || nu; } else text = ` · ${tidText(t)}, bäst ${tidText(forr)}`; if (kompis) { const d = utm.tid - t; text = ` · ${tidText(t)}, ${Math.abs(d).toFixed(1).replace('.', ',')} s ${d > 0 ? 'före' : 'efter'} kompisen`; return d > 0 ? 1 : -1; } },
  };
}
