// Enhetstester för mätverktyget och filmkvaliteterna. node test/prestanda.mjs
import assert from 'node:assert/strict'; import { Prestanda } from '../src/prestanda.js'; import { FILM_KVALITETER, FILMORDNING, filmprofil, filmlage, lagreNiva, autoNedgradera } from '../src/filminstallning.js';
import { kanBrotli, väljFigurdata } from '../src/brotlistod.js';

let nu = 100; const p = new Prestanda(() => nu, 8);
assert.equal(p.mark('modul'), 0); nu = 137.25; assert.equal(p.mark('renderer'), 37.25);
for (const v of [10, 20, 30, 40, 0, -2, NaN, 500, Infinity]) p.bild(v);
const b = p.bildstatistik();
assert.deepEqual(b, { antal: 4, fps: 40, medelMs: 25, p50Ms: 20, p95Ms: 30, p99Ms: 30, maxMs: 40, over20ms: 2, over33ms: 1 });
for (let i = 0; i < 12; i++) p.bild(12); assert.equal(p.bildstatistik().antal, 8, 'ringen ska vara begränsad till maxvärdet'); assert.equal(p.bildstatistik().maxMs, 12); assert.equal(p.bildstatistik().fps, 83.3);
p.nollstallBilder(); assert.deepEqual(p.bildstatistik(), { antal: 0 });
p.efterRender({ render: { calls: 42, triangles: 12345, points: 9, lines: 3 }, memory: { geometries: 21, textures: 8 }, programs: [{}, {}, {}] });
const s = p.snapshot({ ton: 5, sus: 2, buffert: 1, ljudtid: 3.5 });
assert.equal(s.version, 1); assert.equal(s.uppstart.modulMs, 0); assert.equal(s.uppstart.rendererMs, 37.3); assert.deepEqual(s.senasteRender, { samtal: 42, trianglar: 12345, punkter: 9, linjer: 3, geometrier: 21, texturer: 8, program: 3 }); assert.equal(s.ljud.ton, 5); assert.ok(typeof s.tid === 'string');
const json = JSON.parse(p.rapport({ ton: 7 })); assert.equal(json.ljud.ton, 7); assert.equal(json.senasteRender.samtal, 42);
nu = 250; p.extra = () => ({ film: { niva: 'balanserad' } }); assert.equal(p.snapshot().film.niva, 'balanserad'); assert.ok(p.mark('slut') >= 100);

assert.deepEqual(filmlage(''), { niva: 'av', auto: false }); assert.deepEqual(filmlage('?skolgard'), { niva: 'av', auto: false });
for (const q of ['?film', '?film=auto', '?film=hog', '?film=high', '?film=okand']) assert.deepEqual(filmlage(q), { niva: 'hog', auto: true }, q);
for (const q of ['?film=av', '?film=off', '?film=0', '?film=false']) assert.equal(filmlage(q).niva, 'av', q);
assert.deepEqual(filmlage('?film=balanserad'), { niva: 'balanserad', auto: false }); assert.deepEqual(filmlage('?film=prestanda'), { niva: 'prestanda', auto: false });
assert.equal(lagreNiva('hog'), 'balanserad'); assert.equal(lagreNiva('balanserad'), 'prestanda'); assert.equal(lagreNiva('prestanda'), null); assert.equal(lagreNiva('av'), null);
assert.equal(autoNedgradera('hog', 11), 'hog'); assert.equal(autoNedgradera('hog', 12), 'balanserad'); assert.equal(autoNedgradera('balanserad', 12), 'prestanda'); assert.equal(autoNedgradera('prestanda', 99), 'prestanda'); assert.equal(autoNedgradera('av', 99), 'av');
assert.deepEqual(FILMORDNING, ['hog', 'balanserad', 'prestanda']); assert.ok(FILM_KVALITETER.hog.ao > FILM_KVALITETER.balanserad.ao && FILM_KVALITETER.balanserad.ao > FILM_KVALITETER.prestanda.ao);
assert.ok(FILM_KVALITETER.hog.dof === 28 && FILM_KVALITETER.balanserad.dof === 0 && FILM_KVALITETER.prestanda.stralar === 0); assert.equal(filmprofil('hog').bloom, true); assert.equal(filmprofil('prestanda').bloom, false); assert.equal(filmprofil('okand').namn, 'Hög');

// Brotli: stödet måste provas innan någon Brotli-fil hämtas, annars laddas figuren både som Brotli och deflate.
assert.equal(kanBrotli(null), false); let avbruten = false; class StöderInte { constructor() { throw new TypeError('unsupported'); } } class Stöder { constructor(f) { if (f !== 'brotli') throw new TypeError(); } abort() { avbruten = true; } }
assert.equal(kanBrotli(StöderInte), false); assert.equal(kanBrotli(Stöder), true); assert.equal(avbruten, true);
const deflateBytes = new Uint8Array([1, 2, 3, 4]), deflateSvar = { ok: true, arrayBuffer: async () => deflateBytes.buffer.slice(0) };
let anrop = []; const falskHamta = async url => { anrop.push(url); if (url === 'assets/figurer.br') return { ok: true, body: {}, arrayBuffer: async () => new ArrayBuffer(0) }; return deflateSvar; };
anrop = []; let val = await väljFigurdata({ br: 'assets/figurer.br', bin: 'assets/figurer.bin', hamta: falskHamta, brotliStöds: false }); assert.deepEqual(anrop, ['assets/figurer.bin'], 'utan Brotli-stöd ska bara deflate hämtas'); assert.equal(val.metod, 'deflate'); assert.deepEqual([...val.u8], [1, 2, 3, 4]);
anrop = []; val = await väljFigurdata({ br: 'assets/figurer.br', bin: 'assets/figurer.bin', hamta: falskHamta, brotliStöds: true, dekomprimera: async () => new Uint8Array([9, 8, 7]) }); assert.deepEqual(anrop, ['assets/figurer.br']); assert.equal(val.metod, 'brotli'); assert.deepEqual([...val.u8], [9, 8, 7]);
anrop = []; val = await väljFigurdata({ br: 'assets/figurer.br', bin: 'assets/figurer.bin', hamta: falskHamta, brotliStöds: true, dekomprimera: async () => { throw new Error('trasig'); } }); assert.deepEqual(anrop, ['assets/figurer.br', 'assets/figurer.bin'], 'först om själva hämtningen eller avkodningen misslyckas får deflate ta över'); assert.equal(val.metod, 'deflate');
anrop = []; val = await väljFigurdata({ br: 'assets/figurer.br', bin: 'assets/figurer.bin', hamta: async url => { anrop.push(url); if (url.endsWith('.br')) return { ok: false, status: 404 }; return deflateSvar; }, brotliStöds: true }); assert.deepEqual(anrop, ['assets/figurer.br', 'assets/figurer.bin']); assert.equal(val.metod, 'deflate');

console.log('OK: prestandamätning, filmkvaliteter och Brotli-fallback');
