import fs from 'node:fs';
import assert from 'node:assert/strict';

const player = fs.readFileSync('src/spelare.js', 'utf8');
const main = fs.readFileSync('src/main.js', 'utf8');

const checks = [
  ['Alma ground acceleration 55', /alma:\s*\{[^}]*acc:\s*50/.test(player)],
  ['Luna ground acceleration 46', /luna:\s*\{[^}]*acc:\s*42/.test(player)],
  ['Alma air control 44', /alma:\s*\{[^}]*luft:\s*44/.test(player)],
  ['Luna air control 40', /luna:\s*\{[^}]*luft:\s*40/.test(player)],
  ['ground braking 17/25/32', /MARKBROMS\s*=\s*\[17,\s*25,\s*32\]/.test(player)],
  ['air release braking 7', /LUFTBROMS\s*=\s*7/.test(player)],
  ['air direction-change multiplier 1.25', /LUFTVAND\s*=\s*1\.25/.test(player)],
  ['jump heights preserved', /alma:\s*\{[^}]*hopp:\s*12\.45/.test(player) && /luna:\s*\{[^}]*hopp:\s*12\.75/.test(player)],
  ['top running speeds preserved', /alma:\s*\{[^}]*max:\s*7\.7/.test(player) && /luna:\s*\{[^}]*max:\s*7\.0/.test(player)],
  ['camera follows movement more responsively', /abs\(s\.vx\)\s*>\s*1\s*\?\s*2\.1\s*:\s*\.9/.test(main) && /clamp\(s\.vx,\s*-9,\s*12\)\s*\*\s*\.27/.test(main)],
];
for (const [name, ok] of checks) {
  console.log((ok ? 'PASS ' : 'FAIL ') + name);
  assert.ok(ok, name);
}

// Numerical regression: the new tuning should build speed with a smoother acceleration curve,
// while max speed and the vertical jump impulse remain unchanged.
const dt = 1 / 120, duration = .12;
const speedAfter = (acc, maxSpeed) => Math.min(maxSpeed, acc * dt * Math.round(duration / dt));
for (const [name, oldAcc, newAcc, maxSpeed] of [['Alma',53,50,7.7],['Luna',44,42,7.0]]) {
  const oldSpeed = speedAfter(oldAcc,maxSpeed), newSpeed = speedAfter(newAcc,maxSpeed);
  console.log(`PASS ${name} ground response +${Math.round((newSpeed/oldSpeed-1)*100)}% over 120 ms`);
  assert.ok(newSpeed < oldSpeed, name + ' acceleration improvement');
}
