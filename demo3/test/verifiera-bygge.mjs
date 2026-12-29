import fs from 'node:fs';
const source = fs.readFileSync('src/spelare.js', 'utf8');
const built = fs.readFileSync('index.html', 'utf8');
for (const [label, ok] of [
  ['Alma air control 47', /luft:\s*47/.test(source)],
  ['Luna air control 43', /luft:\s*43/.test(source)],
  ['air reversal multiplier 1.75', /LUFTVAND\s*=\s*1\.75/.test(source)],
  ['built bundle includes Alma value', /luft:47/.test(built)],
  ['built bundle includes Luna value', /luft:43/.test(built)],
]) {
  console.log((ok ? 'PASS ' : 'FAIL ') + label);
  if (!ok) process.exitCode = 1;
}
