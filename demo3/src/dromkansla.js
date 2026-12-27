// Drömbanornas känsla: musiken som andas (lugn, jakt, befriad), de vida vyerna, ljuset som samlas när någon kommer tillbaka, ekot, och krokarna till följeslagaren och det lilla livet.
// Regler: inget händer med kameran under en kombo, inget kräver att man står still, inget lyser över tjejerna och inget blinkar.
import * as T from 'three'; import { foljeslagare } from './foljeslagare.js'; import { smaliv } from './smaliv.js'; import { FX } from './kvalitet.js';
const { sin, cos, PI, abs, hypot, max, min } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mjukt = u => u * u * (3 - 2 * u);
// vyerna: zonen där de börjar, vart blicken glider och hur mycket längre bort kameran går. y0 = minsta höjd för zonen
export const VYER = {
  lysskog: [{ x0: 323, x1: 339, y0: 23, mal: [356, 27], avstand: 1.6 }, { x0: 417, x1: 432, mal: [446, 7], avstand: 1.6 }, { x0: 744.5, x1: 760, mal: [785, 9], avstand: 1.6 }],
  mansjois: [{ x0: 4, x1: 12, mal: [22, 9], avstand: 1.6 }, { x0: 244.5, x1: 252, mal: [270, 9], avstand: 1.6 }],
  mansjo: [{ x0: 4, x1: 12, mal: [22, 9], avstand: 1.6 }, { x0: 281, x1: 290, y0: -.6, mal: [312, 14], avstand: 1.6 }],
  klockgrotta: [{ x0: 6, x1: 14, mal: [24, 6], avstand: 1.6 }, { x0: 243, x1: 250, mal: [262, 7], avstand: 1.6 }, { x0: 381, x1: 396, y0: 22, mal: [404, 24], avstand: 1.6 }],
  molnriket: [{ x0: 4, x1: 12, mal: [22, 11], avstand: 1.6 }, { x0: 349, x1: 361, y0: 18, mal: [374, 28], avstand: 1.6 }, { x0: 908, x1: 932, mal: [945, 12], avstand: 1.6 }],
  svamptrippen: [{ x0: 2, x1: 8, mal: [16, 9], avstand: 1.6 }, { x0: 812, x1: 835, mal: [850, 9], avstand: 1.6 }],
};
const ACCENT = { lysskog: '#8df6ff', mansjo: '#a8ffe0', mansjois: '#a8ecff', klockgrotta: '#ffe6a0', molnriket: '#fff0c0', svamptrippen: '#8dffd8', ljustrad: '#ffe9a0', dimdjungel: '#ffe9a0' }, IN = 2.5, UT = 1.5, HALL = 6, N = 24;
export function dromkansla({ scen, ljud, golv }) {
  const FS = foljeslagare({ scen }), SL = smaliv({ scen, golv }), J = {}, VY = { k: 0, d: 1, x: 0, y: 0 }; let id = null, stilla = 0, jaktT = 0, lossT = 0, jagad = false, lage = 'normal', nu = null, nuT = 0, raw = 0, storst = 0, langKedja = 0;
  // ljusprickarna som dras ihop: en enda ritning med 24 punkter
  const g = new T.BufferGeometry(), start = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = i * 2.399, r = 1.6 * Math.sqrt((i + .5) / N); start.set([cos(a) * r, .9 + sin(a) * r, -.35], i * 3); } g.setAttribute('position', new T.BufferAttribute(start, 3));
  const lj = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, uniforms: { u: { value: 0 }, c: { value: new T.Color() }, px: { value: 1 } }, vertexShader: 'uniform float u, px; varying float a; void main(){ float k = 1. - u * u; vec3 p = vec3(position.x * k, .9 + (position.y - .9) * k, position.z); a = smoothstep(0., .25, u) * smoothstep(1., .86, u); vec4 e = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * e; gl_PointSize = px * .26 / -e.z; }', fragmentShader: 'uniform vec3 c; varying float a; void main(){ float l = length(gl_PointCoord - .5) * 2.; if (l > 1.) discard; gl_FragColor = vec4(c * a * (1. - l) * (1. - l) * 1.6, 1.); }' })); lj.frustumCulled = false; lj.visible = false; lj.renderOrder = 61; lj.userData.lager = FX; lj.layers.set(FX); scen.add(lj); let ljT = 9, ljL = .5;
  const nolla = () => { stilla = jaktT = lossT = nuT = raw = langKedja = 0; jagad = false; nu = null; VY.k = 0; VY.d = 1; VY.x = VY.y = 0; ljT = 9; lj.visible = false; };
  // något farligt inom tio meter
  const faraNara = (S, bana) => (bana.oro?.(S) > 0) || (bana.fi || []).some(f => !f.dod && abs(f.x - S.x) < 10 && abs(f.y - S.y) < 10) || (bana.farliga || []).some(f => { const h = f.h || f; return Number.isFinite(h.x) && !h.borta && hypot(h.x - S.x, (h.y ?? S.y) - S.y) < 10; }) || (bana.hot || []).some(h => !h.borta && abs(h.x - S.x) < 10);
  return { VY, FS, SL, get id() { return id; }, get lage() { return lage; }, get vy() { return nu; }, vyer: () => VYER[id] || [],
    bana(b, bana) { id = ACCENT[b] ? b : null; nolla(); lage = 'normal'; ljud.lage_('normal'); ljud.rymd(id); ljud.dampa(false); FS.bana(!!id, bana); SL.bana(b); for (const z of VYER[b] || []) z.n = 0; if (id) lj.material.uniforms.c.value.set(ACCENT[id]); },
    /** Någon kommer tillbaka till (x, y): ljuset samlas där under sek sekunder. */
    ater(x, y, sek = .5) { if (!id) return; lj.position.set(x, y, 0); ljT = 0; ljL = sek; lj.visible = true; },
    steg(dt, t, { S, folj, bana, spelar, kx, hojd }) {
      if (!id) return; const kombo = S.kedja > 0, lever = S.dod <= 0 && !S.fangad;
      // ---- musiken ----
      stilla = spelar && lever && abs(S.vx) < .3 && abs(S.vy) < .4 && (!folj || abs(folj.vx || 0) < .5) ? stilla + dt : 0;
      const jakt = spelar && lever && !!(bana.jagare?.(S, J) || bana.strid?.()); if (jakt) { jaktT += dt; lossT = 0; jagad = true; } else if (jagad) { lossT += dt; if (!lever) jaktT = 0; if (lossT > .7) { jagad = false; if (jaktT > 3 && spelar && lever) ljud.lage_(lage = 'befriad'); jaktT = 0; } }
      if (kombo) langKedja = max(langKedja, S.kedja); else { if (langKedja >= 10 && S.mark && spelar && lever && !jagad) ljud.lage_(lage = 'befriad'); if (S.mark || !lever) langKedja = 0; }
      const vill = jagad ? 'jakt' : spelar && lever && !kombo && (stilla > 2 || bana.lugn?.(S.x, S.y)) ? 'lugn' : 'normal'; ljud.lage_(vill); if (ljud.takten()) lage = ljud.lage; else if (lage !== 'befriad' || (lossT += dt) > 2) lage = vill;
      ljud.dampa(id === 'mansjo' && S.y < -1); ljud.rymd(id === 'mansjo' && S.y < -1 ? 'under' : id);
      // ---- vyerna ----
      if (!nu && spelar && lever && !kombo && !jagad && !bana.egenVy?.()) for (const z of VYER[id] || []) if (S.x > z.x0 && S.x < z.x1 && S.y > (z.y0 ?? -99) && !z.inne) { if (faraNara(S, bana)) continue; nu = z; nuT = 0; z.inne = 1; storst = z.avstand - 1; if (z.n++) storst *= .7; ljud.svall(2, 3); break; }
      for (const z of VYER[id] || []) if (z.inne && (S.x < z.x0 - 3 || S.x > z.x1 + 3)) z.inne = 0;
      const kvar = nu && nuT < HALL && !kombo && spelar && lever && S.x > nu.x0 - .5 && S.x < nu.x1 + .5 && !faraNara(S, bana); if (nu) nuT += dt; raw = clamp(raw + (kvar ? dt / IN : -dt / UT)); if (nu && !kvar) { VY.mal = nu.mal; nu = raw > 0 ? nu : null; if (nu) nuT = HALL; } const k = VY.k = mjukt(raw), m = nu?.mal || VY.mal; VY.d = 1 + storst * k; if (m) { VY.x = clamp((m[0] - S.x) * .28, -5, 5) * k; VY.y = clamp((m[1] - S.y) * .22, -1, 3.4) * k; }
      // ---- ljuset som samlas ----
      if (ljT < ljL) { ljT += dt; lj.material.uniforms.u.value = clamp(ljT / ljL); lj.material.uniforms.px.value = hojd * 1.8; if (ljT >= ljL) lj.visible = false; }
      FS.steg(dt, t, { S, folj, bana, syns: spelar || lage === 'klar', kombo }); SL.steg(dt, t, { S, folj, bana, kx, spelar: spelar && lever });
    } };
}
