import fs from 'node:fs';
const source = fs.readFileSync('src/spelare.js', 'utf8');
const built = fs.readFileSync('index.html', 'utf8');
for (const [label, ok] of [
  ['Alma air control 42', /luft:\s*42/.test(source)],
  ['Luna air control 38', /luft:\s*38/.test(source)],
  ['air reversal multiplier 1.6', /LUFTVAND\s*=\s*1\.6/.test(source)],
  ['built bundle includes Alma value', /luft:42/.test(built)],
  ['built bundle includes Luna value', /luft:38/.test(built)],
]) {
  console.log((ok ? 'PASS ' : 'FAIL ') + label);
  if (!ok) process.exitCode = 1;
}
