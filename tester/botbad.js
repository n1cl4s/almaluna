// Kör hela spelet i en låtsas-webbläsare (ingen riktig bild) och trycker runt, för att hitta kodfel i nya delar.
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync(process.argv[2], 'utf8');
const scripts = []; const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g; let m;
while ((m = re.exec(html))) scripts.push(m[1]);

const mk = () => new Proxy(function () {}, {
  get: (t, k) => {
    if (k === Symbol.toPrimitive) return () => 0;
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'width' || k === 'height') return 384;
    if (k === 'length') return 0;
    if (k === 'then') return undefined;
    return mk();
  },
  set: () => true, apply: () => mk(), construct: () => mk(),
});
const errors = []; const seen = new Set();
const canvas = () => ({
  width: 384, height: 216, style: {}, classList: { add() {}, remove() {}, contains: () => false },
  getContext: kind => (kind === '2d' ? mk() : null),
  addEventListener() {}, appendChild() {}, setAttribute() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 450 }),
  toDataURL: () => 'data:,', getAttribute: () => null, removeAttribute() {}, querySelectorAll: () => [], querySelector: () => null, focus() {}, blur() {},
});
const body = Object.assign(canvas(), { classList: { add() {}, remove() {}, contains: () => false } });
const storage = {};
const ctx = {
  console: { log() {}, info() {}, warn() {}, error: (...a) => { const s = a.map(x => (x && x.stack) || String(x)).join(' ').slice(0, 300); if (!seen.has(s)) { seen.add(s); errors.push(s); } } },
  Math, JSON, Date, Object, Array, Set, Map, WeakMap, Promise, Symbol, Uint8Array, Uint16Array, Uint32Array, Float32Array, Float64Array, Int32Array, Int16Array, Int8Array, Uint8ClampedArray, ArrayBuffer, DataView,
  parseInt, parseFloat, isNaN, isFinite, String, Number, Boolean, Error, RegExp, encodeURIComponent, decodeURIComponent,
  setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {},
  performance: { now: () => 0 }, innerWidth: 800, innerHeight: 450, devicePixelRatio: 1,
  localStorage: { getItem: k => (k in storage ? storage[k] : null), setItem: (k, v) => { storage[k] = String(v); }, removeItem: k => delete storage[k] },
  matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), navigator: { maxTouchPoints: 0, userAgent: 'node', mediaDevices: undefined },
  addEventListener() {}, removeEventListener() {}, visualViewport: undefined, screen: { orientation: {} },
  document: {
    createElement: () => canvas(), getElementById: () => canvas(), body, documentElement: { style: { setProperty() {} } },
    addEventListener() {}, querySelector: () => canvas(), querySelectorAll: () => [], hidden: false, fullscreenElement: null,
  },
  Image: class { set src(v) { this._s = v; this.complete = true; this.naturalWidth = 800; this.naturalHeight = 450; } get src() { return this._s; } addEventListener() {} },
  AudioContext: undefined, webkitAudioContext: undefined, speechSynthesis: undefined, SpeechSynthesisUtterance: undefined,
  FileReader: class {}, Path2D: class { addPath() {} }, OffscreenCanvas: undefined, MediaRecorder: undefined, Blob: class {}, URL: { createObjectURL: () => '' }, fetch: () => Promise.reject('no'),
};
ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
vm.createContext(ctx);
function run(code, label) {
  try { return vm.runInContext(code, ctx, { timeout: 400000 }); } catch (e) { { const s = '[' + label + '] ' + (e && e.message ? e.message : e); if (!seen.has(s)) { seen.add(s); errors.push(s); } } }
}
scripts.forEach((s, i) => run(s, 'script' + i));
const frames = (n, label) => { for (let i = 0; i < n; i++) { run('step()', label + ' step'); run('draw()', label + ' draw'); } };
const press = k => run(`pressed.${k} = true; keys.${k} = true;`, 'press'); const rel = k => run(`keys.${k} = false;`, 'rel');
const stage = label => console.log(label, '->', run('S.mode + " lives=" + S.lives + " DIFF=" + DIFF + " PLUS=" + PLUS + " lvl=" + levelNo', 'stage'));


run('splash = false;', 'i'); const out = run(`(() => { const o = []; levelNo = LEVELS.findIndex(L => L.theme === 'bellagio'); const K = LEVELS[levelNo].lake;
 const clear = () => { for (const k in keys) keys[k] = false; for (const k in pressed) pressed[k] = false; };
 for (const girl of [0, 1]) for (const dir of [1, -1]) for (const idle of [0, 600]) { let ok = 0, dead = 0, tmax = 0; for (let n = 0; n < 12; n++) { newGame(); S.mode = 'play'; S.active = girl; S.partner = false; S.lives = [3, 3]; S.balls = []; S.birds = []; S.snakes = []; S.plants = []; const p = S.p; p.x = K.a + 60 + n * 30; p.y = FLOOR + 30; let t = 0; 
   for (; t < idle; t++) { clear(); keys.ArrowDown = n % 2 === 0; update(); } const low = p.y; let done = false; for (t = 0; t < 1500 && !done; t++) { clear(); keys[dir > 0 ? 'ArrowRight' : 'ArrowLeft'] = true; keys.Space = true; if (t % 20 === 0) pressed.Space = true; update(); if (S.mode !== 'play') { dead++; break; } if (p.ground && p.y + 22 <= FLOOR + .5 && (dir > 0 ? p.x > K.b : p.x < K.a - 8)) done = true; } if (done) ok++; tmax = Math.max(tmax, t); }
   o.push(['Alma', 'Luna'][girl] + ' ut ' + (dir > 0 ? 'höger' : 'vänster') + (idle ? ' efter 10 s i vattnet' : '') + ': ' + ok + '/12, döda ' + dead + ', längst ' + Math.round(tmax / 60) + ' s'); }
 newGame(); S.mode = 'play'; S.lives = [1, 1]; S.balls = []; S.snakes = []; S.birds = []; S.plants = []; const z = LEVEL.pizzas[0]; for (let t = 0; t < 120; t++) { clear(); S.p.x = z.x - 6; S.p.vx = 0; update(); } o.push('pizza: ' + [...S.taken].filter(k => k.startsWith('z0')).length + '/8 bitar, hjärtan ' + S.lives + ', poäng ' + S.apples);
 newGame(); S.mode = 'play'; S.p.x = K.a + 100; S.p.y = FLOOR + 60; for (let t = 0; t < 20; t++) { clear(); update(); } const m1 = musicWanted(); for (let t = 0; t < 400; t++) { clear(); S.p.x = K.b + 60; S.p.y = FLOOR - 22; update(); } o.push('musik i vattnet: ' + m1 + ', på land: ' + musicWanted()); return o.join('\\n'); })()`, 'bad'); console.log(out); console.log('fel:', errors.length); errors.forEach(e => console.log(e));