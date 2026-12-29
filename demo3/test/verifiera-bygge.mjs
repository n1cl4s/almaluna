import fs from 'node:fs';
const source = fs.readFileSync('src/spelare.js', 'utf8');
const built = fs.readFileSync('index.html', 'utf8');
for (const [label, ok] of [
  ['Alma air control 44', /luft:\s*44/.test(source)],
  ['Luna air control 40', /luft:\s*40/.test(source)],
  ['air reversal multiplier 1.25', /LUFTVAND\s*=\s*1\.25/.test(source)],
  ['built bundle includes Alma value', /luft:\s*44/.test(built)],
  ['built bundle includes Luna value', /luft:\s*40/.test(built)],
]) {
  console.log((ok ? 'PASS ' : 'FAIL ') + label);
  if (!ok) process.exitCode = 1;
}
