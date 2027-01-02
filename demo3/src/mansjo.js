import { MANATT } from './miljostil.js';
import { mansjorytm } from './mansjorytm.js';
import { ISF, ISFBM } from './sjoisfarg.js';
import { manljus } from './manljus.js';
import { FLOW_PADS, FLOW_FINISH } from './momentumflow.js';
// Drömvärlden, bana 2: Månsjön. En stilla sjö under en himmel utan måne, för hon har fallit i vattnet, och en egen värld av sjunkna ruiner, tång och maneter under den.
// Sju delar: näckrosorna, första dyket, sjunkna staden, manetlyftet, djupet, ålens jakt och Lillmånen. Det som lever finns i mansjoliv.js.
import * as T from 'three'; import { K } from './kvalitet.js'; import { Bygg, laga, tid, slump, BASF, VAG, YTLINJE, LJUSNAT } from './bygge.js'; import { TEMAN } from './teman.js'; import { Varld } from './delar.js'; import { lager, dimma, TON } from './skog.js'; import { liv } from './skogsliv.js'; import { gomda } from './gomda.js'; import { kantljus } from './figurmaterial.js'; import { sjoliv, lillmane, VITMANE } from './mansjoliv.js'; import { bana as flykt } from './studsvag.js'; import { manetfard, TAND, TANDKOD } from './manetfard.js';
const { sin, cos, PI, abs, min, max, floor, exp, hypot, sign } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Endast Månsjön: svårigheten är samlad här, separat från spelets grundfysik.
export const SVAR = Object.freeze({
  luft: 14, luftVarning: 3, luftYta: -.75, luftAter: 6, luftRadie: 1.65, luftKnuff: 3,
  simfart: 5.4, simtag: 8.2, simvila: .55,
  bladSjunk: 1.1, bladStart: .15, bladSmalt: .4,
  isTid: .82, isAter: 4.2, isFart: 3.8, isSvaj: 1.15, isGlid: 10.4,
  ytfara: { dy: .8, T: 2.6 }, dykfara: { dy: 2.4, T: 3 },
  motstrom: -2.2, stadGap: 3.2, stadStrom: -3.4, portfara: {dy: 1.5, T: 2.4, R: .48},
  manetSvaj: 1.2, manetFara: {dy:.65,T:2.8,R:.58},
  lyktaFri: .75, lyktaFast: .3, djupFara: {dy:1.6,T:3.2},
  alFart: 5.8, alBonus: 3.8, alKnuffX: -2, alKnuffY: 3, alTillbaka: 3,
  tangGap: 3.8, tangStromY: -2.5,
  // Timing and route choices; the gate gap never closes completely.
  rytm: {
    portBredd:1.35, portRadie:.52, froRadie:.40, froTagg:.20, froAntal:3, bubbelTakt:.16,
    // x, passage centre (character centre), gap, vertical amplitude, period, phase
    portar:[[121.8,-7.1,4.0,1.45,5.6,.2],[233.8,-7.5,3.8,1.15,5.2,1.1],[274.2,-6.2,4.1,1.3,5.8,2.1],
      [419.5,-15.8,4.15,1.1,5.4,.75],[469,-13.7,4.45,.9,5.6,1.6]],
    // x0,x1,y0,y1, average flow x/y, alternating component x/y, period, phase
    strommar:[[124,146,-11.2,-7.1,-1.30,0,-1.45,0,5.0,0],[124,146,-7.1,-3.6,.95,0,.85,0,5.0,0],
      [234,250,-11.6,-7.4,-1.55,0,-1.4,0,5.4,.9],[234,250,-7.4,-3.9,.65,0,1.1,.55,5.4,.9],
      [366,379,-19.2,-12.5,.4,0,.25,1.75,4.8,.4],[400,409,-21,-12.5,.15,0,0,2.15,5.0,2.3]],
    // x,y, orbit radii, period, phase, direction
    fron:[[102,-7.7,1.45,1.15,4.8,.7,1],[212.7,-10.55,1.4,1.05,4.35,1.5,-1],
      [320,-4.8,1.75,1.25,4.2,2.1,1],[401,-18.5,1.55,1.1,4.6,.3,-1],[538,-12.5,1.75,1.2,4.1,1.9,1]]
  },
  knutRadie: 1.45, knutPeriod: 4, knutSkal: 1.2, knutKnuff: 4,
  alVarv: [0,1.7,1.3,1.0], alVarning: .6, alUtfall: .65, alUtfallFart: 15,
  // Luftfickor ligger längs simleden, även mellan de långa föreslagna avstånden.
  fickor: [[92,-4],[120,-8],[151,-6],[179,-7],[200,-9],[225,-9],[246.8,-1.95],[265,-8],[294,-4],[333,-5],
    [357,-10],[375,-15],[395,-16],[416,-17],[437,-14],[455,-14],[470,-13],[485,-15],[505,-12],[530,-15],[550,-14],[574,-14],[596,-10],[610,-13]]
});
export const BRUS = 'float h1(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5); } float n1(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }';
export const V0 = 'varying vec2 u; varying vec3 p; void main(){ u = uv; p = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', UT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

// ---- målade siluetter: vass och pilträd ovanför ytan, tång, koraller och sjunkna valv under den ----
const duk2 = (sd, rita) => { const W = 2048, H = 1024, q = K.dukStorlek / W, c = document.createElement('canvas'); c.width = W * q; c.height = H * q; const g = c.getContext('2d'), r = slump(sd); g.scale(q, q); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; const varv = f => { for (const q of [-W, 0, W]) { g.save(); g.translate(q, 0); f(); g.restore(); } }; rita(g, r, varv, W, H); const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.anisotropy = 4; return t; };
const finblad=(g,r,varv,W,H,n,hojd)=>{for(let i=0;i<n;i++){
  const x=r()*W,y=H-62,h=28+r()*hojd,b=(r()-.5)*h*.55;
  varv(()=>{g.lineWidth=2.2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+b*.3,y-h*.55,x+b,y-h);g.stroke();
    for(let k=1;k<7;k++){const t=k/7,xx=x+b*t*t,yy=y-h*t,rr=5+(1-t)*h*.14;for(const d of [-1,1]){
      g.beginPath();g.ellipse(xx+d*rr*.64,yy-2,rr,2.4,-d*.62,0,6.283);g.fill();
    }}
  });
}};
const strand = (sd, traden, vass, magic=false) => duk2(sd, (g, r, varv, W, H) => {
  varv(() => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 16) g.lineTo(x, H - 70 - 40 * sin(x / W * 6.283 * 2 + sd) - 18 * sin(x / W * 6.283 * 5 + sd)); g.lineTo(W, H); g.fill(); });
  for (let i = 0; i < traden; i++) { const x = (i + .2 + r() * .6) * W / traden, h = 420 + r() * 260, l = (r() - .5) * 120, G = Array.from({ length: 26 }, () => [(r() - .5) * 360, -r() * 120, 120 + r() * 330, r()]); varv(() => { g.lineWidth = 44; g.beginPath(); g.moveTo(x - 10, H); g.bezierCurveTo(x - 20, H - h * .4, x + l * 1.4, H - h * .6, x + l, H - h); g.stroke(); g.lineWidth = 20; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(x + l * .8, H - h * .72); g.quadraticCurveTo(x + l + q * 90, H - h, x + l + q * 170, H - h * 1.02); g.stroke(); } for (const [a, b, L, s] of G) { g.lineWidth = 3; g.beginPath(); g.moveTo(x + l + a * .7, H - h + b * .5); g.quadraticCurveTo(x + l + a * 1.1, H - h + b - 30, x + l + a * 1.15, H - h + b + L); g.stroke(); for (let y = 12; y < L; y += 13) { g.beginPath(); g.ellipse(x + l + a * 1.13 + (y % 2 ? 7 : -7), H - h + b + y, 12, 3.4, 1.2 * (y % 2 ? 1 : -1), 0, 6.3); g.fill(); } } for (const [a, b, L, s] of G) { g.beginPath(); g.arc(x + l + a * 1.05, H - h - 20 - s * 95 * (1 - Math.abs(a) / 210) + Math.abs(a) * .16, 34 + s * 34, 0, 6.3); g.fill(); } g.beginPath(); g.ellipse(x + l, H - h - 8, 170, 74, 0, 0, 6.3); g.fill(); }); }
  for (let i = 0; i < vass; i++) { const x = r() * W, h = 90 + r() * 190, l = (r() - .5) * 60; varv(() => { g.lineWidth = 4; g.beginPath(); g.moveTo(x, H - 30); g.quadraticCurveTo(x, H - h * .6, x + l, H - h); g.stroke(); if (i % 3 === 0) { g.lineWidth = 15; g.beginPath(); g.moveTo(x + l * .8, H - h + 16); g.lineTo(x + l, H - h - 24); g.stroke(); } }); } if(magic) finblad(g,r,varv,W,H,96,110); });
const djupet = (sd, { tang = 26, valv = 2, korall = 8, magic=false } = {}) => duk2(sd, (g, r, varv, W, H) => {
  varv(() => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 16) g.lineTo(x, H - 90 - 46 * sin(x / W * 6.283 * 2 + sd) - 22 * sin(x / W * 6.283 * 7 + sd)); g.lineTo(W, H); g.fill(); });
  for (let i = 0; i < valv; i++) { const x = (i + .25 + r() * .4) * W / valv, w = 170 + r() * 90, h = 420 + r() * 200, k = r(); varv(() => { for (const q of [0, 1]) { const px = x + q * w; g.fillRect(px - 26, H - h, 52, h); g.fillRect(px - 42, H - h - 22, 84, 26); g.fillRect(px - 40, H - 130, 80, 60); } g.lineWidth = 40; g.beginPath(); g.arc(x + w / 2, H - h - 10, w / 2, PI, k > .5 ? PI * 1.72 : 0); g.stroke(); g.fillRect(x - w * .9, H - h * .62, 44, h * .62); g.fillRect(x - w * .9 - 12, H - h * .62 - 16, 68, 22); }); }
  for (let i = 0; i < tang; i++) { const x = r() * W, h = 240 + r() * 520, f = r() * 6, B = 10 + r() * 14; varv(() => { g.beginPath(); for (let k = 0; k <= 20; k++) { const u = k / 20, y = H - 60 - u * h, dx = 34 * u * sin(u * 7 + f); g.lineTo(x + dx - B * (1 - u * .8), y); } for (let k = 20; k >= 0; k--) { const u = k / 20, y = H - 60 - u * h, dx = 34 * u * sin(u * 7 + f); g.lineTo(x + dx + B * (1 - u * .8), y); } g.fill(); for (let k = 2; k < 19; k++) { const u = k / 20, y = H - 60 - u * h, dx = 34 * u * sin(u * 7 + f); g.beginPath(); g.ellipse(x + dx + (k % 2 ? 24 : -24), y, 27 * (1.1 - u * .6), 8, (k % 2 ? -1 : 1) * .7, 0, 6.3); g.fill(); } }); }
  const gren = (x, y, a, l, w, n) => { const ex = x + cos(a) * l, ey = y + sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); if (n) for (const d of [-.5, .1, .55]) gren(ex, ey, a + d, l * .72, w * .72, n - 1); else { g.beginPath(); g.arc(ex, ey, w * .9, 0, 6.3); g.fill(); } };
  for (let i = 0; i < korall; i++) { const x = r() * W, l = 46 + r() * 40; varv(() => gren(x, H - 80, -PI / 2, l, 20, 3)); } if(magic) finblad(g,r,varv,W,H,120,165); });

const klot = (R, f, a = 1) => new T.Mesh(new T.SphereGeometry(R, 32, 20), new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { ...tid, f: { value: new T.Color(f) }, a: { value: a } }, vertexShader: 'varying vec3 n, w; uniform float uT; void main(){ vec3 q = position * (1. + .025 * sin(uT * 3. + position.y * 4.)); n = normalize(normalMatrix * normal); w = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }', fragmentShader: 'varying vec3 n, w; uniform vec3 f; uniform float uT, a; void main(){ float k = 1. - abs(n.z), r = pow(k, 2.6); vec3 c = mix(f, .5 + .5 * cos(6.283 * (vec3(0., .33, .67) + k * 1.4 + uT * .1)), .35); float s = smoothstep(.93, .97, dot(n, normalize(vec3(-.5, .6, .62)))) + .5 * smoothstep(.95, .98, dot(n, normalize(vec3(.45, -.5, .7)))); gl_FragColor = vec4(c + s, (r * .85 + .06 + s * .8) * a);\n#include <colorspace_fragment>\n}' }));



// ==== Sjöns delar. De används både av Månsjön och av samma sjö när den har frusit (mansjois.js) ====
// ---- himlen: en väldig vit måne lågt över sjön, stjärnor och tunna norrskensslöjor. I Månsjön är himlen tom tills Lillmånen är räddad och blir månen ----
/** uMane: skenet och ljusgatan på vattnet, 0 till 1. uHel: 1 = den målade månen sitter på himlen */
export const MANE = { uMane: { value: 0 }, uHel: { value: 0 } }; const MANPLATS = { x: 9, y: 4.6, R: 4 };
/** nor = hur starkt norrskenet lyser */
// Frusna Månsjöns cyan/isblå palett möter den mörka, violetta sjön.
const ISBLAND = .80, isfarg = (a,b) => '#' + new T.Color(a).lerp(new T.Color(b),ISBLAND).getHexString();
export const sjohimmel = (scen, nor = .10, magic=false) => {
  const himmel = new T.Mesh(new T.PlaneGeometry(170, 80), new T.ShaderMaterial({ depthWrite: false, fog: false, transparent: true, uniforms: { ...tid, ...MANE, uN: { value: nor } }, vertexShader: V0, fragmentShader: `varying vec2 u; varying vec3 p; uniform float uT, uN, uMane, uHel; ${BRUS} ${BASF([.70, 1.0, 1.42])} void main(){ vec2 q = (u - .5) * vec2(170., 80.); float y = u.y; vec3 c = mix(vec3(.10, .22, .42), vec3(.030, .085, .23), smoothstep(.36, .58, y)); c = mix(c, vec3(.010, .028, .10), smoothstep(.52, .90, y)); float mo = smoothstep(.50, .78, n1(vec2(q.x * .045 + uT * .012, q.y * .17)) * .6 + n1(vec2(q.x * .13 - uT * .01, q.y * .42)) * .4) * smoothstep(.40, .52, y); c += vec3(.10, .17, .28) * mo * .8; ${magic ? "c *= mix(vec3(.43,.36,.67),vec3(1.),.78); c+=vec3(.012,.029,.065)*mo*.36;" : ""}
    vec2 m = (q - vec2(${MANPLATS.x.toFixed(1)}, ${MANPLATS.y.toFixed(1)})) * 2.5; float d = length(m); c += uMane * vec3(.55, .74, 1.) * (exp(-max(0., d - 10.) * .10) * .22 + exp(-max(0., d - 10.) * .5) * .16) * (1. + mo); float hel = smoothstep(10.15, 9.95, d) * uHel, fri = 1. - uHel * step(d, 10.4); if (hel > 0.) { ${VITMANE} c = mix(c, mc, hel); }
    vec2 s = q * 1.1, f = fract(s) - .5; float h = h1(floor(s)); c += vec3(1., .96, 1.) * step(.955, h) * smoothstep(.14, .0, length(f)) * smoothstep(.45, .7, y) * (.4 + .6 * sin(uT * 1.7 + h * 200.)) * fri;
    float a = n1(vec2(q.x * .06 + uT * .02, 3.)) * 14. + 12., b = exp(-pow((q.y - a) * .16, 2.)) * (.5 + .5 * n1(vec2(q.x * .8 + uT * .3, q.y * .08))); c += ${magic ? "mix(mix(vec3(.24,.11,.73),vec3(.025,.49,.5),n1(q*.055)),vec3(.16,.62,.70),.78)" : "vec3(.16,.62,.70)"} * b * uN * fri; gl_FragColor = vec4(basf(c), 1.);${UT}}` })); himmel.renderOrder = 1.8; himmel.frustumCulled = false; scen.add(himmel);
  return himmel; };
export const sjolager = (scen, X0, X1, yta, magic=false, frostYta=false) => {
  const LAG = [], lag = (t, o, f, fy = 0) => { const m = lager(scen, t, magic && (!frostYta || o.y < -1) ? {...o,oskarp:o.oskarp*.28,lasbar:.88,rim:Math.min(.95,o.rim*1.14)} : o); LAG.push([m, m.position.y, f, fy]); return m; };
  // ovanför ytan
  const S1 = strand(4, 3, 60, magic&&!frostYta), S2 = strand(11, 4, 24, magic&&!frostYta);
  lag(S2, { x0: X0, x1: X1, y: -.05, h: 18, z: -56, mörk: magic&&!frostYta?isfarg('#17254e','#28547c'):'#28547c', dis: magic&&!frostYta?isfarg('#334d89','#4779a8'):'#4779a8', oskarp: 1.1, rim: .32, a: .95, ord: 1.9, fas: .3, disH: .3 }, 0); lag(S1, { x0: X0, x1: X1, y: -.05, h: 14, z: -38, mörk: magic&&!frostYta?isfarg('#0c1735','#102b4c'):'#102b4c', dis: magic&&!frostYta?isfarg('#29456a','#325f8b'):'#325f8b', oskarp: .5, rim: .62, ord: 1.92, fas: .62, disH: .3 }, 0);
  dimma(scen, X0, X1, 2.2, 7, -30, magic&&!frostYta?isfarg('#4864c4','#8ab8e0'):'#8ab8e0', magic&&!frostYta?.10:.20, 1.95);
  yta?.();
  // under ytan: djupblått, månljus i strålar, tång och sjunkna valv
  const djup = new T.Mesh(new T.PlaneGeometry(X1 - X0 + 200, 80), new T.ShaderMaterial({ depthWrite: false, fog: false, transparent: true, uniforms: { ...tid, kx: { value: 0 } }, vertexShader: V0, fragmentShader: `varying vec2 u; varying vec3 p; uniform float uT, kx; ${BRUS} void main(){ if (p.y > -.05) discard; float d = -p.y; vec3 c = mix(${magic ? "mix(vec3(.045,.29,.58),vec3(.035,.46,.54),.80),mix(vec3(.008,.095,.24),vec3(.006,.13,.24),.80)" : "vec3(.035,.46,.54),vec3(.006,.13,.24)"}, smoothstep(0., 11., d)); c = mix(c, vec3(.002, .020, .055), smoothstep(10., 28., d)); float x = p.x - kx; ${magic ? `c*=mix(vec3(.44,.28,.66),vec3(1.),.80);
    vec2 h=p.xy*vec2(.085,.15); float cloud=n1(h+vec2(uT*.012,0.))*.65+n1(h*2.7+4.)*.35;
    c+=mix(vec3(.025,.055,.15),vec3(.008,.15,.32),n1(h*.61+8.))*smoothstep(.26,.78,cloud)*exp(-d*.025)*.4;
    c+=vec3(.16,.75,.72)*exp(-pow((x-p.y*.4-6.)*.055,2.)-d*.06)*.44; float rays=x*.8-p.y*.37; float beam=n1(vec2(rays*.32,uT*.1))*n1(vec2(rays*.9,uT*.16+4.)); c+=vec3(.25,.95,.90)*smoothstep(.22,.6,beam)*exp(-d*.055)*.40;
    vec2 grain=p.xy*2.7, cell=fract(grain)-.5; float star=h1(floor(grain));
    c+=vec3(.14,.28,.58)*step(.972,star)*(1.-smoothstep(.035,.13,length(cell)))*(.4+.6*sin(star*32.+uT*.8)*sin(star*32.+uT*.8));` : `c += vec3(.16, .75, .72) * exp(-pow((x - p.y * .4 - 6.) * .055, 2.) - d * .06) * .55; float a = x * .8 - p.y * .37, s = n1(vec2(a * .32, uT * .1)) * n1(vec2(a * .9, uT * .16 + 4.)); c += vec3(.25, .95, .90) * smoothstep(.22, .6, s) * exp(-d * .055) * .5;` } c *= mix(vec3(1.), vec3(.30, .42, .66), smoothstep(350., 376., kx)); gl_FragColor = vec4(c, 1.);${UT}}` })); djup.position.set((X0 + X1) / 2, -40.6, -57); djup.renderOrder = 1.95; djup.frustumCulled = false; scen.add(djup);
  const D1 = djupet(5, { tang: 16, valv: 3, korall: 6, magic }), D2 = djupet(12, { tang: 30, valv: 1, korall: 12, magic }), under = { kant: '#e0ffff' };
  const LU = LAG.length; lag(D1, { x0: X0, x1: X1, y: -25, h: 24, z: -40, mörk: magic?isfarg('#1b295c','#14647b'):'#14647b', dis: magic?isfarg('#3c4b90','#299aac'):'#299aac', oskarp: 1.0, rim: .32, a: .83, ord: 2.0, fas: .1, ...under }, 0); lag(D2, { x0: X0, x1: X1, y: -21, h: 19.4, z: -24, mörk: magic?isfarg('#103650','#0c4660'):'#0c4660', dis: magic?isfarg('#225c80','#20778e'):'#20778e', oskarp: .4, rim: .62, a: .97, ord: 2.1, fas: .5, ...under }, 0); lag(D1, { x0: X0, x1: X1, y: -17.5, h: 16.4, z: -13, mörk: magic?isfarg('#081f3d','#052836'):'#052836', dis: magic?isfarg('#19496d','#125269'):'#125269', oskarp: 0, rim: .84, ord: 2.2, fas: .7, ...under }, 0); lag(D2, { x0: X0, x1: X1, y: -15, h: 12, z: -6.4, mörk: magic?isfarg('#061024','#021420'):'#021420', dis: magic?isfarg('#103b53','#07303f'):'#07303f', oskarp: 0, rim: .9, ord: 2.3, fas: .25, disH: .3, ...under }, 0);
  return { LAG, LU, djup }; };
/** y0 = ytans höjd. luft = [x0, x1, y]: ner till y är det luft där i stället för vatten */
export const sjosnitt = (scen, X0, X1, y0 = 0, luft = [], blue = false) => {
  // vattnet i genomskärning närmast kameran: en ljus kant vid ytan och svagt blått dis
  { const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { ...tid }, vertexShader: V0, fragmentShader: `varying vec2 u; varying vec3 p; uniform float uT; ${BRUS} ${VAG} ${YTLINJE} ${LJUSNAT} void main(){ float d0 = vag(p.x) + ${y0.toFixed(2)} - p.y; if (d0 < -.05${luft.map(q => ` || p.x > ${q[0].toFixed(1)} && p.x < ${q[1].toFixed(1)} && p.y > ${q[2].toFixed(1)}`).join('')}) discard; float d = max(d0, 0.), kant = ytlinje(d0), sken = exp(-d * 5.); vec3 c = mix(${blue ? "mix(vec3(.025,.23,.49),vec3(.015,.42,.50),.80)" : "vec3(.015,.42,.50)"}, vec3(.002, .020, .050), 1. - exp(-d * .30)); float al = mix(.14, .16, clamp(d / 3., 0., 1.));
    float str = 0.;
    /* strax under linjen syns ytan underifrån: ett platt nät av ljus */ float un = d < 1.3 ? ljusnat(vec2(p.x * .75, d * 4.2 / (.35 + d)), uT * .8) * smoothstep(1.3, .1, d) * smoothstep(.0, .12, d) : 0.; c = (c * al + vec3(.20, .92, .86) * str * .55 + ${blue ? "mix(vec3(.35,.68,1.),vec3(.25,.90,.88),.80)" : "vec3(.25,.90,.88)"} * sken * .30 + ${blue ? "mix(vec3(.55,.82,1.),vec3(.45,1.,.92),.80)" : "vec3(.45,1.,.92)"} * un * .5) / (al + str * .3 + sken * .3); al = al + str * .3 + sken * .12; gl_FragColor = vec4(mix(c, vec3(.81, .95, 1.) * 1.6, max(kant, exp(-abs(d0) * 13.) * .55)), max(al, kant));${UT}}` }), o = new T.Mesh(new T.PlaneGeometry(X1 - X0, 40), m); o.position.set((X0 + X1) / 2, -19.8, 2.06); o.renderOrder = 5; o.frustumCulled = false; scen.add(o); }
  { const m = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, blending: T.MultiplyBlending, premultipliedAlpha: true, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy * 2., 0., 1.); }', fragmentShader: 'varying vec2 u; void main(){ vec2 d = (u - vec2(.54, .55)) * vec2(1.05, 1.1); float k = smoothstep(.14, .66, dot(d, d) * 1.5); gl_FragColor = vec4(mix(vec3(1.), vec3(.30, .32, .62), k), 1.); }' }), q = new T.Mesh(new T.PlaneGeometry(1, 1), m); q.frustumCulled = false; q.renderOrder = 60; if (!K.film) scen.add(q); /* filmbilden mörkar redan hörnen */ }
};
// ---- maneter: genomskinliga klockor med lysande kant och vajande trådar ----
export const sjomanet = (scen, v, r) => {
  return (R, f1, f2, n = 14, lang = 3.4, smal = 1) => { const g = new T.Group(), un = { ...tid, a: { value: new T.Color(f1) }, b: { value: new T.Color(f2) }, fas: { value: r() * 9 }, uR: { value: +R.toFixed(2) } /* storleken får inte stå i själva programmet: då bygger varje manet ett eget */ }, puls = 'float pu = sin(uT * 1.7 + fas);';
    const k = new T.Mesh(new T.SphereGeometry(R, 44, 22, 0, PI * 2, 0, PI * .56), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, uniforms: un, vertexShader: `varying vec3 n, w; uniform float uT, fas, uR; void main(){ ${puls} vec3 q = position; float e = 1. - q.y / uR; q.xz *= 1. + .07 * pu * e; q.y *= .74 - .04 * pu; q.y += .05 * sin(atan(q.z, q.x) * 9.) * e * e * uR; n = normalize(normalMatrix * normal); w = position / uR; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }`, fragmentShader: `varying vec3 n, w; uniform vec3 a, b; uniform float uT, fas; ${BRUS} void main(){ float k = pow(1. - abs(n.z), 1.7), an = atan(w.z, w.x); float rib = smoothstep(.86, 1., abs(sin(an * 8.))) * (1. - w.y); float pr = smoothstep(.34, .22, length(fract(vec2(an * 2.55, w.y * 5.)) - .5)) * step(.45, h1(floor(vec2(an * 2.55, w.y * 5.)))); float kant = smoothstep(.16, .0, w.y + .13); vec3 c = mix(b, a, k) + b * rib * .5 + vec3(1.) * pr * .4 + mix(a, vec3(1.), .5) * kant * .8; gl_FragColor = vec4(c * (.85 + .15 * sin(uT * 1.7 + fas)), .30 + .5 * k + .25 * rib + .3 * pr + .4 * kant);${UT}}` })); k.renderOrder = 3.2; g.add(k);
    const P = [], U = [], I = []; for (let i = 0; i < n; i++) { const an = i / n * PI * 2, rr = R * (i % 3 ? .82 : .42), l = lang * (i % 3 ? .7 + r() * .4 : 1.25), w = (i % 3 ? .035 : .13) * smal; for (let j = 0; j <= 14; j++) { const t = j / 14, o = P.length / 3; for (const q of [-1, 1]) { P.push(cos(an) * rr + q * w * R * .6 * (1 - t * .7), -t * l, sin(an) * rr * .7); U.push(t, i); } if (j < 14) I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); tg.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); tg.setIndex(I);
    const tr = new T.Mesh(tg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, blending: T.AdditiveBlending, uniforms: un, vertexShader: 'varying vec2 u; uniform float uT, fas; void main(){ u = uv; vec3 q = position; float t = uv.x; q.x += sin(uT * 1.5 + fas - t * 4.5 + uv.y * 1.3) * t * .55; q.z += cos(uT * 1.2 + fas - t * 4. + uv.y) * t * .3; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }', fragmentShader: 'varying vec2 u; uniform vec3 a, b; uniform float uT; void main(){ float s = .6 + .4 * sin(u.x * 26. - uT * 4. + u.y); gl_FragColor = vec4(mix(a, b, u.x) * s * (1. - u.x) * .75, 1.); }' })); tr.renderOrder = 3.1; g.add(tr); const gl = v.glöd(0, 0, 0, R * 2.1, f1); scen.remove(gl); gl.position.set(0, .2, -.4); g.add(gl); scen.add(g); return g; };
};

export function mansjo(scen) {
  const flow = new URLSearchParams(location.search).get('flow') === 'showcase';
  const LAND = [[-40, .7], [-6, .5], [6, .45], [13, .3], [16, -3], [24, -9], [70, -9.5], [110, -12.5], [170, -13], [280, -13.5], [340, -13], [356, -17], [372, -22], [430, -23], [462, -19.5], [530, -19.5], [560, -22], [580, -23], [612, -23], [622, -8], [630, .6], [700, .6]], kurv = P => x => { let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const a = P[i - 1], b = P[i]; return a[1] + (b[1] - a[1]) * ss(a[0], b[0], x); }, v0 = kurv(LAND);
  const T1 = kurv([[166, 3], [175, -2.6], [200, -2], [226, -3.4], [238, -3], [240, 3], [249, 3], [252, -2.6], [270, -2.4], [279, 3]]), T2 = kurv([[350, 3], [364, -9.5], [400, -10.5], [430, -9], [470, -8], [520, -8.5], [564, -9.5], [578, 3]]), tak = x => x > 166 && x < 279 ? T1(x) : x > 350 && x < 578 ? T2(x) : 99, NX = 596;
  const v = new Varld(scen, TEMAN.mansjo, { seed: 37, minX: -8, maxX: 636, markMax: 690, har: false, skog: false, ridå: 0, moln: false, land: LAND, vatten: [], sank: (x, z) => ss(3.4, 9, -z) * 12, utanGras: (x, z) => v0(x) < -1 && z > .5 }), M = v.mark, r = slump(9), X0 = -110, X1 = 760;
  const ML=MANATT?manljus(scen):null;
  if(ML){const glow=v.glöd.bind(v);v.glöd=(x,y,z,r,f)=>{const o=glow(x,y,z,r,f);ML.add(o,r,f||'#ffd27a');return o;};}
  v.ord = 'MÅNSKEN'; v.strålar = [-60]; const L = liv(v, scen, M, r, { sv: '#100a12', sv2: '#241018', ull: '#4a1814', oga: '#ffb070', sken: '#ff9a10', t0: '#1a0c10', t1: '#c83a1a', t2: '#ff5a2a', tsken: '#ff9a10', s1: '#2a1018', s2: '#ff5a2a', s3: '#6a1e14', vinge: '#1c0c14' }); /* rött och orange är fara här, och inget annat får ha det */
  const himmel = sjohimmel(scen,MANATT?.46:.10,false), { LAG, LU, djup } = sjolager(scen, X0, X1, () => {
  // vattenytan: speglar himlen, med månens gata i mitten
  { const g = new T.PlaneGeometry(X1 - X0, 58, 1740, 6).rotateX(-PI / 2), m = new T.ShaderMaterial({ side: T.DoubleSide, fog: false, uniforms: { ...tid, ...TAND, ...MANE, kx: { value: 0 } }, vertexShader: 'varying vec3 p; uniform float uT; ' + VAG + ' void main(){ vec3 q = (modelMatrix * vec4(position, 1.)).xyz; q.y += vag(q.x + q.z * .5 - 1.); p = q; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }', fragmentShader: `varying vec3 p; uniform float uT, kx, uTr, uTk, uPr, uPk, uMane; ${BRUS} ${LJUSNAT} ${MANATT?ISFBM+ISF:""} void main(){ float z = -p.z; vec2 q = vec2(p.x * .55, p.z * 1.6); float n = n1(q + vec2(uT * .35, uT * .5)) * .6 + n1(q * 2.7 - vec2(uT * .5, -uT * .3)) * .4; if (!gl_FrontFacing) { /* ytan underifrån: turkos med ett nät av ljus, ljusast under månen */ float d = abs(p.x - kx - 4.), ka = ljusnat(p.xz * vec2(.8, .55), uT * .7); vec3 c = mix(${MANATT?"vec3(.010,.09,.23),vec3(.035,.26,.53)":"vec3(.010,.16,.23),vec3(.03,.42,.48)"}, n) + ${MANATT?"vec3(.52,.77,1.)":"vec3(.40,1.,.90)"} * ka * .55 * (.5 + n) + ${MANATT?"vec3(.30,.58,.90)":"vec3(.25,.8,.8)"} * exp(-d * .16) * .35; c = mix(c, ${MANATT?"vec3(.045,.25,.48)":"vec3(.045,.47,.53)"}, smoothstep(-8., -34., p.z)); if(${MANATT?'true':'false'}) c = c*mix(vec3(.42,.48,.76),vec3(1.),.78); gl_FragColor = vec4(c, 1.);${UT} return; }
      vec3 c = mix(${MANATT?"vec3(.030,.085,.23),vec3(.10,.22,.42)":"vec3(.012,.045,.13),vec3(.075,.17,.33)"}, smoothstep(4., 56., z)); c += vec3(.05, .13, .26) * smoothstep(.50, .75, n) * .5; float mx = kx + 9. * (z + 6.) / 62., d = abs(p.x - mx + (n - .5) * 3.4) / (1.2 + z * .085); float gl = smoothstep(1., .0, d) * (.30 + .9 * smoothstep(.44, .66, n)); c += mix(vec3(.30, .55, .75) * .22, vec3(1., .96, .86) * .62, uMane) * gl; if(${MANATT?'true':'false'}) c*=mix(vec3(.89,.94,1.),vec3(1.),uMane); ${MANATT?`float iceEdge=smoothstep(3.2,5.1,z+(n-.5)*1.3);
      if(iceEdge>.001){vec3 ice=isen(p.xz); float drift=smoothstep(.62,.72,fbm(p.xz*vec2(.10,.28)+11.))*smoothstep(2.6,5.,z);
      vec3 snow=mix(vec3(.30,.44,.72),vec3(.72,.84,1.),fbm(p.xz*.8))+step(.988,h1(floor(p.xz*24.)))*.4;
      ice=mix(ice,snow,drift*.85);ice+=vec3(1.,.97,.88)*gl*(.10+.30*n1(p.xz*vec2(1.6,.8)));
      ice=mix(ice,vec3(.07,.16,.32),smoothstep(16.,58.,z)*.75); c=mix(c,ice,iceEdge);}`:""} if (uTk + uPk > .01) ${TANDKOD} gl_FragColor = vec4(c, 1.);${UT}}` }), o = new T.Mesh(g, m); o.position.set((X0 + X1) / 2, 0, -27); o.frustumCulled = false; scen.add(o); v.rorliga.push(() => { m.uniforms.kx.value = v.KX || 0; }); }
  },MANATT,MANATT);
  sjosnitt(scen, X0, X1, 0, [], MANATT); const manet = sjomanet(scen, v, r);
  const V = sjoliv(v, scen, M, tak, r, manet), RYTM=mansjorytm(scen,M,tak,SVAR.rytm), sma = []; for (let i = 0; i < 64; i++) { const R = .22 + r() * .5, o = manet(R, ['#5ae8ff', '#8df6ff', '#a8ffe0', '#7ae0ff'][i % 4], ['#1a8ad8', '#2a8ae8', '#1ab88a', '#1a7ad8'][i % 4], 8, 1.6 * R / .4), x = 20 + r() * 590, y = mix(M(x) + 1.5, min(tak(x) - 1.5, -2), r()), z = -2.2 - r() * 3.4; o.position.set(x, y, z); sma.push([o, x, y, r() * 6]); } v.rorliga.push(t => { for (const [o, x, y, f] of sma) { if (abs(x - (v.KX ?? 0)) > 22) { o.visible = false; continue; } o.visible = true; o.position.set(x + .5 * sin(t * .3 + f), y + .7 * sin(t * .5 + f), o.position.z); o.rotation.z = .12 * sin(t * .4 + f); } });
  // ---- speglingar: det som lyser ovanför ytan drar en bruten ljusgata mot kameran ----
  const spegel = (x, z, w, l, f, a = .5) => { const o = new T.Mesh(new T.PlaneGeometry(w, l).rotateX(-PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, uniforms: { ...tid, f: { value: new T.Color(f) } }, vertexShader: 'varying vec2 u; varying vec3 p; uniform float uT; ' + VAG + ' void main(){ u = uv; p = (modelMatrix * vec4(position, 1.)).xyz; vec3 q = p; q.y += vag(q.x) + .03; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }', fragmentShader: `varying vec2 u; varying vec3 p; uniform vec3 f; uniform float uT; ${BRUS} void main(){ float n = n1(vec2(p.x * .9, p.z * 3.4 + uT * .7)), x = abs(u.x * 2. - 1. + (n - .5) * .7), g = smoothstep(1., .1, x) * smoothstep(0., .25, u.y) * smoothstep(1., .75, u.y) * (.30 + .9 * smoothstep(.42, .62, n)); gl_FragColor = vec4(f * g * ${a.toFixed(2)}, 1.);${UT}}` })); o.position.set(x, 0, z); o.renderOrder = 1.25; scen.add(o); return o; };
  // småbubblor som stiger överallt under ytan. De följer kameran, så några få räcker
  { const n = K.niva === 'latt' ? 12 : 20, o = new T.InstancedMesh(new T.SphereGeometry(1, 6, 5), new T.MeshBasicMaterial({ color: '#bfeaff', transparent: true, opacity: .42, depthWrite: false, fog: false }), n), D = new T.Object3D(), q = Array.from({ length: n }, () => [r() * 24, r() * 12, -2.5 + r() * 3.6, .012 + r() * .022, .3 + r() * .3, r() * 6]); o.frustumCulled = false; o.renderOrder = 3.3; scen.add(o); v.rorliga.push(t => { const kx = v.KX ?? 0; o.visible = KY < 1; if (!o.visible) return; q.forEach(([x, y, z, R, f, a], i) => { const X = kx - 12 + (((x - kx) % 24) + 24) % 24, y0 = KY - 6, Y = y0 + (((y + t * f - y0) % 12) + 12) % 12; D.position.set(X + .03 * sin(t * 3 + a), Y, z); D.scale.setScalar(Y > -.15 || Y < M(X) ? .0001 : R); D.updateMatrix(); o.setMatrixAt(i, D.matrix); }); o.instanceMatrix.needsUpdate = true; }); }
  // jättemaneten som lyfter flickorna
  const stor = manet(2.7, '#5ae8ff', '#1a8ad8', 22, 6.5), SP = v.platta({ x0: 0, x1: 0, y: 0, typ: 'gunga', w: 3.6 }); SP.cy = -2; SP.cx = 40; SP.yAt = () => SP.cy; v.rorliga.push(t => { const X = 41 + 2.2 * sin(t * .32), Y = 1.6 + 1.5 * sin(t * .5); SP.vx = X - SP.cx; SP.vy = Y - SP.cy; SP.cx = X; SP.cy = Y; SP.x0 = X - 1.8; SP.x1 = X + 1.8; stor.position.set(X, Y - 1.95, 0); stS.position.x = X; }); const stS = spegel(41, 1.2, 6, 5.5, '#5ae8ff', .45);

  const MF = manetfard(v, scen, manet); let S_ = null;
  // ---- fiskstim: blänker till när de vänder ----
  { const n = 150, s = new T.Shape(); s.moveTo(.34, 0); s.quadraticCurveTo(.1, .13, -.18, .02); s.lineTo(-.34, .12); s.lineTo(-.30, 0); s.lineTo(-.34, -.12); s.lineTo(-.18, -.02); s.quadraticCurveTo(.1, -.13, .34, 0); const g = new T.InstancedBufferGeometry(), b = new T.ShapeGeometry(s, 5); g.index = b.index; g.setAttribute('position', b.attributes.position); const d = new Float32Array(n * 4); for (let i = 0; i < n; i++) d.set([r() * 6.28, .5 + r() * 2.6, (r() - .5) * 2.4, floor(r() * 4)], i * 4); g.setAttribute('d', new T.InstancedBufferAttribute(d, 4)); g.instanceCount = n; const m = new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, fog: false, uniforms: tid, vertexShader: 'attribute vec4 d; uniform float uT; varying float l; varying vec3 q; void main(){ float a = d.x + uT * (.42 + d.y * .05); vec3 c = vec3(78. + d.w * 34. + step(1.5, d.w) * 62. + 3.5 * sin(uT * .11 + d.w * 2.), -6.5 + 1.8 * sin(uT * .17 + d.w * 1.7), -2.6 - .6 * d.w); float R = 1.5 + d.y; vec3 o = vec3(cos(a) * R * 1.7, sin(a * 2. + d.x) * .5 + d.z, sin(a) * R * .5); float vr = -sin(a); vec3 p = position * (.8 + d.y * .14); p.y += p.x * .3 * sin(uT * 9. + d.x * 5.) * step(p.x, 0.); p.x *= vr; l = abs(vr); q = position; gl_Position = projectionMatrix * viewMatrix * vec4(c + o + p, 1.); }', fragmentShader: 'varying float l; varying vec3 q; void main(){ vec3 c = mix(vec3(1., .96, .85), vec3(.35, .75, .95), l); c = mix(c, vec3(1., .72, .35), smoothstep(.02, .09, q.y) * .6); gl_FragColor = vec4(c, .95);\n#include <colorspace_fragment>\n}' }), o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 2.6; scen.add(o); }

  if(MANATT){
    const q=slump(41), IB=new Map();
    for(let x=18;x<626;x+=6+q()*7){
      const z=-6.5-q()*9,s=.7+q()*1.2,k=floor(x/40);
      if(!IB.has(k))IB.set(k,new Bygg(900+k));const B=IB.get(k);
      for(let j=0;j<4;j++){const h=(1.2+q()*1.8)*s;B.lagg(new T.ConeGeometry(.24*s+.08*h,h,6),['#7adcf0','#a8e8ff','#4ab8dc'][j%3],0,laga(x+(q()-.5)*1.8*s,h*.45,z+(q()-.5)*1.4,(q()-.5)*.3,q()*3,(q()-.5)*.55));}
    }
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.12,transparent:true,opacity:.93});
    m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n float kv = 1. - abs(dot(normalize(vNormal), normalize(vViewPosition))); totalEmissiveRadiance += diffuseColor.rgb * (.14 + .75 * pow(kv, 1.8));');};
    m.customProgramCacheKey=()=> 'sjois';
    for(const B of IB.values()){const mesh=new T.Mesh(B.geo(),m);mesh.receiveShadow=true;scen.add(mesh);}
  }
  // ---- näckrosor och lotuslyktor på ytan ----
  const lotus = (x, y, z, s, f, l) => { const B = v.b(x); for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + k * .35, lut = .35 + k * .38; B.lagg(new T.SphereGeometry(.34 * s, 10, 8).scale(.42, 1.5, .16).translate(0, .42 * s, 0), k ? (MANATT&&y>=0 ? '#bfe8ff' : f) : '#ffffff', k ? 0 : 12, new T.Matrix4().makeTranslation(x, y + .05, z).multiply(new T.Matrix4().makeRotationY(a)).multiply(new T.Matrix4().makeRotationX(lut))); } B.klot(.17 * s, '#fff2b0', 12, laga(x, y + .3 * s, z), 1); const o = v.glöd(x, y + .45 * s, z + .4, 2 * s, l); L.blommor.push({ x, y, o, s: .22, vak: 0 }); if (y < 1) spegel(x, z + 2.3, 1.5 * s, 3.6, '#ffdc90', .55); };
  const blad = (x, w, z = 0, stadig = 1, f = '#1f7a5a') => { const g = new T.Group(), B = new Bygg(floor(x) + 3), s = new T.Shape(); s.absarc(0, 0, w / 2, .16, PI * 2 - .16); s.lineTo(w * .06, 0); B.lagg(new T.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelThickness: .03, bevelSize: .05, bevelSegments: 2, curveSegments: 36 }).rotateX(-PI / 2).rotateY(2.2), MANATT?'#85bbcf':f, 0, laga(0, -.10, 0)); B.lagg(new T.TorusGeometry(w / 2 + .02, .03, 6, 44).rotateX(PI / 2), MANATT?'#d7f5ff':'#9ae070', 8, laga(0, -.02, 0)); for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2 + .3; B.mellan([0, .005, 0], [cos(a) * w * .46, .005, sin(a) * w * .46], .022, .012, '#a8ffe0', 12, 4); } const m = new T.Mesh(B.geo(), v.sm); m.receiveShadow = true; g.add(m); g.scale.z = .72; scen.add(g); const p = stadig ? v.platta({ x0: x - w / 2 + .1, x1: x + w / 2 - .1, y: .16, typ: 'matta' }) : null; let sj = 0; v.rorliga.push((t, dt) => { if (abs(x - (v.KX ?? 0)) > 24) return; if (p) { p.dv += (-p.dip * 60 - p.dv * 5) * dt; p.dip = max(-.1, min(.35, p.dip + p.dv * dt)); sj = max(0, min(1.5, sj + (PA === p ? SVAR.bladSjunk : -.8) * dt)); p.y0 = .16 - max(0, sj - SVAR.bladStart); /* står man kvar sjunker bladet */ } g.position.set(x, (p ? p.y0 - p.dip : .14) + .03 * sin(t * 1.4 + x), z); g.rotation.z = .02 * sin(t * 1.1 + x); }); };
  // ---- sjunkna ruiner på botten ----
  const pelare = (x, z, h, bruten) => { const B = v.b(x), y = v.markYZ(x, z) - .3; B.lada(1.5, .5, 1.5, '#3a6a86', 0, laga(x, y + .25, z), .08); B.ror(.52, .46, h, '#4a7e98', 0, laga(x, y + .5 + h / 2, z, 0, 0, bruten ? .05 : 0), 14); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; B.mellan([x + cos(a) * .52, y + .6, z + sin(a) * .52], [x + cos(a) * .47, y + h + .3, z + sin(a) * .47], .05, .05, '#2f5c78', 0, 4); } if (!bruten) B.lada(1.4, .42, 1.4, '#5a90a8', 0, laga(x, y + h + .7, z), .08); for (let i = 0; i < 9; i++) B.klot(.12 + r() * .14, ['#2fb8a0', '#5ae8ff', '#a8ffe0'][i % 3], 0, laga(x + (r() - .5) * 1.2, y + .5 + r() * h * .8, z + .45), 1); };
  // ---- sjöbotten: rundade stenar, gamla rötter och vass som reser sig mot ljuset ----
  { const q = slump(71), blad = (B, x, y, z, l, a, lut, f) => { const g = new T.SphereGeometry(1, 6, 3).scale(l * .5, .02, l * .055).translate(l * .5, 0, 0), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const k = P.getX(i) / l; P.setY(i, P.getY(i) - k * k * l * .55); } g.computeVertexNormals(); B.lagg(g, f, 0, laga(x, y, z, 0, a, lut)); }, F = ['#1f6a4a', '#2a8256', '#17553f'];
    const vass = (x, z, n, h0) => { const B = v.b(x), y0 = v.markYZ(x, min(0, z)) - .2; for (let i = 0; i < n; i++) { const X = x + (q() - .5) * 1.5, Z = z + (q() - .5) * .5, h = min(-y0 - .8, h0 * (.6 + .6 * q())), lu = (q() - .5) * .16, f = F[floor(q() * 3)]; let p = [X, y0, Z]; for (let k = 1; k <= 5; k++) { const u = k / 5, w = [X + lu * h * u * u, y0 + h * u, Z]; B.mellan(p, w, .034 * (1.2 - u), .034 * (1. - u * .8), f, 0, 3); if (k < 5) blad(B, w[0], w[1], w[2], .8 + q() * .7, (q() < .5 ? 0 : PI) + (q() - .5) * .8, .75 + q() * .3, f); p = w; } } };
    const rot = (x, z, s) => { const B = v.b(x), y = v.markYZ(x, z); for (let g = 0; g < 4; g++) { const d = g % 2 ? 1 : -1, L0 = (2.6 + q() * 1.8) * s; let p = [x, y + .75 * s, z]; for (let k = 1; k <= 8; k++) { const u = k / 8, X = x + d * L0 * u, w = [X, v.markYZ(X, z) + .75 * s * (1 - u) ** 1.2 + .24 * s * sin(u * 7 + g * 2) * (1 - u) - .08, z + (g - 1.5) * .28 * u]; B.mellan(p, w, .30 * s * (1.12 - u), .30 * s * (1.04 - u * .95), g > 1 ? '#3a4034' : '#46483a', 1, 9).klot(.29 * s * (1.04 - u * .95), '#40443a', 1, laga(...w), 1); p = w; } } };
    for (let x = 22, k = 0; x < 616; x += 2.6 + q() * 2.6, k++) { const z = k % 3 ? -1.9 - q() * 3.2 : -1.55, R = .30 + q() * q() * 1.15, y = v.markYZ(x, z); v.b(x).lagg(new T.SphereGeometry(R, 14, 8), ['#2a5560', '#234a58', '#326068'][k % 3], 0, laga(x, y + R * .18, z, 0, q() * 3, (q() - .5) * .3, [1.35, .62, 1])); if (k % 2) vass(x + 1.2, -2.2 - q() * 2.6, 2 + floor(q() * 3), 2.2 + q() * 3.2); if (k % 8 === 3) rot(x + 1, -2.5, .8 + q() * .5); if (k % 5 === 1) v.b(x).lagg(new T.SphereGeometry(.34 + q() * .3, 14, 10), '#1a3a48', 0, laga(x + 1.7, v.markYZ(x + 1.7, 0) - .10, 1.45, 0, 0, 0, [1.4, .7, .7])); }
    /* näckrosornas stjälkar går hela vägen ner */ for (const [x, z] of [[17.5, 0], [20, -4.6], [22.5, 0], [25, -3.4], [27.5, 0], [30.6, -4.5], [33, 0], [36.5, -3.2], [47, -4.4], [50.5, 0], [54, -3], [55.5, 0], [60.5, 0], [63, -4.2], [65.6, 0], [72, -3.2], [283.5, 0], [288, 0], [300, -4.6], [318, -3.4]]) { const B = v.b(x), y = v.markYZ(x, min(0, z - .5)); let p = [x, -.15, z - .5]; for (let k = 1; k <= 22; k++) { const w = [x + .30 * sin(k * .27 + x), mix(-.15, y, k / 22), z - .5 - .2 * sin(k * .2)]; B.mellan(p, w, .035, .035, '#2a7a50', 0, 3); p = w; } } }
  // lysande koraller och havsblommor
  for (let x = 24, k = 0; x < 616; x += 2.2 + r() * 2.4, k++) { const z = k % 3 ? -1.7 - r() * 1.6 : 1.2, y = v.markYZ(x, min(0, z)), B = v.b(x), f = (MANATT?['#8df6ff','#548bff','#a8ffe0','#b68aff','#57ff9f']:['#5ae8ff','#39e0ff','#a8ffe0','#3ab8e8','#7affc0'])[k % 5], h = (z > 0 ? .4 : .8) + r() * .8; if (k % 2) { for (let i = 0; i < 6; i++) { const a = (i - 2.5) * .28; B.mellan([x, y - .1, z], [x + sin(a) * h, y + cos(a) * h, z + (r() - .5) * .3], .09, .05, new T.Color(f).multiplyScalar(.55), 0, 6).klot(.10, f, 12, laga(x + sin(a) * h, y + cos(a) * h, z), 1); } } else { B.mellan([x, y - .1, z], [x, y + h * .7, z], .1, .16, '#2a5a7a', 0, 8); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; B.mellan([x, y + h * .7, z], [x + cos(a) * .5 * h, y + h * 1.25, z + sin(a) * .3 * h], .05, .03, f, 12, 5); } } const o = v.glöd(x, y + h, z + .3, 1.5, f); L.blommor.push({ x, y, o, s: .22, vak: 0 }); }

  if(ML){
    const q=slump(617), palette=['#8df6ff','#6e91ff','#c495ff','#a8ffe0'];
    for(let x=-5,k=0;x<15;x+=2.8+q()*1.7,k++){
      const z=-2.2-q()*1.35,y=v.markYZ(x,z),f=palette[k%4],B=v.b(x),h=.36+q()*.52;
      for(let j=0;j<5;j++){const a=(j-2)*.24,xx=x+sin(a)*h,yy=y+cos(a)*h;
        B.mellan([x,y,z],[xx,yy,z],.05,.026,'#17436d',0,5).klot(.065+q()*.03,f,12,laga(xx,yy,z),1);}
      v.glöd(x,y+h,z+.1,1.35,f);
    }
    for(let x=28;x<615;x+=4.5+q()*3.5){
      const z=-2.8-q()*2.2,y=v.markYZ(x,z),B=v.b(x),f=palette[floor(q()*4)];
      for(let j=0;j<6;j++){const xx=x+(q()-.5)*1.5,zz=z+(q()-.5)*.8,h=.1+q()*.30;
        B.lagg(new T.OctahedronGeometry(h,0).scale(.48,1.35,.48),f,j%3===0?12:2,laga(xx,y+h,zz,0,0,(q()-.5)*.7));}
      v.glöd(x,y+.35,z,1.1,f);
    }
  }

  // ---- Tunna, ojämna undersjöiska grotttak i stället för den stora blå blockmassan över vattenytan. ----
  for (const [a, b, T0] of [[166.5, 278.5, T1], [350.5, 577.5, T2]]) { const n = Math.round((b - a) / .5), P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const x = mix(a, b, i / n), y = min(-.12, T0(x) + .14 * sin(x * 2.1) + .09 * sin(x * 5.3)), yt = min(-.04, y + .42 + .17 * sin(x * .85) + .08 * sin(x * 3.2)); P.push(x, y, 1.0, x, yt, 1.0, x, y, -4.5); U.push(0, 0, 0, 1, -1, 0); if (i < n && T0(x) < 2 && T0(x + (b-a)/n) < 2) { const q = i * 3; I.push(q, q + 3, q + 1, q + 1, q + 3, q + 4, q, q + 2, q + 3, q + 2, q + 5, q + 3); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I);
    const m = new T.ShaderMaterial({ side: T.DoubleSide, fog: false, uniforms: tid, vertexShader: V0, fragmentShader: `varying vec2 u; varying vec3 p; uniform float uT; ${BRUS} void main(){ float a = n1(p.xy * .7) * .5 + n1(p.xy * 2.1) * .3 + n1(p.xy * 5.) * .2; vec3 c = mix(vec3(.008, .041, .095), vec3(.045, .18, .24), a * a * 1.5); float ad = smoothstep(.05, .0, abs(n1(p.xy * .45 + 7.) - .5)); c += vec3(.2, .8, .9) * ad * .22; float k = smoothstep(.12, .0, u.y) * step(0., u.x + .5); c = mix(c, vec3(.12, .42, .46), k * .75); vec2 f = fract(p.xy * .9) - .5; float h = h1(floor(p.xy * .9)); c += mix(vec3(.4, 1., 1.), vec3(.6, 1., .85), step(.94, h)) * step(.88, h) * smoothstep(.12, .03, length(f)) * (.5 + .5 * sin(uT * 2. + h * 60.)); c *= mix(1., .55, smoothstep(-1., 0., -u.x - .0)); gl_FragColor = vec4(c, 1.);${UT}}` }), o = new T.Mesh(g, m); o.frustumCulled = false; scen.add(o);
    for (let x = a + 5; x < b - 5; x += 1.6 + r() * 2.6) { if (T0(x) >= 2) continue; const y = min(-.12, T0(x)), h = .4 + r() * 1.1; v.b(x).lagg(new T.ConeGeometry(.16 + r() * .16, h, 6), r() < .25 ? '#6ff0ff' : '#1c4058', r() < .25 ? 12 : 0, laga(x, y - h / 2 + .1, .3 - r(), PI, 0, 0)); } /* inget osynligt hinder ovanför vattenytan; tak() styr fortfarande dyket */ }

  // ==== 1. Näckrosorna: spring lätt, bladen sjunker om man stannar ====
  let PA = null; const NOD = [], hopp = (x, y, n) => { NOD.push(n); };
  for (const [x, w] of [[17.5, 3], [22.5, 2.6], [27.5, 3], [33, 2.8], [50.5, 3], [55.5, 2.6], [60.5, 2.6], [65.6, 3.2]]) blad(x, w - (x >= 50.5 ? SVAR.bladSmalt : 0), -.05); for (const [x, w, z] of [[14.6, 1.6, -3], [20, 2.2, -4.6], [25, 1.8, -3.4], [30.6, 2.6, -5.5], [36.5, 2, -3.2], [47, 2.2, -4.4], [54, 1.8, -3], [63, 2.2, -4.2], [72, 2, -3.2], [84, 2.4, -5], [283, 2, -3], [300, 2.4, -4.6], [318, 2, -3.4], [336, 2.2, -4.4]]) { blad(x, w, z, 0, '#17604c'); r(); lotus(x + .1, .16, z + .1, w * .48, '#ffe8b0', '#ffe8b0'); }
  v.rad(17, 1.2, 34, 1.2, 9); v.rad(39, 5.2, 43, 5.2, 4, .6); v.rad(50, 1.2, 66, 1.2, 9); L.flyg(30.2, 2.5, { ater: 5, dx: .5 }); L.flyg(58, 2.6, { ater: 5, dx: .6 });
  V.brann(45, 2.2, SVAR.ytfara); V.brann(58, 2.2, SVAR.ytfara);
  // ==== 2. Första dyket: lugnt och öppet, en pärlslinga att följa ====
  const port2 = (x0, y0, x1, y1, n, h) => v.rad(x0, y0, x1, y1, n, h); port2(72, -2.5, 86, -6, 7, -1.2); port2(88, -6.4, 104, -4, 8, 1.6); port2(106, -4.6, 122, -9, 8, 1.2); port2(124, -9.2, 146, -7, 10, -1.8); port2(148, -6.6, 164, -6.4, 8, 1.4);
  for (const x of [80, 86.5, 93, 99.5]) pelare(x, -2.6, 4.6, x === 93);
  V.brann(112, -8, { dy: 1.6, T: 5 }); V.brann(128, -5, { dy: 1.8, T: 4.6 }); V.brann(141, -9.6, { dy: 1.5, T: 4.2 }); V.blas(119, -5.4); V.blas(153, -8.4); v.äpple(101, -10.8);
  for (const [x,y] of [[95,-5],[108,-6],[135,-8],[158,-6]]) V.brann(x,y,SVAR.dykfara);
  // The former constant headwind is now two rhythmically changing lanes in RYTM.
  // ==== 3. Sjunkna staden: murar med öppningar, strömmar och en gömd luftficka ====
  for (const [x, y, h] of [[184, -7, 5], [196, -9.4, 4.6], [208, -5.8, 4.4], [221, -9, 4.4], [256, -6.4, 4.4], [268, -8.8, 4.6]]) { V.mur(x, y, SVAR.stadGap); v.rad(x - 2, y, x + 2, y, 3); }
  V.brann(190.4, -7.6, { dy: 2.6, T: 4.4 }); V.brann(202.4, -7, { dy: 2.8, T: 4 }); V.blas(214.6, -7.6); V.strom(226, 232, -13, -3.4, .6, 5.2); V.brann(238.5, -5, { dy: .7, T: 3 }); V.brann(262, -8, { dy: 2.8, T: 3.8 }); v.rad(229, -10.6, 229, -5, 5); v.rad(235, -9.4, 249, -9.4, 7); v.äpple(245, -1.9); v.rad(243.2, -2.2, 246.8, -2.2, 3);
  V.brann(196,-9.4,SVAR.portfara); V.brann(256,-6.4,{...SVAR.portfara,fas:PI});
  // ==== 4. Manetlyftet: upp ur vattnet, från manet till manet, och ett högt dyk ner igen ====
  const luft = (x, y, i, w = 1.2, svaj = false) => { const g = manet(1.35 * w / 1.2, ['#5ae8ff', '#8df6ff', '#a8ffe0', '#7ae0ff'][i % 4], ['#1a8ad8', '#2a8ae8', '#1ab88a', '#1a7ad8'][i % 4], 14, 3.2), p = v.platta({ x0: x - w, x1: x + w, y, typ: 'studs', studs: 13.4 }); g.position.set(x, y - w / 1.2, 0); v.rorliga.push((t, dt) => { if (abs(x - (v.KX ?? 0)) > 26) return; p.dv += (-p.dip * 220 - p.dv * 8) * dt; p.dip += p.dv * dt; const k = max(-.25, min(.45, p.dip)); g.scale.set(1 + k * .5, 1 - k * .8, 1 + k * .5); if (svaj) { const X = x + SVAR.manetSvaj * sin(t * (.65 + i * .12) + i * 1.5); p.vx = X - g.position.x; p.x0 = X - w; p.x1 = X + w; g.position.x = X; } g.position.y = y - w / 1.2 + .05 * sin(t * 1.3 + x); }); NOD.push({ typ: 'svamp', p, x, y }); };
  // Surface passages: floating ice, fragile ice and short downhill launches.
  const YTFLAK = [];
  const isflak = (x,y,w,typ='fast',rise=0,nod=false) => {
    const half=w/2-.06, g=new T.Group(), geo=new T.CylinderGeometry(1,.86,.27,8,1);
    const lut = X => rise*(.5-clamp(X/w,-.5,.5));
    const a=geo.attributes.position;
    for(let i=0;i<a.count;i++){const X=a.getX(i)*w/2; a.setXYZ(i,X,a.getY(i)-.135+lut(X),a.getZ(i)*1.48);}
    a.needsUpdate=true;geo.computeVertexNormals();
    const top=MANATT?new T.ShaderMaterial({fog:false,uniforms:tid,vertexShader:V0,fragmentShader:`varying vec3 p; uniform float uT; ${BRUS} ${ISFBM} ${ISF} void main(){vec3 c=isen(p.xz*1.25)+vec3(.025,.07,.095);gl_FragColor=vec4(c,1.);${UT}}`}):new T.MeshStandardMaterial({color:'#78c7ef',roughness:.36,metalness:.08,emissive:'#204f8f',emissiveIntensity:.32});
    const edge=new T.MeshStandardMaterial({color:MANATT?'#8ad8f0':'#346ca5',roughness:.48,emissive:'#153e71',emissiveIntensity:.24});
    const ice=new T.Mesh(geo,[edge,top,edge]);ice.receiveShadow=true;g.add(ice);
    const lines=[];
    for(const [a,b] of [[[-.4,0],[.4,0]],[[0,0],[-.20,.78]],[[0,0],[.22,-.88]],[[-.20,.78],[-.35,.35]],[[.22,-.88],[.36,-.30]]]){
      for(const [u,z] of [a,b]) lines.push(u*w,lut(u*w)+.018,z);
    }
    const cracks=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(lines,3)),new T.LineBasicMaterial({color:'#d9f9ff',transparent:true,opacity:.32,depthWrite:false}));
    g.add(cracks);g.position.set(x,y,0);scen.add(g);
    const p=v.platta({x0:x-half,x1:x+half,y,typ:typ==='rorlig'?'gunga':'matta'});
    const f={x,y,w,typ,p,g,cracks,last:0,ater:0};
    p.cx=x;p.cy=y;p.yAt=X=>p.cy+lut(X-p.cx);
    if(typ==='glid'){p.rutsch=true;p.topp=()=>SVAR.isGlid;}
    if(typ==='tunn')p.flyktig=true;
    YTFLAK.push(f);
    if(nod)NOD.push({typ:typ==='glid'?'kana':'hylla',p,x,y:y+rise*.5,ny:1});
    v.rorliga.push((t,dt)=>{
      const X=x+(typ==='rorlig'?SVAR.isSvaj*sin(t*.9+x*.09):0),Y=y+(typ==='rorlig'?.11*sin(t*1.3+x):0);
      p.vx=X-p.cx;p.vy=Y-p.cy;p.cx=X;p.cy=Y;
      if(f.ater>0){f.ater=max(0,f.ater-dt);if(f.ater<=0&&S_&&abs(S_.x-X)<half&&abs(S_.y-Y)<.9)f.ater=.25;}
      const b=f.ater>0;
      p.x0=b?1e6:X-half;p.x1=b?1e6:X+half;
      g.position.set(X,Y-(b?min(1.7,(SVAR.isAter-f.ater)*3):0),0);
      g.visible=!b||f.ater>SVAR.isAter-.65;
      cracks.material.opacity=typ==='tunn'?.32+.66*clamp(f.last/SVAR.isTid):.46;
    });
    return f;
  };
  const nollYta=()=>{for(const f of YTFLAK){f.last=f.ater=0;f.p.x0=f.x-f.w/2+.06;f.p.x1=f.x+f.w/2-.06;f.g.visible=true;f.g.position.set(f.x,f.y,0);}};
  const ytaSteg=(dt,S,q)=>{
    if(!q.spelar)return;
    for(const f of YTFLAK)if(f.typ==='tunn'&&f.ater<=0){
      const on=S.mark&&S.p===f.p;
      f.last=on&&abs(S.vx)<SVAR.isFart?f.last+dt:max(0,f.last-dt*2);
      if(f.last>=SVAR.isTid){f.ater=SVAR.isAter;f.last=0;f.p.x0=f.p.x1=1e6;if(on){S.mark=false;S.p=null;S.vy=-2;q.ljud.plask();}}
    }
  };
  // Momentum Flow: opt-in alternate opening across the lake. No player tuning.
  let flowShowcase = null;
  if (flow) {
    const pads = FLOW_PADS;
    pads.forEach(([x, y], i) => { luft(x, y, i, 1.55); NOD.at(-1).flow = true; });
    const {x0,x1,y} = FLOW_FINISH, x = (x0 + x1) / 2;
    const p = v.platta({ x0, x1, y, typ: 'matta' });
    // A broad, luminous leaf raft: solid runway for a full-speed combo landing.
    const B = new Bygg(95);
    B.lagg(new T.SphereGeometry(1, 40, 16), '#124e51', 1, laga(x, y - .30, 0, 0, 0, 0, [(x1-x0)/2 + .24, .32, 1.85]));
    B.lagg(new T.SphereGeometry(1, 40, 12), '#42b991', 2, laga(x, y - .05, 0, 0, 0, 0, [(x1-x0)/2 + .08, .08, 1.72]));
    B.mellan([x0, y+.044, 0], [x1, y+.044, 0], .034, .034, '#b8ffdc', 7, 6);
    for (let i=0; i<10; i++) {
      const px=x0+.65+i*1.35, z=1.5*Math.sqrt(Math.max(0,1-((px-x)/7.1)**2));
      for (const dir of [-1,1]) B.mellan([px-.55,y+.04,0],[px+.35,y+.02,dir*z],.022,.012,'#8de6bd',4,5);
    }
    const mesh = new T.Mesh(B.geo(), v.sm); mesh.receiveShadow = true; scen.add(mesh);
    // Mark the end of the landing lane with the water's reflected moonlight.
    v.glöd(x0+.7, y+.10, -.5, 1.4, '#a8ffe0'); v.glöd(x1-.5, y+.10, -.5, 1.4, '#a8ffe0');
    NOD.push({ typ: 'hylla', p, x: x0+2.2, y, flow: true });
    flowShowcase = { pads, finish: p, end: x1 };
  }
  blad(283.5, 3.2, -.05); blad(288, 3, -.05);
  // A lower, faster surface route alongside the original high jellyfish chain.
  isflak(298,.45,4.6,'tunn');isflak(306,.65,4.8,'rorlig');isflak(314,.45,4.8,'tunn');
  isflak(323,.75,6.6,'glid',1.25);isflak(333,.50,5.4,'rorlig');isflak(341,.35,5.4,'tunn');
  // A short break in the underwater city, then back down into the ruins.
  isflak(242.8,.34,4.2,'tunn');isflak(248,.44,3.8,'rorlig');
   [[293.5, 1.4], [301, 3.6], [309, 5.8], [317, 8.2], [325, 10.4], [333, 12]].forEach(([x, y], i) => luft(x, y, i, 1.2, true)); V.brann(313, 12, SVAR.manetFara); V.brann(329, 16, SVAR.manetFara); v.rad(337, 14.6, 346, 3.6, 7, 2.6); v.äpple(333, 16.6); v.rad(284, -4, 344, -6, 14, 1.6); V.blas(312, -7); V.brann(328, -8, { dy: 2, T: 5 });
  // ==== 5. Djupet: mörkt, bara Lykta lyser ====
  const LYK = V.lykta(361, -15.4); V.brann(376, -14, { dy: 1.6, T: 4 }); V.brann(388, -18.6, { dy: 1.8, T: 4.6 }); V.blas(395, -14); V.brann(403, -16.4, { dx: 2.4, dy: 1.4, T: 5 }); V.mur(382, -16, 6, 'tang'); V.mur(411, -18, 5.4, 'tang'); V.blas(418, -14.6); V.brann(425, -18.4, { dy: 1.6, T: 4 }); v.rad(366, -15.4, 380, -16, 7, -.8); v.rad(384, -15.6, 400, -18, 8, -1.4); v.rad(404, -18.6, 424, -16, 9, .8); v.äpple(391, -20.4);
  V.blas(369,-17); V.blas(409,-14); V.brann(414,-19,SVAR.djupFara);
  // ==== 6. Ålens jakt genom tångskogen ====
  for (const [x, y] of [[448, -14.6], [462, -16], [476, -12], [490, -15.6], [504, -11.8], [518, -15]]) { V.mur(x, y, SVAR.tangGap, 'tang'); v.rad(x - 1.6, y, x + 1.6, y, 3); } V.strom(452, 459, -18, -10, 0, SVAR.tangStromY); V.strom(494, 501, -17, -9, 0, SVAR.tangStromY); v.rad(436, -14, 445, -14.6, 4); v.rad(523, -14.6, 556, -14, 12, 1);
  // ==== 7. Lillmånen: lossa tre skuggknutar medan ålen vaktar ====
  const LM = lillmane(v, scen, NX, -17.4, 4.4), KN = [[-4.9, -.6], [0, 5.2], [4.9, -.6]].map(([dx, dy]) => { const B = new Bygg(95); B.klot(.62, '#140a0e', 0, laga(0, 0, 0), 2); for (let i = 0; i < 9; i++) { const a = i * 2.4, e = Math.acos(1 - 2 * (i + .5) / 9); B.klot(.20, i % 2 ? '#ff5a2a' : '#ff7a3a', 14, laga(sin(e) * cos(a) * .50, cos(e) * .50, sin(e) * sin(a) * .50), 1); } /* glöden syns mellan taggarna */ for (let i = 0; i < 26; i++) { const a = i * 2.4, e = Math.acos(1 - 2 * (i + .5) / 26), d = new T.Vector3(sin(e) * cos(a), cos(e), sin(e) * sin(a)); B.lagg(new T.ConeGeometry(.10, .5, 5), i % 2 ? '#7a1a14' : '#ff5a2a', i % 2 ? 0 : 12, new T.Matrix4().compose(d.clone().multiplyScalar(.72), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d), new T.Vector3(1, 1, 1))); } const n0 = new T.Vector3(dx, dy, 0).normalize(), sida = new T.Vector3(-n0.y, n0.x, 0); for (let i = 0; i < 7; i++) { const v0 = (i - 3) * .42, ax = new T.Vector3(0, 0, 1).multiplyScalar(cos(v0)).addScaledVector(sida, sin(v0)); let p = [0, 0, 0]; const L0 = 1 + r() * .5; for (let k = 1; k <= 8; k++) { const u = k / 8 * L0, q = n0.clone().multiplyScalar(cos(u)).addScaledVector(ax, sin(u)).multiplyScalar(4.52), s = [q.x - dx + .12 * sin(k * 1.7 + i) * sida.x, q.y - dy + .12 * sin(k * 1.7 + i) * sida.y, q.z - 1.1]; B.mellan(p, s, .17 * (1.1 - k / 9), .17 * (1.1 - (k + 1) / 9), k % 3 ? '#3a0f1c' : '#c03a1a', 0, 7); p = s; } } const g = new T.Group(), m = new T.Mesh(B.geo(), v.sm); g.add(m); const o = v.glöd(0, 0, 0, 2.1, '#ff9210'); scen.remove(o); o.renderOrder = 61; o.position.z = .8; g.add(o); g.position.set(NX + dx, -17.4 + dy, .5); scen.add(g); const skal = new T.Mesh(new T.IcosahedronGeometry(1.05, 1), new T.MeshBasicMaterial({color:'#ff3024', wireframe:true, transparent:true, opacity:.9,depthWrite:false})); skal.renderOrder=61; skal.visible=false; g.add(skal); return { x: NX + dx, y: -17.4 + dy, g, skal, stangd:false, k: 1, borta: 0 }; });
  const AL = V.al(); AL.visa(false); const F = { lage: 'vila', T: 0, w: 1, a: 2 };
  // ---- sparplatser och bokstäver ----
  for (const [x, y] of [[106.5, 0], [172, 0], [281.5, 0], [355, 0], [434, 0], [540, 0]]) { const b = M(x), h = 6.5; pelare(x, -1.6, h - 1.2, false); const s = L.sparljus(x, b + h - .1, -1.6); s.h = 26; }
  for (const [i, c] of [...'MÅNSKEN'].entries()) v.bokstav(c, [27.5, 97, 189.9, 325, 399, 483, 548][i], [3, -3.4, -5.4, 13.4, -19.6, -13.4, -13][i], '#0a1a4a', '#fff2c0');
  const GOM = gomda(v, scen, [{ x: 41.2, y: 7.4, bo: 0 }, { x: 246.8, y: -1.95, bo: 0 }, { x: 392.6, y: M(392.6) + .3 }, { x: 333, y: 17.4, bo: 0 }], [6.2, M(7.4), -1.0, .8], 'mansjo');
  // ---- mörkret: allt utom det som lyser släcks ner ----
  const MRK = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, blending: T.MultiplyBlending, premultipliedAlpha: true, uniforms: { ...tid, k: { value: 0 }, a: { value: new T.Vector3(0, 0, .3) }, b: { value: new T.Vector3(9, 9, .5) }, d: { value: new T.Vector3(9, 9, 0) }, asp: { value: 2 } }, vertexShader: 'varying vec2 u; void main(){ u = position.xy * 2.; gl_Position = vec4(position.xy * 2., 0., 1.); }', fragmentShader: 'varying vec2 u; uniform vec3 a, b, d; uniform float k, asp, uT; float l(vec3 q){ if (q.z < .01) return 0.; vec2 e = (u - q.xy) * vec2(asp, 1.); return 1. - smoothstep(q.z * .25, q.z * 1.3, length(e) * (1. + .03 * sin(uT * 5.))); } void main(){ float s = clamp(l(a) * .75 + l(b) * 1.1 + l(d) * 1.2, 0., 1.); vec3 c = mix(vec3(.09, .12, .24), vec3(1.), s); gl_FragColor = vec4(mix(vec3(1.), c, k), 1.); }' }), mq = new T.Mesh(new T.PlaneGeometry(1, 1), MRK); mq.frustumCulled = false; mq.renderOrder = 60.5; mq.visible = false; scen.add(mq); let mork = 0; const pv = new T.Vector3();
  v.mål = { x: 9e3, y: M(652) + .55, g: new T.Group() }; /* ingen port: jättemaneten är målet, se manetfard.js */ v.rad(640, M(640) + 1.1, 648.4, M(648) + 1.1, 5, .5); lotus(643.6, M(643.6), -2.2, .8, '#ffd0e4', '#ffb8d8'); lotus(656.4, M(656.4), -1.9, 1, '#ffe8b0', '#ffe08a'); // manetvägen: en rad maneter som hoppar över ytan, från näckrosorna till den sjunkna staden. Missar man landar man mjukt i vattnet
  { const n0 = NOD.length; [[51, 2.6], [58.6, 3.6], [66, 2.8], [73.4, 2.0], [80.8, 2.4], [88.2, 3.2], [95.6, 4.0], [103, 3.4], [132.6, 3.4], [140, 4.2], [147.4, 3.4], [154.8, 2.4], [161.4, 1.6]].forEach(([x, y], i) => luft(x, y, i)); for (const n of NOD.slice(n0)) n.ny = 1; }
  isflak(110.4,1.30,4.6,'tunn',0,true);isflak(117.8,1.18,5.2,'rorlig',0,true);isflak(125.2,1.25,6.5,'glid',1.7,true);
  isflak(169,.54,4.8,'tunn',0,true);isflak(176.5,.48,5.2,'rorlig',0,true);
  // End the surface chain at the city entrance; diving is still required for the city collectibles.
  isflak(184,.55,5.2,'glid',.85,true);
  const studsvag = NOD.sort((a, b) => a.x - b.x); studsvag.forEach((n, i) => { const m = studsvag[i + 1]; if (!m || n.ny || m.ny || m.x - n.x > 13.8) return; /* de nya länkarna i de långa kedjorna har inga stjärnor, så att medaljen inte blir svårare */ for (const [a, c] of flykt(n.x, n.y, { x: m.x, y: m.y, typ: m.typ }, [.3, .5, .7])) v.stjarnor.push([a, c + .85]); });
  const bub = { alma: v.glöd(0, 0, 0, 1.5, '#9fe8ff'), luna: v.glöd(0, 0, 0, 1.5, '#a8ffe0') }; for (const q of Object.values(bub)) { ML?.bort(q); q.visible = false; q.k = 0; } let inne = 0, c = null, KY = 0, KX = 0, DJ = 0, styr = null, kvar = KN.length; // kvar: knutar som inte är lossade än
  // Luft är gemensam för systrarna, även vid karaktärsbyte. Ingen förbrukning under film.
  const luftm = { kvar: SVAR.luft, varnad: false };
  const bubblaGeo = new T.TorusGeometry(1,.075,8,24);
  const fickor = SVAR.fickor.map(([x, y0]) => {
    const y = clamp(y0, M(x)+1.2, min(-1.6,tak(x)-1.0));
    const g = new T.Group(), m = new T.Mesh(bubblaGeo,new T.MeshBasicMaterial({color:'#b8f5ff',transparent:true,opacity:.88,depthWrite:false}));
    m.scale.setScalar(.85); g.add(m);
    const inre = new T.Mesh(new T.SphereGeometry(.78,16,12),new T.MeshBasicMaterial({color:'#71ddff',transparent:true,opacity:.16,depthWrite:false}));
    g.add(inre); g.position.set(x,y,.6); g.traverse(o=>{o.renderOrder=61;}); scen.add(g);
    return {x,y,g,m,ater:0};
  });
  const luftRing = new T.Group();
  const luftBubblor = Array.from({length:SVAR.luft},(_,i)=>{
    const m = new T.Mesh(bubblaGeo,new T.MeshBasicMaterial({color:'#b8f5ff',transparent:true,opacity:.9,depthTest:false,depthWrite:false}));
    const a=PI/2-i*2*PI/SVAR.luft; m.position.set(cos(a)*1.12,sin(a)*1.12,0); m.scale.setScalar(.075); m.renderOrder=63; luftRing.add(m); return m;
  });
  luftRing.visible=false; scen.add(luftRing);
  const fyllLuft = () => { luftm.kvar=SVAR.luft; luftm.varnad=false; };
  const nollLuft = () => { fyllLuft(); luftRing.visible=false; for(const f of fickor) {f.ater=0;f.g.visible=true;} };
  const luftSteg = (dt,t,S) => {
    const aktiv = c.spelar && S.dod <= 0 && S.simma && S.y < SVAR.luftYta && S.x > 13.6 && !MF.borta() && !['fri','stiger','himlen'].includes(F.lage);
    for(const f of fickor) {
      if(c.spelar) f.ater=max(0,f.ater-dt);
      f.g.visible=f.ater<=0 && abs(S.x-f.x)<28;
      if(f.g.visible) f.m.scale.setScalar(.85+.07*sin(t*3+f.x));
      if(aktiv && f.ater<=0 && luftm.kvar < SVAR.luft-.3 && hypot(S.x-f.x,S.y+.75-f.y)<SVAR.luftRadie){
        fyllLuft();f.ater=SVAR.luftAter;f.g.visible=false;c.ljud.ringer(.25);c.P.ring(f.x,f.y,'#b8f5ff',.5,5);
      }
    }
    luftRing.visible=aktiv;
    if(!aktiv) { if(S.y>=SVAR.luftYta || S.dod>0 || F.lage==='stiger') fyllLuft(); return; }
    luftm.kvar=max(0,luftm.kvar-dt);
    if(luftm.kvar<=SVAR.luftVarning && !luftm.varnad) {luftm.varnad=true;c.ljud.ringer(.15);c.visa('LUFT!',true);}
    if(luftm.kvar<=0 && c.skada(0,true)) {
      S.y=min(S.y+SVAR.luftKnuff,tak(S.x)-1.55); S.vy=SVAR.luftKnuff; V.krock(S); RYTM.krock(S); fyllLuft();
    }
    luftRing.position.set(S.x,S.y+.75,1.4);
    for(const [i,m] of luftBubblor.entries()){m.visible=i<Math.ceil(luftm.kvar);m.material.color.set(luftm.varnad?'#ff8b6a':'#b8f5ff');m.material.opacity=luftm.varnad?.45+.45*abs(sin(t*8)):.9;}
  };
  // ---- jakten och striden vid Lillmånen ----
  const STRAND = 626.5, AV = 9.1, LANDAR = [636, 634.6]; // var månen lägger till, när de hoppar av och var den man styr och systern landar
  // månen vinkar, flyger bort över träden och förvandlas på vägen till den vita månen. När hon är framme tar den målade månen på himlen vid, på samma plats och i samma storlek.
  // Räknas efter att himlen har flyttats med kameran
  const bakom = o => { const m = LM.m.material, v = o > 0; LM.m.renderOrder = o; if (m.transparent === v) return; m.transparent = v; m.depthWrite = !v; m.needsUpdate = true; }; // bakom träden ritas hon i ordning med himlens lager (o), utan djup. Annars syns en ljus kant framför träden
  const manFlyg = () => { const g = LM.g, V0 = LM.un.vit, H = himmel.position; if (F.lage !== 'himlen') { g.visible = true; g.scale.setScalar(1); V0.value = MANE.uHel.value = 0; MANE.uMane.value = MANATT?.80:0; bakom(0); return; } const T0 = F.T, u = ss(.6, 6, T0), hem = u >= 1 || !c; g.visible = !hem; V0.value = ss(3.1, 5.5, T0); MANE.uHel.value = hem ? 1 : 0; MANE.uMane.value = mix(MANATT?.80:0,1,ss(3.6, 6, T0)); if (hem) { if (!F.hemma) { F.hemma = 1; c?.ljud.ringer(.6); } return; }
    /* rak väg i bilden, inte i rummet: då syns hon hela tiden medan hon blir mindre */ const k = c.kamera.position, zm = H.z + 1, fz = (k.z - zm) / (k.z - H.z), px = k.x + (H.x + MANPLATS.x - k.x) * fz, py = k.y + (H.y + MANPLATS.y - k.y) * fz, d0 = k.z + .6, d1 = k.z - zm, d = d0 * (d1 / d0) ** u; g.position.set(k.x + mix((F.px - k.x) / d0, (px - k.x) / d1, u) * d, k.y + (mix((F.py - k.y) / d0, (py - k.y) / d1, u) + .03 * sin(PI * u)) * d, k.z - d); g.scale.setScalar((MANPLATS.R * fz / LM.R) ** u); bakom(g.position.z < -56.5 ? 1.85 : g.position.z < -40.5 ? 1.91 : 0); };
  const alSteg = (dt, t, S) => { F.T += dt; const hot = c.spelar && S.dod <= 0;
    if (F.lage === 'vila' && hot && S.x > 437 && S.x < 470) { F.lage = 'jagar'; F.T = 0; AL.satt(S.x - 13, S.y + 1); AL.s = 1; AL.visa(true); c.ljud.vid(S.x - 13).pang(); c.skak(.5); }
    if (F.lage === 'vila' && hot && S.x > 556) { F.lage = 'vaktar'; F.T = 0; F.a = 0; F.w = 1; AL.satt(NX + 9, -9, PI / 2); AL.s = 1; AL.visa(true); c.ljud.vid(NX + 9).pang(); }
    if (F.lage === 'jagar') { const d = S.x - AL.x; if (S.dod <= 0) { const fart = SVAR.alFart + clamp((d - 4.6) * .6, -1.7, SVAR.alBonus); AL.x += fart * dt; const my = clamp(S.y + .8 + .9 * sin(t * 1.8), M(AL.x) + 1.2, tak(AL.x) - 1), dy = (my - AL.y) * (1 - exp(-2 * dt)); AL.y += dy; AL.a = mix(AL.a, Math.atan2(dy / dt, fart) * .8, 1 - exp(-6 * dt)); } AL.x = max(AL.x, S.x - 15); AL.gap = mix(AL.gap, d < 5 ? .7 + .3 * sin(t * 9) : .15, 1 - exp(-6 * dt)); if (hot && AL.nar(S)) { if (c.skada(-1)) { S.vx = SVAR.alKnuffX; S.vy = SVAR.alKnuffY; } AL.x -= SVAR.alTillbaka; AL.satt(AL.x, AL.y); } if (S.x > 560) { F.lage = 'vaktar'; F.T = 0; F.a = 2.6; F.w = 1; } }
    if (F.lage === 'vaktar') { const w = SVAR.alVarv[kvar] * F.w, R = 8.2 + 1.1 * sin(t * .7), ox = AL.x, oy = AL.y; F.a += w * dt; let mx = NX + cos(F.a) * R * 1.2, my = max(M(NX) + 1.4, -16 + sin(F.a) * R), k = 1 - exp(-2.6 * dt), fart=11;
      if(F.utfall>0){ F.utfall=max(0,F.utfall-dt); if(F.utfall>SVAR.alUtfall){mx=AL.x;my=AL.y;AL.oga.material.opacity=.6+.4*abs(sin(t*30)); F.tx=S.x;F.ty=S.y+.75;} else {mx=F.tx;my=F.ty;k=1;fart=SVAR.alUtfallFart;AL.oga.material.opacity=1;} } else AL.oga.material.opacity=1;
      AL.x += clamp((mx - AL.x) * k, -fart * dt, fart * dt); AL.y += clamp((my - AL.y) * k, -fart * dt, fart * dt); const va = Math.atan2(AL.y - oy, AL.x - ox); let da = va - AL.a; while (da > PI) da -= PI * 2; while (da < -PI) da += PI * 2; AL.a += da * (1 - exp(-7 * dt)); AL.gap = mix(AL.gap, hypot(S.x - AL.x, S.y - AL.y) < 5 ? .9 : .2, 1 - exp(-6 * dt)); if (hot && F.T > .6 && AL.nar(S, true)) { if (c.skada(sign(AL.x - S.x) || 1)) { S.vy = 3; } }
      for (const [i,q] of KN.entries()) { if (q.borta) continue; q.stangd=(F.T+i*SVAR.knutPeriod/3)%SVAR.knutPeriod<SVAR.knutSkal; q.skal.visible=q.stangd; q.g.rotation.z = .05 * sin(t * 3 + q.x); q.g.scale.setScalar((q.stangd?1.18:1) + .08 * sin(t * 5 + q.x)); const d=hypot(S.x-q.x,S.y+.75-q.y);
        if(hot && d<SVAR.knutRadie && (q.stangd || !(S.snurr>0))){const dx=S.x-q.x,dy=S.y+.75-q.y; S.vx=(d>.02?dx/d:-1)*SVAR.knutKnuff;S.vy=(d>.02?dy/d:0)*SVAR.knutKnuff;}
        if (hot && d < SVAR.knutRadie && S.snurr>0 && !q.stangd) { q.skal.visible=false; F.utfall=SVAR.alVarning+SVAR.alUtfall; q.borta = 1; kvar--; F.w = -F.w; c.ljud.vid(q.x).pang(); c.ljud.ringer(.4); c.skak(.4); for (const f of ['#ffe6a0', '#8df6ff', '#ffffff']) c.P.gnistor(q.x, q.y, 16, f, 6); c.P.ring(q.x, q.y, '#fff2b0', .9, 11); c.poang(200); const n = kvar; if (n) c.visa(`${3 - n} / 3`, true); if (!n) { F.lage = 'fri'; F.T = 0; F.utfall=0; c.poang(500); } } } }
    if (F.lage === 'fri') { AL.s = max(.001, 1 - F.T * .8); AL.y += dt * 1.5; if (F.T < 1.2) for (let i = 0; i < 3; i++) { const q = AL.spar[floor(Math.random() * 230)]; c.P.gnistor(q[0], q[1], 2, ['#8df6ff', '#ffe6a0', '#a8ffe0'][i], 3); } else AL.visa(false); if (F.T > .8 && !F.sa) { F.sa = 1; for (const b of L.blommor) if (abs(b.x - NX) < 60) b.vak = 1; } if (F.T > 3 && hot) { F.lage = 'stiger'; F.T = 0; F.sx = S.x; F.sy = S.y; F.vem = S.vem; const f = c.FL[S.vem === 'alma' ? 'luna' : 'alma'].pos; F.fx = f.x; F.fy = f.y; } }
    for (const q of KN) { q.k = max(0, q.k + (q.borta ? -3 : 3) * dt); q.k = min(1, q.k); q.g.visible = q.k > .01; if (q.borta) q.g.scale.setScalar(q.k); }
    const los = KN.length - kvar, ml = F.lage === 'fri' || F.lage === 'stiger' || F.lage === 'himlen' ? 1 : los * .2; LM.un.k.value += (ml - LM.un.k.value) * (1 - exp(-1.6 * dt)); LM.gl.scale.setScalar(.001 + (1 - LM.un.vit.value) * LM.un.k.value * (1 + .04 * sin(t * 2)) * (LM.g.position.y > 0 ? .62 : 1)); { const gl = F.lage === 'fri' && F.T > .8 || F.lage === 'stiger' || F.lage === 'himlen' ? 1 : 0; LM.un.g.value += (gl - LM.un.g.value) * (1 - exp(-3.2 * dt)); LM.sm.visible = LM.un.k.value > .05; }
    // ---- färden: månen stiger ur sjön, seglar bort till stranden och släpper av dem. Sedan flyger hon upp och sätter sig på himlen ----
    const p = LM.g.position; if (F.lage === 'stiger') { const y0 = p.y, T0 = F.T; p.x = mix(NX, STRAND, ss(4.4, 8.6, T0)); p.y = LM.y + 20.8 * ss(0, 6, T0) - 2.2 * ss(6.4, 8.8, T0) + .1 * sin(t * 1.4) * ss(0, 1, T0); p.z = -.6;
      if (Math.random() < dt * 24 && p.y < -3) c.P.ny({ x: p.x + (Math.random() - .5) * 8, y: p.y - 3, vy: 1, dr: .2, s: .2, vs: .1, a: .6, T: 1.2, f: '#e8fbff' }); if (y0 < 0 && p.y > y0 && y0 > -.5 && !F.pl) { F.pl = 1; c.ljud.vid(NX - 3).plask(); c.P.plask(NX - 3, 0); c.P.plask(NX + 3, 0); c.skak(.4); } if (T0 > 9 && !F.k) { F.k = 1; } if (T0 > AV + 1.1) { F.lage = 'himlen'; F.T = 0; F.px = p.x; F.py = p.y; F.hemma = 0; c.ljud.ringer(.4); } }
    else if (F.lage === 'himlen') { if (S.x < STRAND + 5.4 && c.spelar) { S.x = STRAND + 5.4; S.vx = max(0, S.vx); } /* inte ut i sjön igen */ }
    else p.set(LM.x, LM.y, -.6); LM.g.rotation.z = F.lage === 'fri' ? .06 * sin(F.T * 5) : F.lage === 'himlen' ? .10 * sin(F.T * 4.2) * (1 - ss(.6, 2.2, F.T)) : 0; if (AL.g.visible) AL.rita(dt, t); };
  const nollAl = igen => { if (F.lage === 'stiger' || F.lage === 'fri' || F.lage === 'himlen') { if (!igen) return; } Object.assign(F, { lage: 'vila', T: 0, w: 1, sa: 0, k: 0, pl: 0, hemma: 0, utfall:0 }); AL.visa(false); AL.s = 1; for (const q of KN) { q.borta = 0; q.k = 1; q.stangd=false; q.skal.visible=false; } kvar = KN.length; };
  const U = v.slut(); return Object.assign(U, { manljus: ML, farliga: [...v.farliga, ...V.farliga], fron: true, rytm: true, hogt: true, simmar: true, golvF: '#0a2a4a', studsvag, flowShowcase, vaggar: L.vaggar, vatten: [], minK: 2.6, maxK: 652, slut: 652, maxX: 658, LM, STRAND, F, AL, KN, LYK, V, M, tak, luftm, fickor, YTFLAK, RYTM,
    jagare: (P, J) => { if (!((F.lage === 'jagar' || F.lage === 'vaktar') && Math.hypot(P.x - AL.x, P.y - AL.y) < 16)) return false; J.x = AL.x; J.y = AL.y; return true; }, gomda: GOM, lugn: (x, y) => F.lage === 'stiger' && F.T > 1.4 || F.lage === 'himlen' && F.T < 1.2 || MF.borta() || x < 12.5 && x > 3, sjunger: (x, y, s) => { for (const b of L.blommor) if (abs(b.x - x) < 1 + s * 1.6) b.vak = 1; },
    ljus: (x, dt, direkt) => { const d = min(1, max(0, (-KY - .5) / 3)); KX = x; TON.uM.value = 0; himmel.position.set(x, 9 + KY * .5, -62); manFlyg(); djup.material.uniforms.kx.value = x; DJ += (v0(x) + 13 - DJ) * (direkt ? 1 : 1 - exp(-2 * (dt || 0))); LAG.forEach(([m, y], i) => { if (i >= LU) m.position.y = y + min(3.5, DJ); }); return { sol: mix(1, .85, d), fyll: mix(1, 1.5, d), env: 1, solF: SOLF.copy(MANATT?S_IS:S_UPP).lerp(MANATT?S_IS_NER:S_NER, d), fyllF: FYLLF.copy(MANATT?F_IS:F_UPP).lerp(MANATT?F_IS_NER:F_NER, d), dimma: DIM.copy(MANATT?D_IS:D_UPP).lerp(MANATT?D_IS_NER:D_NER,d), film:MANATT&&KY<-1.2?TEMAN.mansjo.filmUnder:undefined }; }, inne: () => false,
    MF, malen: () => { const B = L.mal(6, 0); B.koppla?.(c); return B; }, egenVy: () => MF.pagar(), akt: vem => { if (!c || !S_) return null; if (MF.borta() || F.lage !== 'stiger') return MF.akt(vem, c.FL[vem], S_); if (vem === F.vem) return null; /* systern får egen plats på månen, annars sjunker hon tillbaka till botten */ const e = ss(.15, 1.35, F.T), h = clamp((F.T - AV - .12) / .9), p = LM.g.position, my = p.y + LM.R - .15; return { x: mix(mix(F.fx, p.x - .8, e), LANDAR[1], h), y: mix(mix(F.fy, my, e), M(LANDAR[1]), h) + (1 - e) * e * 1.6 + h * (1 - h) * 6, mark: e > .98 && (h <= 0 || h >= 1), simma: false, vatten: null, p: null, hang: null, vx: h > 0 && h < 1 ? 6 : 0, vy: h > 0 && h < 1 ? 7 - 14 * h : 0, dir: 1, dyk: e < .98 ? { lutar: 0, vrid: 0 } : null }; }, kanBytas: () => F.lage !== 'stiger' && !MF.borta(), kamera: s => { const mf = MF.kamera(s); if (mf) return mf; if (F.lage === 'jagar') return { x: s.x + .4, d: 4.6, upp: 0, k: 7 }; if (F.lage === 'himlen') return F.T < 7.6 ? { x: s.x - 1.2 * (1 - ss(1, 5, F.T)) + .6, d: 11.5, upp: 1.4, k: 1.6 } : null; /* se månen flyga upp och sätta sig */ if (s.x < 572 || F.lage === 'vila' || F.lage === 'jagar') return null; const st = F.lage === 'stiger', p = LM.g.position, h = ss(AV - .6, AV + .9, F.T), y = st ? mix(p.y - .4, 1.6, h) : mix(-17.6, s.y, .32); return { x: st ? mix(p.x, s.x, h) : mix(s.x, NX, .5), d: st ? 11.5 : 7.5, upp: y - s.y - (st ? .2 : 1), k: 3 }; },
    vy: x => MF.pagar() ? { d: 0, upp: 0 } : x > 626 ? { d: .6, upp: .8 } : x > 572 || F.lage === 'stiger' || F.lage === 'jagar' ? { d: 0, upp: 0 } : x > 14 ? { d: KY < -2 ? .1 : 1.6, upp: KY < -2 ? -.4 : .2 } : { d: 0, upp: 0 },
    ater() { MF.nolla(c); this.skjuts = U.skjuts = null; this.mål.x = 9e3; L.nolla(); V.nolla(); LYK.nolla(); nollAl(true); nollLuft(); nollYta(); RYTM.nolla(); inne = 0; }, entre(S) { S.x = .8; S.y = M(.8) + 12; S.vx = 0; S.vy = -2; S.mark = false; S.p = null; },
    fortsatt(S) { if (F.lage === 'himlen') { Object.assign(S, { x: 636, y: M(636), p: null, vx: 0, vy: 0, mark: true, dod: 0, sikte: null, kedja: 0, topp: 0, trygg: 636 }); return true; } const s = L.sista(); if (!s) return false; V.nolla(); nollAl(false); nollLuft(); nollYta(); RYTM.nolla(); Object.assign(S, { x: s.x + .8, y: s.y + .8, p: null, vx: 0, vy: 0, mark: false, dod: 0, sikte: null, kedja: 0, topp: 0, trygg: s.x }); return true; }, tillbaka(S) { S.dod = 0; fyllLuft(); },
    // simma: fritt åt alla håll. Kroppen har fart och svänger i bågar, släpper man glider hon ut. Hopp är ett kraftigt simtag med snurr, och uppåt med fart flyger man ur vattnet
    simstyr(S, dt, inp) { if (MF.styr(S)) { inne = 0; return true; } if (F.lage === 'stiger') { const p = LM.g.position, y = p.y + LM.R - .15, k = min(1, F.T / 1.1), e = k * k * (3 - 2 * k), h = clamp((F.T - AV) / .9), pa = k >= 1 && h <= 0; if (h > 0 && !F.av) { F.av = 1; c?.ljud.hopp(false); } if (!h) F.av = 0; S.x = mix(mix(F.sx, p.x + .5, e), LANDAR[0], h); S.y = mix(mix(F.sy, y, e), M(LANDAR[0]), h) + h * (1 - h) * 6; Object.assign(S, { vx: h > 0 && h < 1 ? 6 : 0, vy: h > 0 && h < 1 ? 7 - 14 * h : 0, mark: pa || h >= 1, p: pa ? MP : null, simma: false, glid: false, hoppat: false, buf: 0, dir: 1, hojd: 0, trygg: S.x }); MP.vx = 0; MP.cy = y; MP.cx = p.x; MP.x0 = p.x - 3; MP.x1 = p.x + 3; return true; }
      const nere = S.y < -.75 && S.x > 13.6; if (!nere) { if (inne) { inne = 0; S.simma = false; S.snurr = 0; if (S.vy > 3) { S.vy = max(S.vy * 1.12, 6.5); c?.ljud.plask(); c?.P.plask(S.x, 0); } } return false; } if (!inne) { inne = 1; if (S.vy < -3) { c?.ljud.plask(); c?.P.plask(S.x, 0); } S.vy *= .7; S.simma = true; S.hoppat = false; S.kurs = Math.atan2(S.vy, S.vx || S.dir); S.snurr = 0; }
      const [vxStr, vyStr] = V.dras(S), [rx,ry]=RYTM.drag(S), ax=vxStr+rx, ay=vyStr+ry, vk = S.vek || [inp, 0], L = min(1, hypot(vk[0], vk[1])), fri = tak(S.x) > 2; S.snurr = max(0, (S.snurr || 0) - dt); S.vilar = max(0, (S.vilar || 0) - dt);
      if (S.buf > 0 && S.vilar <= 0) { S.buf = 0; S.vilar = SVAR.simvila; S.snurr = .55; const a = L > .2 ? Math.atan2(vk[1], vk[0]) : S.kurs; let bx = cos(a), by = sin(a); if (S.y > -1.9 && fri && by > -.3) { S.vx += bx * 1.5; S.vy = 10.6; S.kurs = Math.atan2(10.6, S.vx); c?.ljud.hopp(false); } else { S.vx = S.vx * .25 + bx * SVAR.simtag; S.vy = S.vy * .25 + by * SVAR.simtag; S.kurs = a; c?.ljud.simtag?.(); } for (let i = 0; i < 9; i++) c?.P.ny({ x: S.x - bx * .5 + (Math.random() - .5) * .7, y: S.y + .75 - by * .5 + (Math.random() - .5) * .7, vx: -bx * 2.5 * Math.random(), vy: -by * 2.5 * Math.random() + .6, dr: .3, s: .08 + Math.random() * .14, a: .7, T: .8, f: '#d8fbff' }); c?.P.ring(S.x - bx * .5, S.y + .75 - by * .5, '#c8f6ff', .4, 4); }
      const fart = SVAR.simfart, k = S.snurr > 0 ? 1.1 : L > .1 ? 3.6 : 1.25; S.vx += ((L > .1 ? vk[0] * fart : 0) + ax - S.vx) * (1 - exp(-k * dt)); S.vy += ((L > .1 ? vk[1] * fart : .12 * sin(tid.uT.value * 2)) + ay - S.vy) * (1 - exp(-k * dt)); if (S.y > -1.25 && fri && S.vy > 0 && S.vy < 6.4) S.vy *= exp(-9 * dt);
      S.x = min(622, max(13.7, S.x + S.vx * dt)); S.y += S.vy * dt; const v1 = hypot(S.vx, S.vy); if (v1 > .9 && L > .1 || v1 > 2.5) { let d = Math.atan2(S.vy, S.vx) - S.kurs; while (d > PI) d -= PI * 2; while (d < -PI) d += PI * 2; S.kurs += d * (1 - exp(-9 * dt)); } if (abs(cos(S.kurs)) > .22) S.dir = cos(S.kurs) > 0 ? 1 : -1; const stilla = v1 < .9 && L < .1; S.lutar = mix(S.lutar || 0, stilla ? 0 : clamp(Math.atan2(sin(S.kurs), max(.02, cos(S.kurs) * S.dir)), -1.5, 1.5), 1 - exp(-11 * dt)); S.vrid = S.snurr > 0 ? (1 - (S.snurr / .55) ** 1.6) * PI * 2 : 0;
      V.krock(S); RYTM.krock(S); const b = M(S.x) + .15, h = tak(S.x) - 1.55; if (S.y < b) { S.y = b; S.vy = max(0, S.vy); } if (S.y > h) { S.y = h; S.vy = min(0, S.vy); } S.sedanLand = 9; S.hojd = 0; Object.assign(S, { mark: false, p: null, glid: false, hoppat: false, kant: 0, rutsch: false, sikte: null, simma: true, voltT: 0 }); return true; },
    steg(dt, t, S, q) { c = q; S_ = S; MF.steg(dt, t, S, q, F.lage === 'himlen' ? F.T : -1); if (MF.klar && !U.skjuts) { U.skjuts = this.skjuts = { tid: 2.2, ut: () => MF.ut(q) }; this.mål.x = S.x; this.mål.y = S.y; } this.mål.g.visible = false; himmel.material.uniforms.uN.value = (MANATT?.46:.10) + .42 * TAND.uTk.value; KY = q.ky; PA = S.mark ? S.p : null; L.koppla(q); V.koppla(q); L.steg(dt, t, S); V.steg(dt, t, S); RYTM.steg(dt,S,q); LYK.steg(dt, t, S); alSteg(dt, t, S); luftSteg(dt,t,S); ytaSteg(dt,S,q); if (F.lage === 'vaktar' || F.lage === 'fri') LYK.mal = [NX - 1 + 3 * sin(t * .5), -8.4]; else LYK.mal = F.lage === 'stiger' ? [S.x + 2.6, S.y + 1.9] : null; if (!styr) { const b = this; styr = (d, i) => b.simstyr(S, d, i); } S.styr = styr; q.ljud.under(KY < -.6 && S.y < -.4 ? 1 : 0);
      for (const n of ['alma', 'luna']) { const f = q.FL[n].pos, m = bub[n], pa = f.y < -.55 && f.x > 13 && F.lage !== 'stiger'; m.visible = q.FL[n].mesh.visible && (pa || m.k > .03); m.k = (m.k || 0) + ((pa ? 1 : 0) - (m.k || 0)) * (1 - exp(-9 * dt)); m.material.opacity = m.k * .06; /* inget sken runt tjejerna */ m.position.set(f.x, f.y + .78, f.z - .5); } if (inne && Math.random() < dt * 5) q.P.ny({ x: S.x - S.dir * .5 + (Math.random() - .5) * .5, y: S.y + 1.5, vy: 1.6, dr: .2, s: .08 + Math.random() * .1, vs: .05, a: .6, T: 1.6, f: '#d8fbff' });
      const mk = S.x > 358 && S.x < 432 ? 1 : S.x >= 432 && S.x < 566 ? .5 : S.x >= 566 && F.lage === 'vaktar' ? .42 : MF.mork(S); mork += (mk - mork) * (1 - exp(-1.4 * dt)); mq.visible = mork > .01; if (mq.visible) { const k = q.kamera, un = MRK.uniforms, satt = (w, x, y, r) => { pv.set(x, y, 0).project(k); w.set(pv.x, pv.y, r); }; un.k.value = mork; un.asp.value = k.aspect; satt(un.a.value, S.x, S.y + .8, .52); satt(un.b.value, LYK.x + .5, LYK.y + .3, LYK.fri ? SVAR.lyktaFri : SVAR.lyktaFast); satt(un.d.value, LM.g.position.x, LM.g.position.y, LM.un.k.value * 2.4); }
      { const k = max(0, min(1, (-S.y - .3) / 1.2)); kantljus.uKantL.value.set(.28 * k, .62 * k, .80 * k); }
      } });
}
const MP = { typ: 'gunga', cx: 0, cy: 0, vx: 0, vy: 0, dip: 0, dv: 0, x0: 0, x1: 0, yAt: () => MP.cy }, SOLF = new T.Color(), FYLLF = new T.Color(), DIM = new T.Color(), S_UPP = new T.Color('#e8f4ff'), S_NER = new T.Color('#8ff0ff'), F_UPP = new T.Color('#d8dce4'), F_NER = new T.Color('#b0d0ff'), D_UPP = new T.Color('#1a3458'), D_NER = new T.Color('#06303e'), S_IS=new T.Color("#e4f4ff"), F_IS=new T.Color("#c8dcf0"), D_IS=new T.Color("#16365c"), S_IS_NER=S_NER.clone().lerp(new T.Color("#a8f4ff"),ISBLAND), F_IS_NER=F_NER.clone().lerp(new T.Color("#8ad8ff"),ISBLAND), D_IS_NER=D_NER.clone().lerp(new T.Color("#0a3a52"),ISBLAND);
