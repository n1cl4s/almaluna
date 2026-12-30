// Snabb kontraktkontroll för slutbanan. Detta är inte ett speltest: fysiken och känslan måste provas i webbläsare.
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), las = p => fs.readFileSync(path.join(R, p), 'utf8');
const banor = las('src/banor.js'), vk = las('src/verkligheten.js'), index = las('index.html');

// Berättelsens ordning: Fallet → Verkligheten bakom → Hemresan. Gamla slottet finns kvar i koden men är inte längre en del av huvudvägen.
assert.match(banor, /id: 'fallet'[^\n]*vidare: 'verkligheten'/);
assert.match(banor, /id: 'verkligheten'[^\n]*namn: 'Verkligheten bakom'[^\n]*vidare: 'hemresan'/);
assert.ok(banor.includes("import { verkligheten } from './verkligheten.js'"));
assert.ok(!/id: 'fallet'[^\n]*vidare: 'skuggslottet'/.test(banor));
assert.match(las('src/kartmard.js'), /'fallet', 'verkligheten'/);
assert.ok(!las('src/kartmard.js').includes("'fallet', 'skuggslottet'"));

// Fem delar i själva banmodulen.
for (const [namn, markör] of [
  ['omöjliga korridoren', "mode === 'korridor'"], ['återvändande varv', 'loop < 2'], ['tyngdlösheten', 'const legStep'],
  ['omöjliga världen', "mode === 'c1'"], ['två verkligheter', 'const padA'], ['samtidig aktivering', 'padA.on && padB.on'],
  ['bron', 'broP.y0 = broP.y = mix(-9, 0, u)'], ['hålet hem', 'v.slutmal(SLUTX, 2.35)'], ['egen musik', undefined]
]) { if (markör) assert.ok(vk.includes(markör), 'Saknar ' + namn + ' (' + markör + ')'); }
assert.match(vk, /mode = 'wall'/); assert.match(vk, /P\.styr = legStep/); assert.match(vk, /mode = 'hem'|v\.slutmal/);
assert.match(vk, /padA = pad\(331, 'alma', CYAN\)/); assert.match(vk, /padB = pad\(346, 'luna', PINK\)/);
assert.match(vk, /tryPortal\(P, 'c1', 'c2'/); assert.match(vk, /tryPortal\(P, 'c2', 'c3'/); assert.match(vk, /tryPortal\(P, 'c3', 'dual'/);
assert.ok(vk.includes('GAP0 = 352') && vk.includes('GAP1 = 372'));

// Musik, platsljud, tema och samling har egna poster.
assert.ok(las('src/musik.js').includes('MUSIK.verkligheten = tema(')); assert.ok(las('src/plats.js').includes('PLATS.verkligheten'));
assert.ok(las('src/teman.js').includes('TEMAN.verkligheten = {')); assert.ok(las('src/samla.js').includes('verkligheten: 170'));
assert.ok(las('src/mal.js').includes('verkligheten: { kombo: 8'));

// Det byggda spelet ska innehålla slutbanan och dess text, inte bara källkoden.
assert.ok(index.includes('Verkligheten bakom') && index.includes('ALMAS VERKLIGHET') && index.includes('LUNAS VERKLIGHET'));
assert.ok(!/id:"skuggslottet",rus:true[^}]*vidare:"hemresan"/.test(index), 'Built bundle should not keep old castle as final');
console.log('OK: Verkligheten bakom är kopplad efter Fallet och före Hemresan; fem delar, anpassad musik och byggd bundle finns.');
console.log('OBS: detta är en kontraktkontroll, inte ett speltest. Fysik, kameror, ljud och känsla måste provas i webbläsare/telefon.');
