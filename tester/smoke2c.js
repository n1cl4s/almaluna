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
frames(3, 'title');
const val = e => run(e, 'eval: ' + e);
for (let lv = 0; lv < 16; lv++) { if (run('!!LEVELS[' + lv + '].mid', 'm')) continue;
  run(`levelNo = ${lv}; newGame();`, 'newGame'); press('Space'); frames(2, 'start'); rel('Space');
  for (let k = 0; k < 400 && val('S.mode') === 'intro'; k++) frames(1, 'intro');
  val('S.mode = "play"');
  const info = val('JSON.stringify({door: LEVEL.door, rx: LEVEL.rx, chips: LEVEL.chips.length, exit: LEVEL.exit, cps: LEVEL.cps, mainW: LEVEL.mainW, goal: LEVEL.goal})');
  // gå till dörren
  val('S.doorCool = 0; S.p.x = LEVEL.door.x + 4; S.p.y = LEVEL.door.y - 22; S.p.vy = 0; S.p.ground = true; S.p.inv = 9999; S.cam = S.p.x - 150;');
  frames(3, 'door');
  const entered = val('S.bonus');
  frames(5, 'room');
  // samla alla chips
  const n = val('LEVEL.chips.length');
  for (let i = 0; i < n; i++) {
    val(`(function(){ const c = LEVEL.chips[${i}]; S.p.x = c[0] - 2; S.p.y = c[1] - 8; S.p.vy = 0; S.p.inv = 9999; })()`);
    run('step()', 'chip step'); run('draw()', 'chip draw');
    if (i % 10 === 0) frames(1, 'room draw');
  }
  frames(30, 'piece');
  const got = val('chipCount()'), has = val(`PIECES.has(${lv})`);
  val('S.doorCool = 0; S.p.x = LEVEL.exit.x; S.p.y = FLOOR - 22; S.p.ground = true;');
  frames(3, 'exit');
  const out = val('S.bonus'), px = val('Math.round(S.p.x)'), mode = val('S.mode');
  console.log(lv, info, 'entered', entered, 'chips', got + '/' + n, 'piece', has, 'left', !out, 'p.x', px, 'mode', mode);
  // återuppstå: dö i bonusrummet ska ge normal respawn
  val('S.p.x = LEVEL.door.x + 4; S.p.y = LEVEL.door.y - 22; S.p.ground = true; S.doorCool = 0;'); frames(3, 'again');
  val('loseLife(); '); frames(70, 'respawn'); console.log('   efter dödsfall: bonus', val('S.bonus'), 'mode', val('S.mode'), 'p.x', val('Math.round(S.p.x)'));
}
// poäng, titel och pussel
val('PIECES = new Set([0,2,5]); puzzleOpen = true;'); val('newGame()'); frames(3, 'puzzle'); val('puzzleOpen = false');
console.log('pieces', val('JSON.stringify(localStorage.getItem("alma-luna-pieces"))'));
console.log('fel:', errors.length); errors.forEach(e => console.log(' -', e));
