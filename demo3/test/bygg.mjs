// Kontrollerar byggartefakterna utan webbläsare: node test/bygg.mjs
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import assert from 'node:assert/strict'; import { fileURLToPath } from 'node:url';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), läsa = p => fs.readFileSync(path.join(R, p));
const gz = b => zlib.gzipSync(b, { level: 9 }).length, kB = n => (n / 1024).toFixed(1) + ' kB';

// Den oanvända originalbilden ska inte ligga kvar och tynga repot.
assert.equal(fs.existsSync(path.join(R, 'src/start.png')), false, 'src/start.png används inte längre och ska vara borttagen');

// Fristående single-file-bygge: offline, ingen extern spel-JS och ingen oanvänd PNG.
const inline = läsa('index.html'), is = inline.toString('utf8');
assert.ok(is.includes('Laddar spelet') && is.includes('id="laddar"')); assert.ok(is.includes("classList.add('laddat')") || is.includes('classList.add("laddat")'), 'loadern ska döljas när spelet är klart');
assert.ok(is.includes('data:image/webp;base64,'), 'startbilden ska bäddas in som WebP'); assert.ok(!is.includes('data:image/png;base64,')); assert.ok(!is.includes('src="assets/spel.js')); assert.ok(!is.includes('/*SPELET*/') && !is.includes('/*STARTBILD*/'));
assert.ok(!is.includes('Kunde inte hämta figurdata'), 'inlinebygget ska inte innehålla extern figurhämtning'); assert.ok(inline.length < 3.1e6);
const inlineGz = gz(inline);

// Cachevänliga webbversionen: extern JS, figurdata och startbild med innehållshash.
const web = path.join(R, 'web'), htmlBuf = läsa('web/index.html'), html = htmlBuf.toString('utf8'), assets = fs.readdirSync(path.join(web, 'assets')).sort();
const jsFil = assets.find(n => /^spel\.js$/.test(n)), binFil = assets.find(n => /^figurer-[A-Z0-9]{8}\.bin$/.test(n)), bildFil = assets.find(n => /^start-[a-f0-9]{10}\.webp$/.test(n));
assert.ok(jsFil && binFil && bildFil, 'webbversionen ska ha spel.js samt hashade figur- och startbildsassets: ' + assets.join(', ')); assert.deepEqual(assets, [binFil, jsFil, bildFil].sort());
for (const n of [jsFil, binFil, bildFil]) assert.ok(html.includes('assets/' + n), 'index.html saknar referens till ' + n);
assert.ok(html.includes(`<link rel="modulepreload" href="assets/${jsFil}">`)); assert.ok(html.includes(`<link rel="preload" as="fetch" href="assets/${binFil}" crossorigin="anonymous">`)); assert.ok(html.includes(`<script type="module" src="assets/${jsFil}"></script>`)); assert.ok(!html.includes('/*SPELET*/') && !html.includes('/*STARTBILD*/')); assert.ok(html.includes('Laddar spelet')); assert.ok(!html.includes('data:image/webp'));
const js = fs.readFileSync(path.join(web, 'assets', jsFil)), bin = fs.readFileSync(path.join(web, 'assets', binFil)), bild = fs.readFileSync(path.join(web, 'assets', bildFil));
assert.ok(js.toString('utf8').includes(binFil), 'webb-JS ska hämta och peka på den hashade figurfilen'); assert.ok(bin.length === 1266536, 'figurfilen ska vara den komprimerade originaldatan'); assert.ok(bild.length === 102250 && bild.subarray(0, 4).toString() === 'RIFF' && bild.subarray(8, 12).toString() === 'WEBP');
const webTotal = htmlBuf.length + js.length + bin.length + bild.length, webGzFörsta = gz(htmlBuf) + gz(js) + bin.length + bild.length;
assert.ok(webTotal < inline.length - 400000, 'webbversionen ska skicka betydligt färre okomprimerade byte'); assert.ok(js.length < 1.15e6 && gz(js) < 350000, 'spel-JS ska vara liten nog att kunna cacheas separat'); assert.ok(webGzFörsta <= inlineGz + 1024, 'första hämtningen ska inte bli märkbart större komprimerad');

console.log('OK: byggartefakter');
console.log(`  inline: ${kB(inline.length)} rå, ${kB(inlineGz)} gzip`);
console.log(`  web:    ${kB(webTotal)} rå (${kB(inline.length - webTotal)} mindre), ${kB(webGzFörsta)} uppskattad första hämtning med gzip`);
console.log(`  cache:  ${kB(bin.length + bild.length)} oförändrade figurer + startbild kan återanvändas; endast HTML ${kB(htmlBuf.length)} + JS ${kB(js.length)} behöver hämtas om vid JS-ändring`);
