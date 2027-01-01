import { SPELFIGUR_SKALA } from './flicka.js';
import { NY_MILJO, MANATT, NY_RELIEF, NY_DJUP, LOKALT_LJUS_GLSL } from './miljostil.js';
// Bildbehandlingen: kontaktskuggor, lövskuggor, dis, mjuk bakgrund, glöd, solstrålar och färgton. Vad som är på bestäms i kvalitet.js.
import * as T from 'three'; import { GLSL, tid } from './bygge.js';
import { STANDARD } from './teman.js'; import { VAG } from './tripp.js'; import { RUS, RUSKOD } from './rus.js'; import { FOKUS, FOKUSKOD } from './fokus.js'; import { FX } from './kvalitet.js';
// Alla filmens färger kommer ur temats film-block i teman.js. Här ligger de som en enda lång lista med tal, så att två teman eller ljuszoner kan blandas.
const FALT = [['dis', 'fjarr', 'uDis1'], ['dis', 'sol', 'uDis2'], ['dis', 'styrka', 'uDis'], ['dis', 'start', 'uDisS'], ['dis', 'tathet', 'uDisT'], ['ao', 'farg', 'uAoF'], ['ao', 'styrka', 'uAoS'],
  ['lov', 'pa', 'uLov'], ['lov', 'mork', 'uLovM'], ['lov', 'ljus', 'uLovL'], ['stral', 'pa', 'uStrP'], ['stral', 'farg', 'uStrF'], ['stral', 'styrka', 'uStrS'], ['grade', 'skugga', 'uSkug'], ['grade', 'ljus', 'uLjus'], ['grade', 'exp', 'uExp'], ['grade', 'kurva', 'uKurva'], ['grade', 'gronTillRod', 'uGron'], ['grade', 'matning', 'uMatning'], ['regi', 'djup', 'uRegiD'], ['regi', 'skugga', 'uRegiN'], ['regi', 'sol', 'uRegiL'], ['regi', 'styrka', 'uRegiS'], ['regi', 'svamp', 'uRegiSvamp'],
  ['bloom', 'troskel', 'uTro'], ['bloom', 'styrka', 'uGlod'], ['vinjett', 'styrka', 'uVin'], ['vinjett', 'farg', 'uVinF'], ['bak', 'farg', 'uBakF'], ['bak', 'styrka', 'uBakS'], ['luft', 'farg', 'uLuftF'], ['luft', 'styrka', 'uLuftS'], ['luft', 'mark', 'uMarkS'], ['foljDimma', null, 'uFolj'], ['solHimmel', null, 'uSolH'], ['natt', null, 'uNatt'], ['detalj',null,'uDetalj']];
const hamta = (film, a, b) => b ? film?.[a]?.[b] : film?.[a], U = {}, PLATS = []; { let i = 0; for (const [a, b, n] of FALT) { const v = hamta(STANDARD, a, b), k = Array.isArray(v) ? 3 : 1; U[n] = { value: k === 3 ? new T.Vector3() : 0 }; PLATS.push([a, b, U[n], i, k]); i += k; } }
const platt = (film, under) => { const ut = under ? [...under] : []; for (const [a, b, , i, k] of PLATS) { const v = hamta(film, a, b); if (v === undefined) continue; if (k === 1) ut[i] = v; else for (let j = 0; j < 3; j++) ut[i + j] = v[j]; } return ut; };
let bas = platt(STANDARD), nu = [...bas], mal = bas, delen, visad = null;
/** Banans egna filmfärger. Gäller genast. */
export const filmTema = tema => { bas = platt(tema.film, platt(STANDARD)); nu = [...bas]; mal = bas; delen = undefined; visad = null; };
/** En ljuszon får ändra delar av temat, till exempel { lov: { pa: 0 } } inomhus. Färgerna glider dit. */
export const filmZon = (del, dt, direkt) => { if (del !== delen) { delen = del; mal = del ? platt(del, bas) : bas; } const k = direkt ? 1 : 1 - Math.exp(-3 * (dt || 0)); for (let i = 0; i < nu.length; i++) nu[i] += (mal[i] - nu[i]) * k; };
/** Det sömlösa bytet mellan två banor: ta en ögonblicksbild, blanda två av dem och visa blandningen (null = banans egna igen). */
export const filmBild = () => [...(visad || nu)], filmBlanda = (a, b, e) => a.map((v, i) => v + (b[i] - v) * e), filmVisa = v => { visad = v; };
// Med foljDimma tar diset banans dimma och solljus just nu, så att ljuszoner och delar av banan färgar det av sig själva.
const skriv = (scen, ljus) => { const v = visad || nu; for (const [, , u, i, k] of PLATS) if (k === 1) u.value = v[i]; else u.value.set(v[i], v[i + 1], v[i + 2]); if (NY_MILJO) { U.uStrP.value=0; U.uStrS.value=0; } /* Svampdrottningens gråfas får fortfarande ta bort världens färg. */ U.uRegiS.value *= 1 - .95 * U.uRegiSvamp.value * VAG.uGra.value; const e = U.uFolj.value, d = scen.fog?.color, s = ljus.color; if (e > 0 && d) { const a = U.uDis1.value, b = U.uDis2.value; a.set(a.x + (d.r - a.x) * e, a.y + (d.g - a.y) * e, a.z + (d.b - a.z) * e); b.set(b.x + (s.r - b.x) * e, b.y + (s.g - b.y) * e, b.z + (s.b - b.z) * e); } };
// Det som är genomskinligt i spelplanet (sken, ljusfrön, maneter, strålar, partiklar, ringar) skriver inget djup, och filmen skulle ta det för avlägsen bakgrund.
// Därför ligger det i ett eget kameralager, FX, som ritas efter dis, oskärpa och solstrålar men före glöden.
// Kvar i lager 0 är de målade bakgrunderna (de ska vara suddiga), skuggfläckar på marken och belysta ytor som glas och staket. o.userData.lager = 0 eller FX bestämmer själv.
const arFX = o => { const m = Array.isArray(o.material) ? o.material[0] : o.material, z = o.matrixWorld.elements[14], ro = o.renderOrder; if (!m?.transparent || m.polygonOffset) return false; if (!m.depthTest || ro > 60) return true; /* ro över 60: ritas ovanpå mörkret */
  if (m.depthWrite || m.isMeshStandardMaterial) return false; return z > -5.6 && !(ro > 1 && ro < 3 && ro !== 2); };
/** Styrs av auran: lager = kameralagret där flickornas sken ligger, a = om svansen är på, dt = tiden sedan förra bilden */
export const SVANS = { lager: 5, a: 0, dt: 0 };
export const delaLager = scen => { scen.updateMatrixWorld(true); scen.traverse(o => { if (o.isLight) o.layers.enable(FX); else if (o.material) o.layers.set(o.userData.lager ?? (arFX(o) ? FX : 0)); }); };
const V = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const DJUP = `uniform sampler2D tD; uniform vec2 nf; uniform mat4 iP, iV; float zz(vec2 q){ float d = texture2D(tD, q).x; return nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); }
vec3 vy(vec2 q){ float z = zz(q); vec4 p = iP * vec4(q * 2. - 1., .5, 1.); p.xyz /= p.w; return p.xyz * (z / -p.z); }`;
/** Bygger filmbilden för nivån K. Ger { rita, dispose }, så att den kan bytas mot en lättare under spelets gång. */
export function film(R, scen, cam, SOL, ljus, tjejer, niva, syns = () => true, mankallor = () => null, miljokallor = () => null) {
  const K = { ...niva }, N = K.bloomNiva, DEF = `${K.ao ? '#define AO\n' : ''}#define STRAL_STEG ${K.stralSteg}\n#define AO_STEG ${K.aoSteg || 14}\n#define AO_SUD ${K.aoSud || 2}\n${K.djup ? '#define DJUPT\n' : ''}`, alla = [], mat_ = [];
  const rt = (o = {}) => { const r = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, ...o }); alla.push(r); return r; }, A = rt({ samples: K.msaa, depthBuffer: true, depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType) }), B = rt({ depthBuffer: !K.dof }), E = K.dof ? rt({ depthBuffer: true }) : B, AO = K.ao && rt(), AO2 = K.ao && rt(), BL = K.djup && rt(), BL2 = K.djup && rt(), ST = rt(), ner = Array.from({ length: N }, () => rt()), upp = Array.from({ length: N - 1 }, () => rt());
  const G = { tD: { value: A.depthTexture }, nf: { value: new T.Vector2() }, iP: { value: cam.projectionMatrixInverse }, iV: { value: cam.matrixWorld }, px: { value: new T.Vector2() }, fok: { value: 12 }, fokL: { value: 12 }, uSol: { value: SOL }, uSp: { value: new T.Vector3() }, asp: { value: 1 }, ...tid, ...U };
  // Passet som skriver E är sist före FX-lagret: det lägger på solstrålarna och skriver av A:s djup, så att FX hamnar rätt bakom och framför figurerna.
  // Det kostar en enda ny yta på full och ingen på latt. Alternativet, att rita FX i A, hade krävt en kopia av djupet och ändå gjort dem suddiga.
  const SISTA = 'uniform sampler2D tS; uniform float uStrP, uStrS; uniform vec3 uStrF; vec3 sista(vec3 c){ gl_FragDepth = texture2D(tD, u).x; return c + uStrF * texture2D(tS, u).x * exp(-length((u - uSp.xy) * vec2(asp, 1.)) * .85) * uStrS * uStrP; }', mDjup = m => Object.assign(m, { depthTest: true, depthWrite: true, depthFunc: T.AlwaysDepth });
  const mat = (f, un = {}) => { const m = new T.ShaderMaterial({ uniforms: { ...G, tC: { value: null }, ...un }, vertexShader: V, fragmentShader: DEF + 'varying vec2 u; uniform sampler2D tC; uniform vec2 px; uniform float fok, fokL, uT, asp; uniform vec3 uSol, uSp;' + f, depthTest: false, depthWrite: false }); mat_.push(m); return m; };
  const mAO = K.ao && mat(`${DJUP} uniform float uDetalj; void main(){ vec3 p = vy(u); if (-p.z > 90.) { gl_FragColor = vec4(1.); return; } vec3 n = normalize(cross(dFdx(p), dFdy(p))); float a = 6.283 * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))), s = 0., r = .95;
    for (int i = 0; i < AO_STEG; i++) { float k = (float(i) + .5) / float(AO_STEG), an = a + float(i) * 2.4; vec2 q = u + vec2(cos(an), sin(an) * asp) * k * r * .98 / -p.z; vec3 d = vy(q) - p; float l = length(d) + 1e-4; float contact=max(0., dot(d / l, n) - .12) * smoothstep(r * 1.5, r * .3, l);
      ${NY_DJUP?`float same=1.-smoothstep(.48,1.12,abs(d.z)); contact*=mix(1.,same*(1.+.23*(1.-smoothstep(.13,.75,l))),uDetalj);`:""} s+=contact; }
    gl_FragColor = vec4(vec3(clamp(1. - s / float(AO_STEG) * 2.5, 0., 1.)), 1.); }`);
  const mSud = K.ao && mat(`${DJUP} void main(){ float z = zz(u), s = 0., w = 0.; for (int i = -AO_SUD; i <= AO_SUD; i++) for (int j = -AO_SUD; j <= AO_SUD; j++) { vec2 q = u + vec2(i, j) * px * (AO_SUD > 1 ? 2. : 1.7); float k = 1. / (.02 + abs(zz(q) - z)); s += texture2D(tC, q).x * k; w += k; } gl_FragColor = vec4(vec3(s / w), 1.); }`);
  const GG = [new T.Vector3(0, 0, -12), new T.Vector3(0, 0, -12)]; // flickornas mitt, sett från kameran
  const ML=Array.from({length:8},()=>new T.Vector4()), MF=Array.from({length:8},()=>new T.Vector4()), MN={value:0}, EL={value:0};
  // Djup på telefonen: det som är långt bort suddas i en fjärdedels storlek. Varje punkt väger lika mycket som den är långt bort,
  // så att tjejerna och banan aldrig smetar ut sig i bakgrunden och får ett sken runt sig.
  const LANGT = NY_MILJO ? 'float langt(float z){ return smoothstep(fokL + 13., fokL + 50., z); }' : 'float langt(float z){ return smoothstep(fokL + 7., fokL + 36., z); }';
  const mBl = K.djup && mat(`${DJUP} ${LANGT} void main(){ vec4 s = vec4(0.); for (int i = 0; i < 4; i++) { vec2 q = u + (vec2(i & 1, i >> 1) * 2. - 1.) * px; float w = langt(zz(q)); s += vec4(clamp(texture2D(tC, q).rgb, 0., 6.), 1.) * w; } gl_FragColor = s * .25; }`), mBl2 = K.djup && mat('void main(){ vec4 s = vec4(0.); for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) s += texture2D(tC, u + vec2(i, j) * px * 1.15) * float((2 - abs(i)) * (2 - abs(j))); gl_FragColor = s / 16.; }');
  const mA = mat(`uniform sampler2D tAO, tBl; uniform vec3 uF[2], uG[2], uBakF, uLuftF, uDis1, uDis2, uAoF, uLovM, uLovL, uRegiD, uRegiN, uRegiL; uniform vec4 uManL[8], uManF[8]; uniform float uMiljoL; uniform float uRegiS, uLov, uDis, uDisS, uDisT, uAoS, uBakS, uLuftS, uMarkS, uMatning, uDetalj; ${DJUP} ${K.dof ? '' : SISTA} ${GLSL} ${LANGT} float figur(vec3 w){ float m = 0.; for (int i = 0; i < 2; i++) { vec3 d = (w - uF[i]) / ${SPELFIGUR_SKALA.toFixed(2)}; float y = clamp(d.y, .3, 1.35); m = max(m, smoothstep(.75, .5, length(vec3(d.x, d.y - y, d.z))) * smoothstep(.02, .10, d.y)); } return m; } void main(){ vec3 c = max(texture2D(tC, u).rgb, vec3(0.)); vec3 p = vy(u); float z = -p.z;
#ifdef DJUPT
 vec4 bl = texture2D(tBl, u); float lz = langt(z); if (bl.a > .001) c = mix(c, bl.rgb / bl.a, min(1., lz * ${NY_MILJO ? '.48' : '1.6'}) * smoothstep(0., .06, bl.a));
#endif
 if (z < 250.) { vec3 w = (iV * vec4(p, 1.)).xyz; float fi = figur(w);
#ifdef AO
 float ao = mix(1., mix(texture2D(tAO, u).x, 1., fi * .85), uAoS); c *= mix(uAoF, vec3(1.), ao);
#endif

      vec2 q = w.xz - uSol.xz * w.y / uSol.y; q += .10 * vec2(sin(uT * .7 + q.y), cos(uT * .5 + q.x)); float f = fbm(q * .55 + 3.) * .62 + fbm(q * 1.7 + 9.) * .38, l = smoothstep(.40, .56, f), nar = smoothstep(75., 30., z) * (1. - fi); c *= 1. + fi * vec3(.24, .20, .16); c *= mix(vec3(1.), mix(uLovM, uLovL, l), nar * uLov);
      float dis = 1. - exp(-max(0., z - fokL - uDisS) * uDisT); float mot = exp(-length((u - uSp.xy) * vec2(asp, 1.)) * 1.3); c = mix(c, mix(uDis1, uDis2, mot), dis * uDis);
      // Mättnad i befintligt pass: masken skyddar flickornas hud och naturliga hårfärger.
      float lm = dot(c, vec3(.2126, .7152, .0722)); c = max(mix(vec3(lm), c, 1. + uMatning * (1. - fi)), vec3(0.));
      // Färgregi i tre plan med samma djup och figurmask som redan finns. Även egna banmaterial får djup.
      float fri = (1. - fi) * uRegiS, fjarr = smoothstep(fokL + 3., fokL + 29., z);
      float nara = (1. - smoothstep(fok - 5., fok - 1.8, z)) * (.42 + .58 * (1. - smoothstep(.10, .62, u.y)));
      float spelplan = (1. - fjarr) * (1. - nara);
      // En varm, mjuk diagonal av ljus genom spelplanet. Mörka blad i förgrunden förblir mörka.
      float strimma = ${NY_MILJO ? '1. - smoothstep(.1, .95, length((u - vec2(.48,.53)) * vec2(.95,1.15)))' : '1. - smoothstep(.04, .54, abs(u.x + u.y * .70 - .88))'};
      float glod = smoothstep(.72, 2.2, lm);
      vec3 reg = c * mix(vec3(1.), uRegiN, nara * .95);
      reg *= mix(vec3(1.), uRegiL, spelplan * (.34 + .66 * strimma) * (1. - glod));
      // Fjärran blir målade färgplan, men textur, skuggor och glödande mål finns kvar.
      vec3 malt = mix(reg, uRegiD * (.24 + .86 * min(lm, 1.8)), ${NY_MILJO ? '.32' : '.70'} * (1. - glod));
      reg = mix(reg, malt, fjarr);
      c = max(mix(c, reg, fri), vec3(0.));
      // Preserve the established hue and bright hazards. Give the middle
      // tones and existing fine details more tonal separation, not more glow.
      if(uDetalj>.001){
        float ll=dot(c,vec3(.2126,.7152,.0722));
        float peak=max(c.r,max(c.g,c.b)), low=min(c.r,min(c.g,c.b));
        float skydd=(1.-smoothstep(.08,.70,fi))*(1.-smoothstep(.65,1.8,peak));
        float dk=uDetalj*skydd;
        float gain=mix(.88,1.13,smoothstep(.035,.36,ll));
        gain=mix(gain,max(gain,1.04),fjarr*.48);
        c *= mix(1.,gain,dk);
        float sat=clamp((peak-low)/max(.01,peak),0.,1.);
        c=max(mix(vec3(ll*mix(1.,gain,dk)),c,1.+dk*.13*(1.-sat)),vec3(0.));
      }
      ${NY_DJUP?`// Separation of solid foreground and playable depth, preserving hue.
      float surfaceL=dot(c,vec3(.2126,.7152,.0722));
      float surfacePeak=max(c.r,max(c.g,c.b));
      float keepD=uDetalj*(1.-smoothstep(.04,.55,fi))*(1.-smoothstep(.70,1.9,surfacePeak));
      float depthFront=(1.-smoothstep(fok-5.,fok-1.6,z));
      float depthMiddle=smoothstep(fok-2.8,fok+.4,z)*(1.-smoothstep(fok+7.,fok+23.,z));
      float depthFar=smoothstep(fokL+8.,fokL+32.,z);
      float bodyTone=smoothstep(.026,.29,surfaceL);
      c*=1.+keepD*(depthMiddle*.13*bodyTone-depthFront*.13-depthFar*.085*(1.-bodyTone));
      `:""}
      ${NY_RELIEF ? `// Light reflected by existing scenery, not screen-space glow.
      // Apply before bloom, keep hazards, character colours and deep shadows.
      if(uMiljoL>.001){
        float peak=max(c.r,max(c.g,c.b)), lum=dot(c,vec3(.2126,.7152,.0722));
        float reveal=0.; vec3 tint=vec3(0.);
        for(int i=0;i<8;i++){
          if(uManL[i].w<=0.)continue;
          vec3 d=(p-uManL[i].xyz)/vec3(1.,.85,.78);
          float k=(1.-smoothstep(.10,1.,length(d)/uManL[i].w))*uManF[i].w;
          reveal=max(reveal,k); tint=max(tint,uManF[i].rgb*k);
        }
        float keep=(1.-smoothstep(.04,.65,fi))*(1.-smoothstep(.65,1.8,peak))*uMiljoL;
        float surface=smoothstep(.012,.10,lum);
        c *= 1.+keep*reveal*.52;
        c += c*tint*keep*.22*surface;
        // Nearby objects stand out; the distant silhouette remains dark.
        c *= 1.-keep*(1.-reveal)*nara*.09;
      }` : ''}
      ${NY_MILJO ? `// Real surface-depth illumination: a subtle warm/cool reveal behind the characters,
      // in linear light and before bloom. Preserve the girls, and already luminous objects.
      float lp = 0.; for(int i=0;i<2;i++){if(uG[i].z>-.51)continue;
        float dd=length((p-uG[i])/vec3(4.5,3.8,3.9)); lp=max(lp,1.-smoothstep(.15,1.,dd));}
      float helder=1.-smoothstep(.40,1.8,max(c.r,max(c.g,c.b)));
      c *= 1.+.32*lp*(1.-fi)*helder;` : ''}
      }
      // ljusa banor: det som är långt bort blir ljusare och blekare, och det man springer på mörkare och mer mättat. Flickorna rörs inte
      if (uLuftS + uMarkS > .001) { float l = dot(c, vec3(.2126, .7152, .0722)), lk = smoothstep(fokL + 5., fokL + 26., z) * uLuftS * mix(1., .40, step(250., z)); /* himlen behåller mer av sin egen färg */ c = mix(mix(c, vec3(l), lk * .6), uLuftF, lk);
        if (uMarkS > .001) { vec3 w = (iV * vec4(p, 1.)).xyz; float fri = 1.; for (int i = 0; i < 2; i++) { vec3 d = (w - uF[i]) / ${SPELFIGUR_SKALA.toFixed(2)}; fri = min(fri, smoothstep(.62, .95, length(vec3(d.x, d.y - clamp(d.y, .15, 1.65), d.z)))); } float mk = (1. - smoothstep(fok + 2.5, fok + 6., z)) * fri * uMarkS; l = dot(c, vec3(.2126, .7152, .0722)); c = max(mix(vec3(l), c, 1. + .38 * mk), vec3(0.)) * (1. - .36 * mk); } }
      // bakom flickorna drar bakgrunden sig mot en mellanton, brett och mjukt som ett dis. Då syns både den svarta tröjan och de vita byxorna, på mörka och ljusa banor. Inget läggs på dem själva
      if (uBakS > .001) { float bk = 1.; for (int i = 0; i < 2; i++) { vec2 q = (p.xy / z + uG[i].xy / uG[i].z) * uG[i].z * vec2(.40, .60); bk *= 1. - exp(-dot(q, q)) * smoothstep(.25, 1.7, z + uG[i].z); } bk = (1. - bk) * uBakS; /* det mörka lyfts, det ljusa dämpas lika många steg */ if (bk > .004) c = mix(mix(c, uBakF, bk), pow(max(c, vec3(.001)), vec3(1. - bk)) * pow(uBakF, vec3(bk)), step(uBakF, c)); }
      gl_FragColor = vec4(${K.dof ? 'c' : 'sista(c)'}, 1.); }`, { uG: { value: GG }, uManL:{value:ML}, uManF:{value:MF}, uMiljoL:EL, tS: { value: ST.texture }, tAO: { value: AO2 ? AO2.texture : null }, tBl: { value: BL2 ? BL2.texture : null }, uF: { value: tjejer } });
  if (!K.dof) mDjup(mA);
  const mNer = mat(`uniform float tro, uTro; void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec2 o = vec2(i & 1, i >> 1) * 2. - 1.; c += min(texture2D(tC, u + o * px).rgb, vec3(6.)); } c *= .25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * mix(1., smoothstep(uTro, uTro + .95, l), tro), 1.); }`, { tro: { value: 0 } });
  const mUpp = mat(`uniform sampler2D tB; void main(){ vec3 c = vec3(0.); for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) c += texture2D(tC, u + vec2(i, j) * px).rgb * float((2 - abs(i)) * (2 - abs(j))); gl_FragColor = vec4(c / 16. + texture2D(tB, u).rgb, 1.); }`, { tB: { value: null } });
  const mSt = mat(`${DJUP} void main(){ const float n = float(STRAL_STEG); vec2 d = (uSp.xy - u) / n; float s = 0., w = 1.; vec2 q = u + d * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))); for (int i = 0; i < STRAL_STEG; i++) { q += d * .8; vec2 k = clamp(q, .002, .998); s += smoothstep(60., 170., zz(k)) * w; w *= pow(.965, 40. / n); } gl_FragColor = vec4(vec3(s / (.55 * n)), 1.); }`);
  const mDof = K.dof && mDjup(mat(`${DJUP} ${SISTA} float coc(float z){ return ${NY_MILJO ? '.26 * smoothstep(fokL + 12., fokL + 50., z)' : 'smoothstep(fokL + 5., fokL + 34., z)'} + smoothstep(fok - 2.6, fok - 7., z) * 1.3; }
    void main(){ vec3 c = texture2D(tC, u).rgb; float z0 = zz(u), c0 = coc(z0), w = 1.; for (int i = 0; i < 28; i++) { float k = sqrt((float(i) + .5) / 28.), a = float(i) * 2.39996; vec2 q = u + vec2(cos(a) / asp, sin(a)) * k * .0065 * max(c0, .0); float cz = coc(zz(q)), v = step(k * .55, cz) * smoothstep(0., .1, c0); vec3 s = texture2D(tC, q).rgb; v *= 1. + .5 * min(3., dot(s, vec3(.3))); c += s * v; w += v; } c /= w; gl_FragColor = vec4(sista(c), 1.); }`, { tS: { value: ST.texture } }));
  const mUt = mat(`uniform float uGron, uGlod, uExp, uKurva, uVin, uSkala, uNatt; uniform vec3 uSkug, uLjus, uVinF, uG[2]; uniform mat4 iP, iV; uniform sampler2D tG; ${RUSKOD} ${FOKUSKOD} vec3 h(vec2 o){ return min(texture2D(tC, uq + o * px).rgb, vec3(4.)); } float lj(vec3 c){ float l = dot(c, vec3(.299, .587, .114)); return sqrt(l / (1. + l)); }
    // kantutjämning längs figurernas konturer, så att de inte blir taggiga när telefonen förstorar bilden
    vec3 mjuk(vec3 m){ float a = lj(h(vec2(-1., -1.))), b = lj(h(vec2(1., -1.))), c = lj(h(vec2(-1., 1.))), d = lj(h(vec2(1., 1.))), e = lj(m), lo = min(e, min(min(a, b), min(c, d))), hi = max(e, max(max(a, b), max(c, d))); if (hi - lo < max(.035, hi * .12)) return m;
      vec2 r = vec2((c + d) - (a + b), (a + c) - (b + d)); r = clamp(r / (min(abs(r.x), abs(r.y)) + max((a + b + c + d) * .03, .008)), -6., 6.); vec3 p = .5 * (h(r * -.1667) + h(r * .1667)), q = p * .5 + .25 * (h(r * -.5) + h(r * .5)); float l = lj(q); return l < lo || l > hi ? p : q; }
    // Uppskalning: banan ritas i färre punkter än skärmen har, och här räknas skärmens punkter fram. Varje kant följs i sin egen riktning i stället för att dras ut mjukt,
    // och det som är nära (figurerna och spelplanet) vässas en aning extra. Idén är densamma som i AMD FSR 1 (MIT). Färgen trycks ihop först, så att starkt ljus inte ger taggiga kanter.
    vec3 tr(vec2 p){ vec3 c = max(texture2D(tC, p).rgb, vec3(0.)); return c / (1. + max(c.r, max(c.g, c.b))); } float tl(vec3 c){ return c.g + .5 * (c.r + c.b); }
    void lut(inout vec2 d, inout float len, float w, float a, float b, float c, float e, float g){ float dc = g - c, cb = c - b; d.x += (g - b) * w; float lx = clamp(abs(g - b) / max(max(abs(dc), abs(cb)), 1e-4), 0., 1.); len += lx * lx * w; dc = e - c; cb = c - a; d.y += (e - a) * w; float ly = clamp(abs(e - a) / max(max(abs(dc), abs(cb)), 1e-4), 0., 1.); len += ly * ly * w; }
    vec3 skarp(vec2 uv, float z){ vec2 pp = uv / px - .5, f = fract(pp), o = (floor(pp) + .5) * px; vec3 t[12]; vec2 k[12]; float l[12];
      k[0] = vec2(0., -1.); k[1] = vec2(1., -1.); k[2] = vec2(-1., 0.); k[3] = vec2(0.); k[4] = vec2(1., 0.); k[5] = vec2(2., 0.); k[6] = vec2(-1., 1.); k[7] = vec2(0., 1.); k[8] = vec2(1.); k[9] = vec2(2., 1.); k[10] = vec2(0., 2.); k[11] = vec2(1., 2.);
      t[3] = tr(o); t[4] = tr(o + vec2(px.x, 0.)); t[7] = tr(o + vec2(0., px.y)); t[8] = tr(o + px); l[3] = tl(t[3]); l[4] = tl(t[4]); l[7] = tl(t[7]); l[8] = tl(t[8]);
      // jämna ytor som himmel och mark behöver bara en vanlig mjuk förstoring. Det sparar det mesta av arbetet
      float lo = min(min(l[3], l[4]), min(l[7], l[8])), hi = max(max(l[3], l[4]), max(l[7], l[8])); if (hi - lo < .022 + hi * .018) { vec3 c = mix(mix(t[3], t[4], f.x), mix(t[7], t[8], f.x), f.y); return c / (1. - min(max(c.r, max(c.g, c.b)), .985)); }
      for (int i = 0; i < 12; i++) { if (i == 3 || i == 4 || i == 7 || i == 8) continue; t[i] = tr(o + k[i] * px); l[i] = tl(t[i]); }
      vec2 d = vec2(0.); float len = 0.; lut(d, len, (1. - f.x) * (1. - f.y), l[0], l[2], l[3], l[7], l[4]); lut(d, len, f.x * (1. - f.y), l[1], l[3], l[4], l[8], l[5]); lut(d, len, (1. - f.x) * f.y, l[3], l[6], l[7], l[10], l[8]); lut(d, len, f.x * f.y, l[4], l[7], l[8], l[11], l[9]);
      float r = dot(d, d); d = r < 3e-5 ? vec2(1., 0.) : d * inversesqrt(r); len *= .5; len *= len; float st = 1. / max(abs(d.x), abs(d.y)); vec2 l2 = vec2(1. + (st - 1.) * len, 1. - .5 * len); float lob = .5 - .29 * len, clp = 1. / lob;
      vec3 c = vec3(0.), mn = min(min(t[3], t[4]), min(t[7], t[8])), mx = max(max(t[3], t[4]), max(t[7], t[8])); float w = 0.;
      for (int i = 0; i < 12; i++) { vec2 v = k[i] - f; v = vec2(dot(v, d), dot(v, vec2(-d.y, d.x))) * l2; float q = min(dot(v, v), clp), b = .4 * q - 1., a = lob * q - 1.; b = 1.5625 * b * b - .5625; a *= a; c += t[i] * b * a; w += b * a; } c /= w;
      vec3 med = (t[0] + t[1] + t[2] + t[5] + t[6] + t[9] + t[10] + t[11]) * .125; float nara = 1. - smoothstep(2.6, 5., abs(z - fok)); c += (c - med) * mix(.06, .24, nara); vec3 sp = (mx - mn) * .03; c = clamp(c, max(mn - sp, vec3(0.)), min(mx + sp, vec3(.985))); return c / (1. - max(c.r, max(c.g, c.b))); }
    // V8: djupare nattsiluetter, bevarade höga ljus och ett läsbart spelplan.
    // Samma djup och figurmask som förut, inga nya texturer eller pass.
    ${NY_MILJO ? LOKALT_LJUS_GLSL : `vec3 nedtoning(vec2 q, float z, vec3 o){
      float bakplan = smoothstep(fokL + 1.8, fokL + 12., z);
      float framplan = 1. - smoothstep(fok - 5., fok - 1.6, z);
      float lum = dot(o, vec3(.2126, .7152, .0722));
      float maxF = max(o.r, max(o.g, o.b));
      float skugga = mix(.35, .25, smoothstep(.08, .42, lum));
      float glod = smoothstep(.62, .94, maxF);
      float skydd = 1. - mix(glod, smoothstep(.72, .97, maxF), uNatt);
      float dunkelt = 1. - smoothstep(.10, .48, lum);
      float extraBak = bakplan * mix(.14, .35, uNatt) * (.65 + .35 * dunkelt);
      float extraFram = framplan * mix(.12, .58, uNatt) * (.35 + .65 * dunkelt);
      float extraSpel = (1. - max(bakplan, framplan)) * uNatt * .10 * dunkelt;
      vec3 varld = vec3(.87 * (1. - bakplan * skugga * (1. - glod)) * (1. - (extraBak + extraFram + extraSpel) * skydd));
      // Svalare svärta i drömvärlden. Färgen i belysta ytor och faror lämnas kvar.
      varld *= mix(vec3(1.), vec3(.67, .84, 1.), uNatt * skydd * dunkelt * max(bakplan, framplan));
      vec4 r = iP * vec4(q * 2. - 1., .5, 1.);
      vec2 ray = r.xy / -r.z;
      vec2 a = abs(ray * (-uG[0].z) - uG[0].xy) / ${SPELFIGUR_SKALA.toFixed(2)}, b = abs(ray * (-uG[1].z) - uG[1].xy) / ${SPELFIGUR_SKALA.toFixed(2)};
      float fa = (1. - smoothstep(.60, .95, a.x)) * (1. - smoothstep(1.05, 1.35, a.y));
      float fb = (1. - smoothstep(.60, .95, b.x)) * (1. - smoothstep(1.05, 1.35, b.y));
      if (max(fa, fb) < .001) return varld;
      fa *= 1. - smoothstep(.65, 1.25, abs(z + uG[0].z));
      fb *= 1. - smoothstep(.65, 1.25, abs(z + uG[1].z));
      return mix(varld, vec3(.90), max(fa, fb));
    }`}
    // MSAA resolves colour but a resolved depth texture still has a hard boundary.
    // Only the projected silhouette of a visible sister gets extra edge treatment;
    // preserve fine clothing, facial details, and all background texture.
    float systerKant(vec2 q){
      vec4 r=iP*vec4(q*2.-1.,.5,1.); vec2 ray=r.xy/-r.z;
      float iBild=0.; for(int i=0;i<2;i++){
        if(uG[i].z>-.51)continue;
        vec2 d=abs(ray*(-uG[i].z)-uG[i].xy)/${SPELFIGUR_SKALA.toFixed(2)};
        iBild=max(iBild,(1.-smoothstep(.85,1.15,d.x))*(1.-smoothstep(1.05,1.48,d.y)));
      }
      if(iBild<.005)return 0.;
      float a=rz(q-vec2(px.x,0.)), b=rz(q+vec2(px.x,0.));
      float c=rz(q-vec2(0.,px.y)), d=rz(q+vec2(0.,px.y)), z=rz(q);
      float lo=min(z,min(min(a,b),min(c,d))), hi=max(z,max(max(a,b),max(c,d)));
      // Do not blur a distant object simply because it is behind the sisters.
      float nara=0.; for(int i=0;i<2;i++){
        if(uG[i].z>-.51)continue;
        nara=max(nara,1.-smoothstep(.65,1.35,abs(lo+uG[i].z)));
      }
      return iBild*nara*smoothstep(.22,.85,hi-lo);
    }
    void main(){ uq = u; float rb = 0., rus = uRus.x + uRus.y + uRus.z; if (rus > .004) uq = bolja(u, rb); if (uFk.x > .002) uq = fokus(uq); float djupZ = rz(uq); float kant=systerKant(uq); vec3 raw=texture2D(tC, uq).rgb; vec3 c = uSkala > .97 ? mjuk(raw) : skarp(uq, djupZ); if(uSkala<=.97 && kant>.01) c=mix(c,mjuk(raw),kant*.85); if (rus > .004) c = rusfarg(c, uq, rb);
      c += texture2D(tG, uFk.x > .002 ? uq : u).rgb * uGlod * (1. + .35 * uRus.z);
      float l = dot(c, vec3(.2126, .7152, .0722)); float gx = max(0., c.g - max(c.r, c.b)); c.g -= gx * uGron; c.r += gx * uGron * .8; c *= mix(uSkug, uLjus, smoothstep(.02, .42, l)); c *= uExp;
      gl_FragColor = vec4(c, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n vec3 o = clamp(gl_FragColor.rgb, 0., 1.); o = mix(o, o * o * (3. - 2. * o), uKurva); vec2 e = u - .5; o *= mix(vec3(1.), uVinF, uVin * smoothstep(.16, .62, dot(e, e) * 1.35)); vec3 ton=nedtoning(uq,djupZ,o);
      if(kant>.01){ // blend the depth-driven colour grade across a one-texel edge
        vec2 dx=vec2(px.x*.7,0.),dy=vec2(0.,px.y*.7);
        vec3 granne=(nedtoning(uq-dx,rz(uq-dx),o)+nedtoning(uq+dx,rz(uq+dx),o)+nedtoning(uq-dy,rz(uq-dy),o)+nedtoning(uq+dy,rz(uq+dy),o))*.25;
        ton=mix(ton,granne,kant*.28);
      }
      gl_FragColor.rgb=o*ton; }`, { uG: { value: GG }, uManN:MN, uManL:{value:ML}, uManF:{value:MF}, tG: { value: upp[0].texture }, uSkala: { value: 1 }, ...RUS, ...FOKUS });
  // Ljussvansen (src/aura.js): flickornas sken ritas litet, och lagret minns det i ett par tiondelar. Kameran följer dem, så det gamla flyttas först lika mycket som kameran har rört sig
  const SV = K.figur ? [rt(), rt(), rt()] : null, mMin = SV && mat('uniform sampler2D tN; uniform vec4 fl; uniform float kvar; void main(){ vec2 q = u * fl.xy + fl.zw; vec3 g = vec3(0.); if (all(greaterThan(q, vec2(0.))) && all(lessThan(q, vec2(1.)))) { g = texture2D(tC, q).rgb * .6; for (int i = 0; i < 4; i++) { vec2 o = (vec2(i & 1, i >> 1) * 2. - 1.) * px * 1.4; g += texture2D(tC, q + o).rgb * .1; } } gl_FragColor = vec4(max(texture2D(tN, u).rgb, g * kvar), 1.); }', { tN: { value: null }, fl: { value: new T.Vector4(1, 1, 0, 0) }, kvar: { value: 0 } }),
    mLagg = SV && Object.assign(mat(`${DJUP} uniform sampler2D tN; void main(){ vec3 c = max(texture2D(tC, u).rgb - texture2D(tN, u).rgb * .85, vec3(0.)); /* bara det som släpar, inte det som redan ligger runt dem */ gl_FragColor = vec4(c * vec3(.14, .27, .30) * smoothstep(fok + .75, fok + 1.15, zz(u)), 1.); }`, { tN: { value: null } }), { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor }), VP = new T.Matrix4(), VP0 = new T.Matrix4(), a1 = new T.Vector3(), a2 = new T.Vector3(), b1 = new T.Vector3(), b2 = new T.Vector3(); let svPa = false;
  const svansen = () => { if (!SV) return; if (!SVANS.a) { svPa = false; return; } VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); const c = cam.position; a1.set(c.x - 2, c.y - 2, 0); a2.set(c.x + 2, c.y + 1, 0); b1.copy(a1).applyMatrix4(VP0); b2.copy(a2).applyMatrix4(VP0); a1.applyMatrix4(VP); a2.applyMatrix4(VP);
    const sx = (b2.x - b1.x) / (a2.x - a1.x), sy = (b2.y - b1.y) / (a2.y - a1.y), ox = b1.x - a1.x * sx, oy = b1.y - a1.y * sy; if (!svPa || !(Math.abs(ox) < .6 && Math.abs(oy) < .6)) { rent(SV[0], 0, 1); rent(SV[1], 0, 1); }
    mMin.uniforms.fl.value.set(sx, sy, (1 - sx + ox) / 2, (1 - sy + oy) / 2); mMin.uniforms.kvar.value = svPa ? Math.exp(-SVANS.dt / .28) : 0; SVANS.dt = 0; svPa = true; VP0.copy(VP);
    const lager = cam.layers.mask, bg = scen.background; scen.background = null; cam.layers.set(SVANS.lager); rent(SV[2], 0, 1); R.autoClear = scen.matrixWorldAutoUpdate = false; const sk = R.shadowMap.enabled; R.shadowMap.enabled = false; R.render(scen, cam); R.shadowMap.enabled = sk; scen.background = bg; cam.layers.mask = lager; R.autoClear = scen.matrixWorldAutoUpdate = true;
    mMin.uniforms.tN.value = SV[2].texture; kor(mMin, SV[0], SV[1]); mLagg.uniforms.tN.value = SV[2].texture; R.autoClear = false; kor(mLagg, SV[1], E); R.autoClear = true; SV.push(SV.shift()); [SV[0], SV[1], SV[2]] = [SV[0], SV[2], SV[1]]; };
  const s2 = new T.Scene(), k2 = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), yta = new T.Mesh(new T.PlaneGeometry(2, 2)); yta.frustumCulled = false; s2.add(yta); const st = new T.Vector2(), v = new T.Vector3(); let W = 0, H = 0;
  const kor = (m, in_, ut) => { if (in_) m.uniforms.tC.value = in_.texture; G.px.value.set(1 / (in_ || A).width, 1 / (in_ || A).height); yta.material = m; R.setRenderTarget(ut); R.render(s2, k2); };
  const rent = (r, f, a) => { const c0 = R.getClearColor(new T.Color()), a0 = R.getClearAlpha(); R.setRenderTarget(r); R.setClearColor(f, a); R.clear(); R.setClearColor(c0, a0); }; let slackt = false;
  let skala = 1; const matt = v => { R.getDrawingBufferSize(v); return v.set(Math.max(2, Math.round(v.x * skala)), Math.max(2, Math.round(v.y * skala))); };
  const rita = () => { skriv(scen, ljus); matt(st); if (st.x !== W || st.y !== H) { W = st.x; H = st.y; slackt = false; const f = (r, d) => r.setSize(Math.max(2, W / d | 0), Math.max(2, H / d | 0)); f(A, 1); f(B, 1); if (E !== B) f(E, 1); if (K.ao) { f(AO, 2); f(AO2, 2); } if (K.djup) { f(BL, 4); f(BL2, 4); } f(ST, K.stralDel); ner.forEach((r, i) => f(r, 2 << i)); if (SV) { for (const r of SV) f(r, 4); svPa = false; } upp.forEach((r, i) => f(r, 2 << i)); G.asp.value = W / H; }
    G.nf.value.set(cam.near, cam.far); G.fok.value = cam.userData.fok || cam.position.z; G.fokL.value = G.fok.value + (cam.userData.hojd || 0); /* högt över marken börjar diset först vid marken */ /* rakt uppifrån (farder.js) är avståndet ett annat än z */ GG.forEach((g, i) => { if (NY_MILJO && !syns(i)) { g.set(0,0,-.5); return; } g.copy(tjejer[i]); g.y += 1.05 * SPELFIGUR_SKALA; g.applyMatrix4(cam.matrixWorldInverse); if (g.z > -.5) g.z = -.5; }); const kallar=MANATT&&mankallor(), miljok=NY_RELIEF&&!kallar&&miljokallor(); MN.value=kallar?1:0; EL.value=miljok?U.uDetalj.value*(1-.95*U.uRegiSvamp.value*VAG.uGra.value):0; if(kallar||miljok)(kallar||miljok).skriv(cam,G.fok.value,ML,MF,scen); const lager = cam.layers.mask; cam.layers.set(0); R.setRenderTarget(A); R.render(scen, cam); v.copy(U.uSolH.value).normalize().multiplyScalar(200).add(cam.position).project(cam); G.uSp.value.set(v.x * .5 + .5, v.y * .5 + .5, 0);
    if (K.ao) { kor(mAO, null, AO); kor(mSud, AO, AO2); } if (K.djup) { kor(mBl, A, BL); kor(mBl2, BL, BL2); } if (U.uStrP.value > .001) { kor(mSt, null, ST); slackt = false; } else if (!slackt) { rent(ST, 0, 1); slackt = true; } kor(mA, A, B); if (K.dof) kor(mDof, B, E);
    cam.layers.set(FX); R.autoClear = scen.matrixWorldAutoUpdate = false; R.setRenderTarget(E); R.render(scen, cam); R.autoClear = scen.matrixWorldAutoUpdate = true; cam.layers.mask = lager;
    svansen(); mNer.uniforms.tro.value = 1; kor(mNer, E, ner[0]); mNer.uniforms.tro.value = 0; for (let i = 1; i < N; i++) kor(mNer, ner[i - 1], ner[i]); for (let i = N - 2; i >= 0; i--) { mUpp.uniforms.tB.value = ner[i].texture; kor(mUpp, i === N - 2 ? ner[N - 1] : upp[i + 1], upp[i]); } kor(mUt, E, null); };
  /** Shaders beror på vilken yta det ritas till, så de måste göras klara mot filmens yta och inte mot skärmen. */
  const kompilera = (rot, i = null) => { const lager = cam.layers.mask; cam.layers.set(0); R.setRenderTarget(A); const m = R.compile(rot, cam, i); R.setRenderTarget(null); cam.layers.mask = lager; return m; };
  /** skala: hur stor del av skärmens punkter banan ritas i. matt(v): bildens storlek i de punkterna. */
  return { rita, kompilera, matt, skala(v) { skala = Math.min(1, v); mUt.uniforms.uSkala.value = skala; }, /* släpper ytorna ur grafikminnet men behåller de färdiga shaders, så att bilden kan tas fram igen utan hack */ vila() { for (const r of alla) { r.depthTexture?.dispose(); r.dispose(); } W = H = 0; slackt = false; } };
}
