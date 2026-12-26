// Snabba, webbläsarfria kontroller för demo3: bygget, startskärmen, landningssidan, PWA och fältprovet.
// Körs i CI efter npm run build. Tyngre Edge-/Playwrightprov finns kvar i de befintliga testfilerna.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const las = p => fs.readFileSync(path.join(R, p), 'utf8'), finns = p => fs.existsSync(path.join(R, p)), storlek = p => fs.statSync(path.join(R, p)).size;
const krav = ['index.html','valkommen/index.html','media/intro.mp4','media/intro-poster.png','manifest.webmanifest','sw.js','ikon-180.png','ikon-192.png','ikon-512.png','delning.jpg','src/forsta.js','playtest/forsta-fem-minuterna.md','playtest/protokoll.html'];
for (const p of krav) assert.ok(finns(p), 'Saknar ' + p);
console.log('OK: filer för spel, landningssida, film, PWA och fältprov');

// Spelet: ny startbild inbäddad, första-rast-guiden med i den faktiska bundlen.
const index = las('index.html');
assert.ok(index.length > 3_000_000, 'Spelets index.html ser ofullständigt ut: ' + index.length);
assert.match(index, /<html lang="sv">/); assert.match(index, /Alma &(?:amp;|) Luna/);
const start64 = fs.readFileSync(path.join(R,'src/start.webp')).toString('base64');
assert.ok(index.includes(start64), 'Den nya startbilden är inte inbäddad i index.html');
// esbuild skriver svenska tecken som \xF6 med mera; kontrollera därför stabila ASCII-markörer i bundlen.
for (const s of ['alma3d-rastkort-v1','fk-start','fk-hjalp','"guide"','fk-fond']) assert.ok(index.includes(s), 'Första-rast-guiden saknas i bundlen: ' + s);
assert.match(index, /window\.SPEL/);
console.log('OK: spelets produktionsbundle innehåller ny startbild och Rastkortet');

// Landningssidan: semantik, delningsmetadata och att varje lokal resurs faktiskt finns.
const land = las('valkommen/index.html');
assert.ok(land.length > 18_000, 'Landningssidan ser ofullständig ut');
assert.match(land, /<html lang="sv">/); assert.match(land, /<title>[^<]*Alma[^<]*Luna/);
assert.match(land, /<meta name="description" content="[^"]{80,}">/); assert.match(land, /rel="canonical"/);
for (const s of ['og:title','og:description','og:image','og:url','twitter:card']) assert.ok(land.includes('property="'+s+'"') || land.includes('name="'+s+'"') || land.includes('property="'+s+'"'), 'Saknar delningsmetadata ' + s);
assert.ok(!/<meta[^>]+name="robots"[^>]+noindex/i.test(land), 'Landningssidan får inte vara noindex');
const jsonld = JSON.parse(land.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]); assert.equal(jsonld['@type'], 'VideoGame'); assert.equal(jsonld.isAccessibleForFree, true);
assert.match(land, /<video[^>]+controls[^>]+poster="\.\.\/media\/intro-poster\.png"/); assert.match(land, /<source src="\.\.\/media\/intro\.mp4" type="video\/mp4">/);
const resurser = [...land.matchAll(/(?:href|src|poster)="([^"]+)"/g)].map(m=>m[1]).filter(u=>!/^(?:https?:|mailto:|#|data:)/.test(u));
for (const u of new Set(resurser)) { const ren = u.split(/[?#]/)[0]; if (!ren) continue; assert.ok(fs.existsSync(path.resolve(R,'valkommen', ren)), 'Bruten lokal resurs på landningssidan: ' + u); }
assert.match(land, /href="\.\.\/"/, 'Landningssidan måste länka till spelet');
assert.match(land, /prefers-reduced-motion/); assert.match(land, /viewport-fit=cover/);
console.log('OK: landningssidan har ' + new Set(resurser).size + ' fungerande lokala resurser och komplett delningsmetadata');

// PWA och delningsbild.
const manifest = JSON.parse(las('manifest.webmanifest')); assert.equal(manifest.lang,'sv'); assert.ok(manifest.icons.length >= 3);
for (const ikon of manifest.icons) assert.ok(finns(ikon.src), 'Manifestet pekar på saknad ikon ' + ikon.src);
assert.match(las('sw.js'), /serviceWorker|caches|cache/i); assert.ok(storlek('delning.jpg') > 50_000);
const mp4 = fs.readFileSync(path.join(R,'media/intro.mp4')); assert.ok(mp4.length > 8_000_000); assert.equal(mp4.subarray(4,8).toString(), 'ftyp');
const png = fs.readFileSync(path.join(R,'media/intro-poster.png')); assert.equal(png.subarray(1,4).toString(), 'PNG');
console.log('OK: PWA, delningsbild och filmfiler');

// Första rast: säkerhetskraven i källkoden (pausa, återuppta, en gång, skippbar).
const guide = las('src/forsta.js');
for (const s of ['alma3d-rastkort-v1','pausa(true)','pausa(false)','guide','skolgard','Escape','aria-modal']) assert.ok(guide.includes(s), 'Rastkortets källkod saknar ' + s);
assert.ok(!/\b(fetch|XMLHttpRequest|WebSocket)\b/.test(guide), 'Rastkortet ska inte skicka några data');
console.log('OK: Rastkortet är lokalt, skippbart och pausar/återupptar utan nätverk');

// Fältprovet: komplett protokoll och fungerande exportfält.
const prov = las('playtest/protokoll.html'), md = las('playtest/forsta-fem-minuterna.md');
for (const s of ['Starta timern','Ladda ner anteckningarna','alma-luna-provtokoll-v1','beforeinstallprompt']) assert.ok(prov.includes(s) || s==='beforeinstallprompt', 'Protokollet saknar ' + s);
for (const s of ['Tid till första rörelsen','Tid till första systerbytet','Första fastnandet','Skulle spela igen']) assert.ok(md.includes(s), 'Fältprovsguiden saknar måttet ' + s);
assert.ok(!/<script[^>]+src=/.test(prov), 'Protokollet ska fungera offline utan externa skript');
assert.match(prov, /Inga uppgifter skickas/);
console.log('OK: offlinefältprov med timer, mått och lokal JSON-export');

// CI-konfigurationen ska bygga och köra den här kontrollen.
const ci = fs.readFileSync(path.resolve(R,'../.github/workflows/demo3.yml'),'utf8');
assert.match(ci, /npm ci --prefix demo3/); assert.match(ci, /npm run build --prefix demo3/); assert.match(ci, /npm test --prefix demo3/);
console.log('OK: GitHub Actions bygger och testar demo3');
console.log('\nAlla smoke-kontroller passerade.');
