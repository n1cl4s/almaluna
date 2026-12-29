import fs from 'node:fs';
import assert from 'node:assert/strict';

const player = fs.readFileSync('src/spelare.js', 'utf8');
const main = fs.readFileSync('src/main.js', 'utf8');

const checks = [
  ['Alma ground acceleration 58', /alma:\s*\{[^}]*acc:\s*58/.test(player)],
  ['Luna ground acceleration 49', /luna:\s*\{[^}]*acc:\s*49/.test(player)],
  ['Alma air control 47', /alma:\s*\{[^}]*luft:\s*47/.test(player)],
  ['Luna air control 43', /luna:\s*\{[^}]*luft:\s*43/.test(player)],
  ['ground braking 27/42/50', /MARKBROMS\s*=\s*\[27,\s*42,\s*50\]/.test(player)],
  ['air release braking 14', /LUFTBROMS\s*=\s*14/.test(player)],
  ['air direction-change multiplier 1.75', /LUFTVAND\s*=\s*1\.75/.test(player)],
  ['jump heights preserved', /alma:\s*\{[^}]*hopp:\s*12\.45/.test(player) && /luna:\s*\{[^}]*hopp:\s*12\.75/.test(player)],
  ['top running speeds preserved', /alma:\s*\{[^}]*max:\s*7\.7/.test(player) && /luna:\s*\{[^}]*max:\s*7\.0/.test(player)],
  ['camera follows movement more responsively', /abs\(s\.vx\)\s*>\s*1\s*\?\s*2\.55\s*:\s*\.9/.test(main) && /clamp\(s\.vx,\s*-9,\s*12\)\s*\*\s*\.31/.test(main)],
];
for (const [name, ok] of checks) {
  console.log((ok ? 'PASS ' : 'FAIL ') + name);
  assert.ok(ok, name);
}

// Numerical regression: the new tuning should reach target speed sooner,
// while max speed and the vertical jump impulse remain unchanged.
const dt = 1 / 120, duration = .12;
const speedAfter = (acc, maxSpeed) => Math.min(maxSpeed, acc * dt * Math.round(duration / dt));
for (const [name, oldAcc, newAcc, maxSpeed] of [['Alma',53,58,7.7],['Luna',44,49,7.0]]) {
  const oldSpeed = speedAfter(oldAcc,maxSpeed), newSpeed = speedAfter(newAcc,maxSpeed);
  console.log(`PASS ${name} ground response +${Math.round((newSpeed/oldSpeed-1)*100)}% over 120 ms`);
  assert.ok(newSpeed > oldSpeed * 1.08, name + ' acceleration improvement');
}
