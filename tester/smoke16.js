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
  try { return vm.runInContext(code, ctx, { timeout: 20000 }); } catch (e) { { const s = '[' + label + '] ' + (e && e.message ? e.message : e); if (!seen.has(s)) { seen.add(s); errors.push(s); } } }
}
scripts.forEach((s, i) => run(s, 'script' + i));
const frames = (n, label) => { for (let i = 0; i < n; i++) { run('step()', label + ' step'); run('draw()', label + ' draw'); } };
const press = k => run(`pressed.${k} = true; keys.${k} = true;`, 'press'); const rel = k => run(`keys.${k} = false;`, 'rel');
const stage = label => console.log(label, '->', run('S.mode + " lives=" + S.lives + " DIFF=" + DIFF + " PLUS=" + PLUS + " lvl=" + levelNo', 'stage'));

run('splash = false;', 'init');
frames(3, 'title'); stage('title');
for (let d = 0; d < 3; d++) { press('KeyT'); frames(2, 'diff'); stage('after T'); }
run('PLUS_OPEN = true;', 'unlock'); frames(2, 'title2'); press('KeyH'); frames(2, 'plus on'); stage('plus');
run('PLUS = false;', 'plusoff');
// kör varje svårighet genom alla banor och bossen
for (const diff of [1]) {
  for (const plus of [false]) {
    run(`DIFF = ${diff}; PLUS = ${plus};`, 'cfg');
    for (let lv = 0; lv < 16; lv++) {
      run(`levelNo = ${lv}; newGame();`, 'newGame'); frames(2, 'title l' + lv);
      press('Space'); frames(2, 'start'); rel('Space');
      for (let k = 0; k < 400 && run('S.mode', 'm') === 'intro'; k++) frames(1, 'intro');   // låt introbilden gå
      // spela: gå framåt, hoppa, in i bossarenan
      run('S.mode = "play";', 'play');
      for (let f = 0; f < 700; f++) {
        run(`keys.ArrowRight = true; if (S.t % 40 === 0) { pressed.Space = true; keys.Space = true; } else keys.Space = false;`, 'ctrl');
        run('step()', 'play step'); run('draw()', 'play draw');
        if (run('S.mode', 'm') === 'over' || run('S.mode', 'm') === 'oops') run('if (S.mode === "oops") { spawn(); S.mode = "play"; } else S.lives = [3, 3], S.mode = "play";', 'revive');
      }
      // flytta in i bossarenan och låt bossen slåss
      run('if (S.boss) { S.p.x = S.boss.arena[0] + 40; S.p.y = 150; S.p.vy = 0; S.p.inv = 9999; }', 'tp');
      for (let f = 0; f < 900; f++) {
        run(`keys.ArrowRight = false; keys.ArrowLeft = (S.t % 300) < 100; if (S.t % 55 === 0) { pressed.Space = true; keys.Space = true; } else keys.Space = false; if (S.p) S.p.inv = 9999;`, 'ctrl2');
        run('step()', 'boss step'); run('draw()', 'boss draw');
        if (f % 150 === 149) run('if (S.boss && S.boss.hp > 0 && S.boss.state !== "wait" && S.boss.state !== "stun") damageBoss(S.boss, 150, "x");', 'hit');
      }
      run('if (S.boss) { S.boss.hp = 0; S.boss.state = "dead"; S.boss.gone = true; } S.p.x = LEVEL.goal; S.p.ground = true; S.mode = "play";', 'finish');
      frames(3, 'win?');
      if (run('S.mode', 'm') !== 'win') run('S.mode = "win"; S.t = 0; finishRun();', 'forcewin');
      frames(3, 'win panel');
      run('S.mode = "over"; S.t = 0;', 'over'); frames(2, 'over panel');
    }
  }
}
stage('end');
console.log('fel:', errors.length);
errors.forEach(e => console.log(' -', e));
