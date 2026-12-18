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


run('splash = false; update0 = update;', 'init'); run('var T_ = {}', 'x');
const res = run(`(() => {
  const out = []; let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let lv = 0; lv < LEVELS.length; lv++) { levelNo = lv; newGame(); const L = LEVEL;
    const pits = L.ground.filter(q => q[0] < L.mainW).slice(1).map(([n], k) => [L.ground[k][1], n]);
    for (const [a, b] of pits) for (const girl of [0, 1]) {
      let ok = 0, N = 30; const vin = (L.vines || []).filter(v => v.x > a && v.x < b), lif = (L.lifts || []).filter(l => l.x > a - 60 && l.x < b), led = (L.ledges || []).filter(l => l.x > a - 10 && l.x < b && !lif.length && b - a > 120), bar = (L.barrels || []).filter(q => q.x > a - 40 && q.x < b);
      for (let n = 0; n < N; n++) {
        newGame(); S.mode = 'play'; S.active = girl; S.partner = false; S.lives = [3, 3]; S.balls = []; S.birds = []; S.snakes = []; S.plants = []; S.boost = 0;
        const start = bar.length ? a - 60 : a - 14, p = S.p; p.x = start; p.y = FLOOR - 22; const delay = Math.floor(R() * 250), early = R() * 8, rel = .15 + R() * .5, hold = R() < .8; let done = false, rt = 0;
        S.clock = Math.floor(R() * 800);
        for (let t = 0; t < 700 && !done; t++) {
          for (const k in keys) keys[k] = false; for (const k in pressed) pressed[k] = false; p.inv = 0;
          const jump = () => { pressed.Space = true; };
          if (t < delay) {} else if (bar.length) { keys.ArrowRight = true; }
          else if (S.vine) { const q = vineAt(S.vine); keys.ArrowRight = true; if (q.w > 0 && q.a > rel) { jump(); rt = 30; } }
          else if (S.lift) { const k = lif.indexOf(lif.find(l => l.x === S.lift.x)), nx = S.lifts.filter(l => l.x > S.lift.x && l.x < b).sort((u, v) => u.x - v.x)[0]; 
            const edge = S.lift.cx + S.lift.w - 13; if (nx ? (nx.cy > S.lift.cy - 30 && nx.cx - edge < 62) : (b - edge < 62 && S.lift.cy > 100)) { if (p.x < edge - 2) keys.ArrowRight = true; else { keys.ArrowRight = true; jump(); rt = 30; } } else if (p.x < edge - 14) keys.ArrowRight = true; }
          else if (led.length) { keys.ArrowRight = true; if (p.ground) { const on = p.y + 22 > FLOOR - 2 ? a : (led.find(l => p.x + 12 > l.x && p.x < l.x + l.w && Math.abs(p.y + 22 - l.y) < 3) || { x: 0, w: 1e9 }); const e = typeof on === 'number' ? on : on.x + on.w; if (p.x + 12 > e - early) { jump(); rt = 30; } } }
          else { keys.ArrowRight = true; if (p.ground && p.x + 12 > a - early && p.x < a + 4) { const near = lif.length ? S.lifts.filter(l => l.x > a - 60 && l.x < b).sort((u, v) => u.x - v.x)[0] : null; if (near && !(near.cx < a + 60 && near.cy > 118)) keys.ArrowRight = false; else { jump(); rt = 30; } } }
          if (rt-- > 0 && hold) keys.Space = true;
          update(); if (S.mode !== 'play') break; if (p.ground && p.x + 2 > b && p.y + 22 > FLOOR - 1) done = true;
        }
        if (done) ok++;
      }
      const kind = bar.length ? (bar.length > 1 ? 'tunnor x' + bar.length : 'tunna') : vin.length ? 'lian x' + vin.length : lif.length ? (lif.length > 1 ? 'hissar' : 'flytplattform') : 'hål';
      out.push(LEVELS[lv].id + ' ' + kind + ' ' + Math.round(b - a) + 'px ' + ['Alma', 'Luna'][girl] + ' ' + Math.round(ok / N * 100) + '%');
    } }
  return JSON.stringify(out); })()`, 'bot');
console.log("sämst:", JSON.parse(res || "[]").map(x => [+x.match(/(\d+)%/)[1], x]).sort((a, b) => a[0] - b[0]).slice(0, 6).map(x => x[1]).join(" | ")); const o = JSON.parse(res || '[]'); console.log(o.filter(x=>/ ([0-9]|1[0-9])%/.test(x)).join(' ; ')); console.log('hål:', o.length, 'omöjliga:', o.filter(x => / 0%/.test(x)).length); console.log('fel:', errors.length); errors.forEach(e => console.log(e));