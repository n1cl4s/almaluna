import fs from 'node:fs';
import assert from 'node:assert/strict';
const poser = fs.readFileSync('src/poser.js', 'utf8');
const flicka = fs.readFileSync('src/flicka.js', 'utf8');
const player = fs.readFileSync('src/spelare.js', 'utf8');
const checks = [
  ['run pose keeps the established stride cycle', /export const spring = \(A, ph, s\)/.test(poser) && /this\.ph \+= dt \* \(fart/.test(flicka)],
  ['sprint adds a forward body drive', /a\('hp', \.055 \* x\)/.test(poser) && /a\('cp', -\.035 \* x\)/.test(poser)],
  ['sprint adds alternating arm drive', /a\('a' \+ q \+ 'z', g \* \.075 \* x \* sin\(fas \* TAU\)\)/.test(poser)],
  ['start and stop poses remain connected to running', /avstamp\(m, tr\)/.test(flicka) && /hejda\(m, br \*/.test(flicka)],
  ['jump impulse and air tuning are unchanged', /alma:\s*\{[^}]*hopp:\s*12\.45/.test(player) && /luna:\s*\{[^}]*hopp:\s*12\.75/.test(player) && /LUFTBROMS\s*=\s*7/.test(player) && /LUFTVAND\s*=\s*1\.25/.test(player)],
  ['air pose reacts to carried horizontal momentum', /export const luft = \(A, vy, s, tid, fart = 0\)/.test(poser) && /clamp\(abs\(fart\) \/ 8\)/.test(poser) && /luft\(A, s\.vy, n, this\.tidLuft, s\.vx\)/.test(flicka)],
  ['fast airborne pose opens arms and drives chest forward', /o\[ix\.hp\] \+= \.12 \* s \+ \.10 \* fram/.test(poser) && /o\[ix\['a' \+ q \+ 'y'\]\] \+= \.16 \* fram/.test(poser)],
];
for (const [name, ok] of checks) { console.log((ok ? 'PASS ' : 'FAIL ') + name); assert.ok(ok, name); }
