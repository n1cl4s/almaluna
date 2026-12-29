import fs from 'node:fs';
import assert from 'node:assert/strict';
const source = fs.readFileSync('src/dimdjungel.js', 'utf8');
const built = fs.readFileSync('index.html', 'utf8');
const checks = [
  ['canopy has gentle wind deformation', /sin\(uT \* \.42 \+ p\.y \* 1\.15/.test(source)],
  ['firefly swarm uses instanced meshes', /const ELD = \(\(\) => \{ const n = 28, core = new T\.InstancedMesh/.test(source)],
  ['fireflies drift and pulse', /sin\(t \* \.55 \* q\.s \+ q\.f\)/.test(source) && /sin\(t \* 3\.1 \+ q\.f\)/.test(source)],
  ['fireflies react to nearby player', /nara = clamp\(1 - hypot\(x - P\.x/.test(source)],
  ['foreground foliage is lowered below the play surface', /ner:\s*\.75/.test(source)],
  ['swarm updates during Dimdjungeln gameplay', /ELD\(dt, t, KX, P\)/.test(source)],
  ['built bundle includes wind shader', built.includes('uT * .42')],
  ['built bundle includes lowered foreground', built.includes('ner: .75') || built.includes('ner:.75')],
  ['built bundle includes firefly update', built.includes('ELD')],
];
for (const [name, ok] of checks) {
  console.log((ok ? 'PASS ' : 'FAIL ') + name);
  assert.ok(ok, name);
}
