// Testa Gamepad API och anslutningslogiken utan en fysisk kontroll eller WebGL.
import assert from 'node:assert/strict';
const klasser = new Set(), handelser = new Map(), pads = [], hopp = [];
let pausad = false;
globalThis.window = globalThis;
globalThis.document = {
  body: { classList: { contains: k => klasser.has(k), toggle(k, v) { v ? klasser.add(k) : klasser.delete(k); } } },
  hidden: false, addEventListener() {},
  querySelector(sel) { return sel === '#paus.pa' && pausad ? meny : null; },
  querySelectorAll: () => [],
};
const meny = { querySelectorAll: () => [knapp], contains: () => false, id: 'paus' };
const knapp = { disabled: false, classList: { add() {} }, getClientRects: () => [1], getBoundingClientRect: () => ({ top: 0, left: 0, width: 10, height: 10 }), click() {} };
globalThis.getComputedStyle = () => ({ visibility: 'visible' });
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => pads }, configurable: true });
globalThis.requestAnimationFrame = () => {};
globalThis.addEventListener = (k, fn) => handelser.set(k, fn);
globalThis.KeyboardEvent = class { constructor(type, data) { this.type = type; this.key = data.key; } };
globalThis.dispatchEvent = e => { if (e.type === 'keydown' && e.key === 'Escape') pausad = !pausad; };
const { KONTROLL: K, las } = await import('../src/kontroll.js');
const ny = (index, id) => ({ index, id, connected: true, mapping: 'standard', axes: [0,0,0,0], buttons: Array.from({length:17}, () => ({pressed:false,value:0})) });
const A = ny(0,'Nintendo Switch Pro Controller'), L = ny(1,'Joy-Con (R)');
const tryck = (g, n) => { g.buttons[n].pressed = true; K.steg(); g.buttons[n].pressed = false; K.steg(); };
const DUO = { pa: false, I: {alma:{v:0,h:0},luna:{v:0,h:0}}, stilla() { for (const i of Object.values(this.I)) i.v = i.h = 0; }, tryck(v) { hopp.push(v); }, slapp() {} };
K.spel = { ned: {}, S: {slapp(){}}, DUO, duoPa(v) { DUO.pa = v; }, byt(){}, hopp(){}, dorr:()=>false, spelar:()=>!pausad, pausa(){pausad=true;} };
pads[0] = A; pads[1] = L; K.steg(); assert(!klasser.has('tv')); tryck(A,0); assert(klasser.has('tv') && !DUO.pa); tryck(L,0); assert(DUO.pa);
A.axes[0]=1; L.axes[0]=-1; K.steg(); assert.equal(DUO.I.alma.h,1); assert.equal(DUO.I.luna.v,1); A.axes[0]=L.axes[0]=0; K.steg(); assert.equal(DUO.I.alma.h,0); assert.equal(DUO.I.luna.v,0);
tryck(A,0); tryck(L,0); assert.deepEqual(hopp,['alma','luna']);
tryck(L,16); assert(pausad); tryck(A,16); K.steg(); assert(!pausad); tryck(A,9); assert(pausad); tryck(L,16); K.steg(); assert(!pausad);
pads[0]=null; K.steg(); assert(pausad && !DUO.pa); tryck(L,16); K.steg(); assert(!pausad);
pads[0]=A; tryck(A,0); assert(DUO.pa); A.axes[0]=1; L.axes[0]=-1; K.steg(); assert.equal(DUO.I.alma.h,1); assert.equal(DUO.I.luna.v,1);
handelser.get('blur')(); assert(pausad); assert.equal(DUO.I.alma.h,0); assert.equal(DUO.I.luna.v,0);
A.axes[0]=L.axes[0]=0; K.steg(); tryck(A,16); K.steg(); assert(!pausad); pads[0]=pads[1]=null; K.steg(); assert(!klasser.has('tv') && pausad && !DUO.pa);
assert.equal(las({...A, buttons: A.buttons.slice(0, 16)}).paus,false);
console.log('OK: två Switch-kontroller, oberoende riktning/hopp, HOME/+, urkoppling/återanslutning och fokuspaus.');
