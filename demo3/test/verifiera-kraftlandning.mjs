import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const page = readFileSync(new URL('../src/sida.html', import.meta.url), 'utf8');

assert.match(main, /const MILJO = \(\(\) => \{/);
assert.match(main, /const cx = 20\.5/);
assert.match(main, /const rx = 39\.2/);
assert.match(main, /bana\.vaggar \|\|= \[\]/);
assert.match(main, /ned\.n && !S\.mark && S\.vy < -1\.5/);
assert.match(main, /knapp\('kb'/);
assert.match(main, /MILJO\?\.landa\(s, v\)/);
assert.match(page, /id="kb" aria-label="Kraftlandning"/);
assert.match(page, /#kb\{width:68px;height:68px/);

console.log('Kraftlandning: crate, cracked-rock passage, falling input and mobile control are wired.');
