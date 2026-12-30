import assert from 'node:assert/strict';
import { Rorelsebild } from '../src/rorelsebild.js';
import { luft, spring, stil, ix } from '../src/poser.js';
const KAN = { alma: { max: 7.7 }, luna: { max: 7.0 } }; // samma referensfarter som den godkända fysiken

const step = (m, f, hz = 60) => m.steg(1 / hz, f);
const state = (vx, dir = 1, mark = true, vy = 0, max = 7.7) => ({ vx, vy, max, dir, mark });
for (const [vem, K] of Object.entries(KAN)) {
  const A = vem === 'alma';
  const m = new Rorelsebild(), hx = K.max;
  for (let i = 0; i <= 12; i++) step(m, state(hx * i / 12, 1, true, 0, hx));
  assert.ok(m.avstamp > .05, 'avstamp reacts to acceleration');
  for (let i = 0; i < 60; i++) step(m, state(hx, 1, true, 0, hx));
  assert.ok(m.driv > .99 && m.lut > .04, 'full-speed drive remains visible');
  const ph = .25, vanilla = stil(A, spring(A, ph, 1), ph, 1, 0), driven = stil(A, spring(A, ph, 1), ph, 1, 0, m.driv);
  assert.ok(driven[ix.hp] > vanilla[ix.hp] && driven[ix.cp] < vanilla[ix.cp], 'torso sells momentum');
  for (const q of ['L', 'R']) {
    assert.equal(driven[ix['f' + q + 'z']], vanilla[ix['f' + q + 'z']], 'stance length unchanged');
    assert.equal(driven[ix['f' + q + 'y']], vanilla[ix['f' + q + 'y']], 'foot contact unchanged');
    assert.ok(Math.abs(driven[ix['a' + q + 'z']]) >= Math.abs(vanilla[ix['a' + q + 'z']]), 'arm swings grow in their existing direction');
  }
  const stand = luft(A, 0, 0, .4), fast = luft(A, 0, 1, .4, step(m, state(hx, 1, false, 0, hx)));
  const oldFast = luft(A, 0, 1, .4);
  assert.ok(fast[ix.hp] > oldFast[ix.hp] && fast[ix.aLy] > stand[ix.aLy], 'fast jump opens pose at apex');
  const fall = luft(A, -12, 1, .7, m), oldFall = luft(A, -12, 1, .7);
  assert.ok(fast[ix.hp] - oldFast[ix.hp] > fall[ix.hp] - oldFall[ix.hp], 'forward stretch falls away ahead of landing');
  for (let i = 0; i < 30; i++) step(m, state(0, 1, false, 0, hx));
  assert.ok(m.luft < .01, 'no phantom momentum at rest in air');
  for (let i = 0; i < 30; i++) step(m, state(hx, 1, true, 0, hx));
  step(m, state(-hx, -1, true, 0, hx));
  assert.ok(Math.abs(m.acc) < .1 && m.vand === 1 && m.broms > .2, 'direction change does not invent acceleration');
  for (let i = 0; i < 10; i++) step(m, { ...state(hx * (1 - i / 10), 1, true, 0, hx), broms: true });
  assert.ok(m.broms > .8 && m.lut < 0, 'braking reads clearly');
  assert.equal(m.steg(1 / 60, state(hx), false), null);
  assert.equal(m.luft, 0, 'special poses reset momentum layer');
  assert.ok([stand, fast, fall, driven].every(p => p.every(Number.isFinite)));
  console.log('PASS', vem, 'running drive, planted feet, air arc, reversal, brake, special states');
}
const stable = hz => { const m = new Rorelsebild(); for (let i = 0; i < hz / 2; i++) step(m, state(7.7), hz); return m; };
for (const hz of [30, 120]) for (const name of ['driv', 'luft', 'lut']) assert.ok(Math.abs(stable(hz)[name] - stable(60)[name]) < .003, name + ' differs by frame rate');
console.log('PASS frame-rate independent easing');
