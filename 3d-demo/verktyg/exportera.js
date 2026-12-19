// Lyfter Alma, Luna och Lo ur det gamla spelet: samma former, samma ansikten, och rörelserna som matriser per kroppsdel.
// node verktyg/exportera.js <kalla/skolgarden.html> <src/figurer.json>      (kör spelet osynligt i Edge)
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const [,, SRC, OUT] = process.argv; let s = fs.readFileSync(SRC, 'utf8');
const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('hittar inte: ' + a); s = s.split(a).join(b); };
rep("return { t, id: ++texCount };", "return { t, c, id: ++texCount };");
rep("const worlds = [];\n", `const worlds = [];
window.EXPORTERA = () => {
  const geoms = [], gix = new Map(), texs = [], tix = new Map(), r4 = a => a.map(v => +v.toFixed(3));
  const G = g => { if (!gix.has(g)) { gix.set(g, geoms.length); geoms.push({ p: r4(g.p), n: r4(g.n), u: r4(g.u), i: g.i, c: g.c ? r4(g.c) : 0 }); } return gix.get(g); };
  const X = t => { if (!tix.has(t.id)) { tix.set(t.id, texs.length); texs.push(t.c.toDataURL('image/png')); } return tix.get(t.id); };
  const grab = fn => { const ks = sink, kr = ROOT, o = []; ROOT = I; sink = (g, M, c, q) => o.push({ g, M: [...M], c, q }); try { fn(); } finally { sink = ks; ROOT = kr; } return o; };
  const lerp = (a, b, t) => a + (b - a) * t, V3 = (a, b, t) => a.map((v, k) => lerp(v, b[k], t));
  RIG.vila = (i, st) => { const a = st.t, w = Math.sin(a), hips = [w * .5, 20.5 - .12 * Math.cos(a * 2), 0]; return { hips, lean: .01 + .012 * Math.cos(a * 2), roll: -w * .02, tilt: w * .03, legs: [-1, 1].map(q => legTo(q, hips, [q * 2.7, 2.6, q > 0 ? .8 : -.3], [q * .25, 0, 1])), arms: [-1, 1].map(q => armTo(q, [q * 6.6, -1.1 + .2 * Math.cos(a * 2), 1.3 + w * .4], [q * .8, -.3, -.6])) }; };
  RIG.fall = (i, st) => { const w = Math.sin(st.t), hips = [0, 20.6, 0]; return { hips, lean: .12, tilt: 0, legs: [-1, 1].map(q => legTo(q, hips, [q * 3, 5.4 + (q > 0 ? 2.4 : 0), q > 0 ? 3 : -3.4], [q * .3, 0, 1])), arms: [-1, 1].map(q => armTo(q, [q * 10.4, 13.6 + w * 1.6 * q, 1 + w], [q * .2, -1, -.4])) }; };
  RIG.landa = () => { const hips = [0, 15.4, -1.6]; return { hips, lean: .36, tilt: 0, legs: [-1, 1].map(q => legTo(q, hips, [q * 3.6, 2.6, q > 0 ? 1.6 : -1], [q * .35, 0, 1])), arms: [-1, 1].map(q => armTo(q, [q * 9, 3, -1.5], [q * .6, .4, -.9])) }; };
  RIG.klatt = (i, st) => { const w = Math.sin(st.t), hips = [w * .5, 20.4, -1.2]; return { hips, lean: .05, roll: -w * .05, tilt: -.0, legs: [-1, 1].map(q => legTo(q, hips, [q * 3.5, 8.2 - w * q * 4.2, 4.4], [q * .8, .3, 1])), arms: [-1, 1].map(q => armTo(q, [q * 5, 16 + w * q * 4.4, 6.8], [q * 1, -.7, -.1])) }; };
  RIG.spark = (i, st) => { const u = st.t, hips = [0, 20.5 - Math.sin(u * 3.14) * .6, 0], f = u < .35 ? V3([2.4, 2.6, -1], [2.6, 8.6, -8.4], u / .35) : V3([2.6, 8.6, -8.4], [1.4, 12.4, 12.6], Math.min(1, (u - .35) / .4)); return { hips, lean: u < .35 ? .12 : -.12, tilt: 0, legs: [legTo(-1, hips, [-2.4, 2.6, 0], [-.2, 0, 1]), legTo(1, hips, f, [.2, .2, 1])], arms: [armTo(-1, V3([-8, 4, -5], [-8, 7, 7], u), [-1, -.4, -.4]), armTo(1, V3([8, 5, 6], [9, 4, -7], u), [1, -.4, -.4])] }; };
  RIG.jubel = (i, st) => { const w = Math.sin(st.t), hips = [w * .8, 19.8 + Math.abs(w) * .8, 0]; return { hips, lean: -.05, roll: w * .06, tilt: w * .12, legs: [-1, 1].map(q => legTo(q, hips, [q * 3, 2.6, 0], [q * .4, 0, 1])), arms: [-1, 1].map(q => armTo(q, [q * 7.4, 19 + w * q * 1.2, 1.5], [q * 1, -.2, -.2])) }; };
  RIG.sving = (i, st) => { const w = st.t, hips = [0, 20.6, 0]; return { hips, lean: -.04 + w * .04, tilt: 0, legs: [-1, 1].map(q => legTo(q, hips, [q * 2.4, 4 + (q > 0 ? 2.4 : 0), -1.5 + w * 6 + q * 1.8], [q * .2, 0, 1])), arms: [-1, 1].map(q => armTo(q, [q * .5, q > 0 ? 20.2 : 18.2, 1.6], [q * 1, -.4, .1])) }; };
  const TAU2 = Math.PI * 2, seq = (n, f) => Array.from({ length: n }, (_, k) => f(k / n)), lin = (n, f) => Array.from({ length: n }, (_, k) => f(k / (n - 1)));
  const CLIPS = { vila: ['vila', seq(10, u => u * TAU2)], spring: ['run', seq(14, u => u * TAU2 / .3)], hopp: ['jump', [0]], fall: ['fall', seq(6, u => u * TAU2)], landa: ['landa', [0]], klatt: ['klatt', seq(10, u => u * TAU2)], sving: ['sving', [-1, 0, 1]], glid: ['glide', [0]], spark: ['spark', lin(8, u => u)], jubel: ['jubel', seq(10, u => u * TAU2)] };
  const UMB = geo('umbrella', () => { throw 0; }) || 0;
  const pack = (parts, clips) => ({ parts: parts.map(p => ({ g: G(p.g), c: p.c, t: p.q.tex ? X(p.q.tex) : -1, glow: p.q.glow || 0, spec: p.q.spec || 0, two: p.q.two ? 1 : 0, skin: p.q.skin ? 1 : 0, hair: p.q.hair ? 1 : 0, rim: p.q.rim || 0 })), clips });
  const out = { figurer: {} };
  for (const i of [0, 1]) {
    let base = null, umb = null; const clips = {};
    for (const n in CLIPS) { const [pose, ts] = CLIPS[n]; clips[n] = ts.map(t => {
      let L = grab(() => girlModel(i, { pose, t, still: true, happy: true, yaw: 0 }));
      if (pose === 'glide') { const k = L.findIndex(q => q.g === geos.umbrella), hand = L[k - 3]; umb = L.splice(k - 3, 5); }
      if (!base) base = L; if (L.length !== base.length || L.some((q, k) => q.g !== base[k].g)) { const k = L.findIndex((q, k) => !base[k] || q.g !== base[k].g); throw new Error(n + ' passar inte: ' + L.length + '/' + base.length + ' del ' + k); }
      return L.map(q => r4(q.M)); }); }
    out.figurer[i ? 'luna' : 'alma'] = { ...pack(base, clips), size: GIRLS[i].size };
    out.figurer[i ? 'lunaparaply' : 'almaparaply'] = pack(umb, { vila: [umb.map(q => r4(q.M))] });
  }
  const katt = (o, t) => grab(() => { S.t = t; S.cat = null; contactOff = 1; catModel({ x: 0, f: FLOOR, z: 0, dir: 1, mun: 0, ph: 0, ...o }); contactOff = 0; });
  const sitt = seq(10, u => katt({ idle: 99 }, 400 + u * TAU2 * 7)), spring = seq(10, u => katt({ idle: 0, ph: u * TAU2 }, 400 + u * TAU2 / .17)), hopp = [katt({ idle: 0, air: 1 }, 400)];
  out.figurer.lositter = pack(sitt[0], { vila: sitt.map(L => L.map(q => r4(q.M))) }); out.figurer.lospringer = pack(spring[0], { spring: spring.map(L => L.map(q => r4(q.M))), hopp: hopp.map(L => L.map(q => r4(q.M))) });
  const b = grab(() => football([0, 0, 0], 0)); out.figurer.boll = pack(b, { vila: [b.map(q => r4(q.M))] });
  return JSON.stringify({ ...out, geoms, texs });
};
let contactOff = 0;
`);
s = s.replace("const UMB = geo('umbrella', () => { throw 0; }) || 0;", '');
s = s.replace(/(const contact = \([^)]*\) => )(\{)?|function contact\(([^)]*)\) \{/, (m, a, b, c) => c !== undefined ? m + ' if (contactOff) return;' : m);
const srv = http.createServer((q, r) => { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end(s); }).listen(8779, '127.0.0.1');
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'ex-')), br = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--remote-debugging-port=9339', '--user-data-dir=' + prof, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const zz = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let t; for (let i = 0; i < 40 && !t; i++) { await zz(400); try { t = (await (await fetch('http://127.0.0.1:9339/json')).json()).find(x => x.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const w = {};
  ws.onmessage = m => { const d = JSON.parse(m.data); if (w[d.id]) w[d.id](d.result || d.error); };
  const C = (method, params = {}) => new Promise(r => { w[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  await C('Page.enable'); await C('Runtime.enable'); await C('Page.navigate', { url: 'http://127.0.0.1:8779/' }); await zz(5000);
  const r = await C('Runtime.evaluate', { expression: 'EXPORTERA()', returnByValue: true });
  if (r.exceptionDetails) console.log('FEL', r.exceptionDetails.exception && r.exceptionDetails.exception.description); else { fs.writeFileSync(OUT, r.result.value); const j = JSON.parse(r.result.value); console.log('ok', Math.round(r.result.value.length / 1024) + ' kB', Object.entries(j.figurer).map(([k, f]) => k + ':' + f.parts.length).join(' '), 'former', j.geoms.length, 'bilder', j.texs.length); }
  await C('Browser.close'); srv.close(); process.exit();
})();
