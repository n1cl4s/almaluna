// Deterministiska modultester: node test/moduler.mjs
import assert from 'node:assert/strict';
import { INSTALLNINGSNYCKEL, STANDARDINSTALLNINGAR, normaliseraInstallningar, lasInstallningar, sparaInstallningar, musikGain, effektGain, skakfaktor } from '../src/installningar.js';
import { MEDALJREGLER, beraknaMedalj, tidsbonus, formateraTid, arNyttRekord, sammanstallResultat } from '../src/resultat.js';
import { Tips, TIPSNYCKEL } from '../src/tips.js';
import { ljud } from '../src/ljud.js';
import { KAMERAPROFILER, kameraProfil, skarmFaktor, dynamisktUtdrag, blickforeslag, malAvstand } from '../src/kamera.js';
import { GRUNDLJUS, LJUSSATTNING, ljussattning, exponering, miljostyrka, skuggkvalitet } from '../src/ljussattning.js';
import { KVALITETER, GRAFIKPROFILER, grafikprofil, nastKvalitet, partikelantal } from '../src/grafik.js';
import { nySkolgard, hageKliva, studsPunkt, studsLand, studsNer, skolgardsEnergi } from '../src/skolgard.js';
import { Spelare, KAN } from '../src/spelare.js';
import { klattra as klattraPose } from '../src/poser.js';

const minne = () => { const m = new Map(); return { m, getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };

// Inställningar
assert.deepEqual(normaliseraInstallningar(null), STANDARDINSTALLNINGAR);
assert.equal(normaliseraInstallningar(null, true).rodMindre, true, 'systemets reduced-motion ska ärvas första gången');
assert.equal(normaliseraInstallningar({ rodMindre: false }, true).rodMindre, false, 'sparad inställning ska vinna över systemet');
assert.equal(normaliseraInstallningar({ musik: 'nej', kontrast: true, okänd: true }).musik, true, 'ogiltiga värden ignoreras');
assert.equal(normaliseraInstallningar({ kontrast: true }).kontrast, true);
const s1 = minne(); assert.equal(sparaInstallningar(s1, { musik: false, ljud: true, kontrast: true }), true);
assert.deepEqual(lasInstallningar(s1), { musik: false, ljud: true, skakning: true, rodMindre: false, kontrast: true, vibration: true, bredKamera: true, kvalitet: 'hog' });
assert.equal(normaliseraInstallningar({ kvalitet: 'prestanda' }).kvalitet, 'prestanda');
assert.equal(normaliseraInstallningar({ kvalitet: 'ultra' }).kvalitet, 'hog', 'okänd kvalitet faller tillbaka till hög');
assert.equal(lasInstallningar({ getItem() { throw new Error('blockerad'); } }).musik, true, 'trasig lagring ska ge standardvärden');
assert.equal(sparaInstallningar({ setItem() { throw new Error('full'); } }, {}), false);
assert.equal(musikGain({ musik: false }), 0); assert.equal(effektGain({ ljud: false }), 0);
assert.equal(skakfaktor({ skakning: false, rodMindre: false }), 0);
assert.equal(skakfaktor({ skakning: true, rodMindre: true }), 0);
assert.equal(skakfaktor({ skakning: true, rodMindre: false }), 1);

// Resultat och medaljer
assert.equal(beraknaMedalj({ stjarnor: 17, totalaStjarnor: 20, applen: 8, totalaApplen: 12, bokstaver: 5, totalaBokstaver: 5 }), 'guld');
assert.equal(beraknaMedalj({ stjarnor: 16, totalaStjarnor: 20, applen: 8, totalaApplen: 12, bokstaver: 5, totalaBokstaver: 5 }), 'silver', '16 av 20 stjärnor är under guldgränsen 17');
assert.equal(beraknaMedalj({ stjarnor: 12, totalaStjarnor: 20, applen: 4, totalaApplen: 12, bokstaver: 0, totalaBokstaver: 5 }), 'silver');
assert.equal(beraknaMedalj({ stjarnor: 11, totalaStjarnor: 20, applen: 1, totalaApplen: 12, bokstaver: 0, totalaBokstaver: 5 }), 'brons');
assert.equal(beraknaMedalj({ stjarnor: 5, totalaStjarnor: 5, applen: 1, totalaApplen: 1, bokstaver: 0, totalaBokstaver: 0 }), 'guld', 'banor utan bokstäver ska kunna få guld');
assert.equal(beraknaMedalj({}), 'brons');
assert.equal(tidsbonus(0), 3600); assert.equal(tidsbonus(180), 0); assert.equal(tidsbonus(200), 0); assert.equal(tidsbonus(10.4), 3392);
assert.equal(formateraTid(0), '0:00'); assert.equal(formateraTid(83.9), '1:23'); assert.equal(formateraTid(-4), '0:00');
assert.equal(arNyttRekord(10, 0), true); assert.equal(arNyttRekord(10, 10), false); assert.equal(arNyttRekord(11, 10), true); assert.equal(arNyttRekord(0, 0), false);
const res = sammanstallResultat({ stjarnor: 17, totalaStjarnor: 20, stjarnpoang: 410, applen: 8, totalaApplen: 12, appelpoang: 800, bokstaver: 5, totalaBokstaver: 5, bokstavspoang: 250, tid: 83, tidsPoang: tidsbonus(83), ovrigPoang: 150, tidigarePoang: 1000 });
assert.equal(res.medalj, 'guld'); assert.equal(res.poang, 410 + 800 + 250 + tidsbonus(83) + 150);
assert.equal(res.nyttRekord, true); assert.equal(res.tidigarePoang, 1000); assert.equal(res.tidText, '1:23');
assert.deepEqual(res.rader.stjarnor, [17, 20, 410]); assert.deepEqual(res.rader.tid, [83, tidsbonus(83)]);
assert.ok(Object.keys(MEDALJREGLER).length === 3);

// Tips: en gång per bana, kontextkänsliga och återställbara
const s2 = minne(), touchTips = new Tips(s2, true);
assert.equal(touchTips.kandidat({ x: 74, vem: 'luna', mark: true, tunnel: { x0: 78.4, x1: 85.6 } }).id, 'tunnel-luna');
assert.match(touchTips.kandidat({ x: 74, vem: 'luna', mark: true, tunnel: { x0: 78.4, x1: 85.6 } }).text, /Byt-knappen/);
touchTips.markera('tunnel-luna'); assert.equal(touchTips.kandidat({ x: 74, vem: 'luna', mark: true, tunnel: { x0: 78.4, x1: 85.6 } }), null);
assert.ok(JSON.parse(s2.getItem(TIPSNYCKEL)).includes('tunnel-luna'));
assert.equal(touchTips.kandidat({ x: 74, vem: 'alma', mark: true, tunnel: { x0: 78.4, x1: 85.6 } }).id, 'tunnel-alma');
const pcTips = new Tips(minne(), false);
assert.match(pcTips.kandidat({ x: 74, vem: 'luna', mark: true, tunnel: { x0: 78.4, x1: 85.6 } }).text, /C eller Shift/);
assert.equal(pcTips.kandidat({ x: 33, vem: 'alma', mark: true, vatten: [{ x0: 38, x1: 48 }] }).id, 'svav-alma');
pcTips.markera('svav-alma'); assert.equal(pcTips.kandidat({ x: 33, vem: 'alma', mark: true, vatten: [{ x0: 38, x1: 48 }] }), null);
assert.equal(new Tips(minne(), false).kandidat({ x: 33, vem: 'luna', mark: true, vatten: [{ x0: 38, x1: 48 }] }).id, 'svav-luna');
assert.equal(pcTips.kandidat({ x: 40, vem: 'alma', mark: true, hot: [{ x: 45, borta: 0 }] }).id, 'rullhinder');
assert.equal(pcTips.kandidat({ x: 40, vem: 'alma', mark: true, hot: [{ x: 45, borta: 1 }] }), null);
assert.equal(pcTips.kandidat({ x: NaN, vem: 'alma' }), null);
pcTips.aterstall(); assert.equal(pcTips.har('svav-alma'), false);
const tradTips = new Tips(minne(), false), klätterträd = { x: 40.2, bas: .5, topp: 6.75 };
assert.equal(tradTips.kandidat({ x: 37.4, vem: 'alma', mark: true, klattra: [klätterträd] }).id, 'klattratrad');
assert.match(tradTips.kandidat({ x: 37.4, vem: 'alma', mark: true, klattra: [klätterträd] }).text, /Mellanslag/);
tradTips.markera('klattratrad'); assert.equal(tradTips.kandidat({ x: 37.4, vem: 'alma', mark: true, klattra: [klätterträd] }), null);
assert.match(new Tips(minne(), true).kandidat({ x: 37.4, vem: 'alma', mark: true, klattra: [klätterträd] }).text, /Hoppa/);

// Ljudbussar: musik och effekter kan stängas av oberoende av varandra
const param = (v = 0) => ({ value: v, setValueAtTime(x) { this.value = x; }, exponentialRampToValueAtTime(x) { this.value = x; }, linearRampToValueAtTime(x) { this.value = x; }, cancelScheduledValues() {}, setTargetAtTime(x) { this.value = x; } });
class Nod { constructor() { this.gain = param(0); this.frequency = param(0); this.Q = param(0); this.delayTime = param(0); this.playbackRate = param(1); } connect(n) { return n; } start() {} stop() {} }
class FakeAC { constructor() { this.currentTime = 0; this.sampleRate = 100; this.state = 'running'; this.destination = new Nod(); } createGain() { return new Nod(); } createDynamicsCompressor() { return new Nod(); } createDelay() { return new Nod(); } createBiquadFilter() { return new Nod(); } createOscillator() { return new Nod(); } createBufferSource() { return new Nod(); } createBuffer(c, l) { return { getChannelData: () => new Float32Array(l) }; } resume() { this.state = 'running'; } suspend() { this.state = 'suspended'; } }
globalThis.window = { AudioContext: FakeAC };
const ljudstatus = () => { const s = ljud.status(); return { musik: s.musik, ljud: s.ljud }; };
ljud.start(); assert.deepEqual(ljudstatus(), { musik: true, ljud: true });
ljud.stalIn({ musik: false, ljud: true }); assert.deepEqual(ljudstatus(), { musik: false, ljud: true });
ljud.stalIn({ ljud: false }); assert.deepEqual(ljudstatus(), { musik: false, ljud: false });
assert.equal(ljud.vaxla(), true); assert.deepEqual(ljudstatus(), { musik: true, ljud: true });
ljud.tyst(true); ljud.tyst(false); ljud.tick(); ljud.hopp(false); ljud.apple(); ljud.glid(.5);
ljud.stalIn({ tema: 'skolgard' }); ljud.stamning(1); ljud.tick(); assert.equal(ljud.status().tema, 'skolgard'); assert.ok(ljud.status().energi > 0, 'musikenergin ska närma sig målet');
ljud.hopphageFull(); ljud.studskedja(4); ljud.klockpuls(); ljud.rusning();
ljud.grenGrepp(); ljud.treTopp(); ljud.treHopp(); ljud.treLand();

// Kamera: bred standard, ingen inzoomning på korta/smala skärmar, mjukare dynamiskt utdrag
assert.equal(kameraProfil().grund, KAMERAPROFILER.bred.grund);
assert.equal(kameraProfil(false).grund, 12.6);
assert.ok(KAMERAPROFILER.bred.grund > KAMERAPROFILER.standard.grund, 'bred kamera står längre bort');
assert.ok(KAMERAPROFILER.bred.grund >= 16 && KAMERAPROFILER.bred.fov >= 34, 'breda vyn ska märkas tydligt');
assert.ok(KAMERAPROFILER.bred.maxHojd < KAMERAPROFILER.standard.maxHojd, 'bred kamera drar ut mindre vid höga hopp');
assert.ok(KAMERAPROFILER.bred.glid < KAMERAPROFILER.standard.glid);
assert.equal(skarmFaktor(KAMERAPROFILER.bred, { aspect: 16 / 9, touch: true, innerHeight: 390 }), 1.05, 'telefon i landskap ska inte zoomas in');
assert.equal(skarmFaktor(KAMERAPROFILER.standard, { aspect: 16 / 9, touch: true, innerHeight: 390 }), 1, 'standardvyn ska inte heller zoomas in på kort skärm');
assert.equal(skarmFaktor(KAMERAPROFILER.bred, { aspect: 1.45, touch: false, innerHeight: 900 }), 1, 'smala skärmar precis under 1,5:1 ska inte råka zoomas in');
assert.ok(skarmFaktor(KAMERAPROFILER.bred, { aspect: 4 / 3, touch: false, innerHeight: 900 }) > 1);
assert.ok(skarmFaktor(KAMERAPROFILER.bred, { aspect: .6, touch: true, innerHeight: 844 }) > 2);
assert.equal(dynamisktUtdrag(KAMERAPROFILER.standard, { hojd: 1.2, fart: 0, glid: false }), 0);
assert.ok(Math.abs(dynamisktUtdrag(KAMERAPROFILER.standard, { hojd: 20, fart: 8, glid: true }) - (5.2 + .6 + .9)) < 1e-9);
assert.ok(Math.abs(dynamisktUtdrag(KAMERAPROFILER.bred, { hojd: 20, fart: 8, glid: true }) - (3.6 + .3 + .4)) < 1e-9);
assert.ok(dynamisktUtdrag(KAMERAPROFILER.bred, { epik: true, epikD: 6, hojdOverGy: 4 }) < dynamisktUtdrag(KAMERAPROFILER.standard, { epik: true, epikD: 6, hojdOverGy: 4 }));
assert.ok(blickforeslag(KAMERAPROFILER.bred, 1, 7.7) > blickforeslag(KAMERAPROFILER.standard, 1, 7.7), 'bred kamera blickar längre framåt');
assert.equal(malAvstand(KAMERAPROFILER.bred, 2.5), 18.7);

// Ljussättning: varje bana har rimligt avvägda värden och okända id faller tillbaka säkert
assert.deepEqual(ljussattning('okand'), GRUNDLJUS);
for (const id of ['skolgard', 'djungel', 'pirat', 'sno', 'oken', 'klock', 'xzone', 'trad', 'drom']) {
  const g = ljussattning(id);
  assert.ok(g.rim.startsWith('#') && g.rim.length === 7, id + ' har motljusfärg');
  assert.ok(g.rimI > 0 && g.rimI <= 1.3, id + ' har tydligt men kontrollerat motljus');
  assert.ok(g.exp >= 1 && g.exp <= 1.08, id + ' överexponerar inte');
  assert.ok(g.miljo >= 1 && g.miljo <= 1.2, id + ' förstärker miljöljuset');
  assert.ok(g.fyll >= 1 && g.fyll <= 1.25 && g.stral >= .8 && g.stral <= 1.7);
  assert.match(g.filter, /saturate\(1\.\d+\) contrast\(1\.\d+\)/);
  assert.ok(LJUSSATTNING[id], id + ' finns i tabellen');
}
const skolGrad = ljussattning('skolgard');
assert.ok(Math.abs(exponering(.95, skolGrad) - .95 * skolGrad.exp) < 1e-12);
assert.ok(Math.abs(miljostyrka(.68, skolGrad) - .68 * skolGrad.miljo) < 1e-12);
const sk = skuggkvalitet(false), sm = skuggkvalitet(true);
assert.equal(sk.karta, 2048); assert.ok(sk.karta > sm.karta); assert.ok(sk.radie > 2.5); assert.ok(sk.vanster < -13 && sk.hoger > 13, 'skuggkameran täcker den bredare vyn');
assert.equal(skuggkvalitet(false, 'prestanda').karta, 1024); assert.equal(skuggkvalitet(false, 'balanserad').karta, 1536);

// Grafikkvalitet: varje profil skalar upplösning, glöd, partiklar och skuggor
assert.deepEqual(KVALITETER, ['hog', 'balanserad', 'prestanda']);
assert.equal(nastKvalitet('hog'), 'balanserad'); assert.equal(nastKvalitet('balanserad'), 'prestanda'); assert.equal(nastKvalitet('prestanda'), 'hog'); assert.equal(nastKvalitet('okand'), 'hog');
assert.ok(GRAFIKPROFILER.hog.budget > GRAFIKPROFILER.balanserad.budget && GRAFIKPROFILER.balanserad.budget > GRAFIKPROFILER.prestanda.budget);
assert.ok(GRAFIKPROFILER.hog.glod > GRAFIKPROFILER.balanserad.glod && GRAFIKPROFILER.balanserad.glod > GRAFIKPROFILER.prestanda.glod);
assert.ok(GRAFIKPROFILER.hog.partiklar > GRAFIKPROFILER.prestanda.partiklar);
assert.equal(grafikprofil('okand').namn, 'Hög'); assert.equal(partikelantal(70, GRAFIKPROFILER.hog), 84); assert.equal(partikelantal(70, GRAFIKPROFILER.prestanda), 39);

// Skolgårdens evenemang
{
const sk = nySkolgard();
for (let i = 0; i < 8; i++) { const r = hageKliva(sk, i); assert.equal(r.typ, 'steg'); assert.equal(r.antal, i + 1); }
assert.equal(sk.hage.klar, false);
assert.deepEqual(hageKliva(sk, 8), { typ: 'klar', antal: 9, poang: 300 }); assert.equal(sk.hage.klar, true); assert.equal(hageKliva(sk, 0), null, 'hopphagen belönas bara en gång per varv');
const sk2 = nySkolgard(); assert.equal(hageKliva(sk2, 2), null, 'att hoppa över en ruta Bryter serien'); assert.equal(sk2.hage.nasta, 0);
assert.equal(hageKliva(sk2, 0).antal, 1); assert.equal(hageKliva(sk2, 1).antal, 2); assert.equal(hageKliva(sk2, 0), null, 'bakåt mot redan besökta rutor straffar inte'); assert.equal(sk2.hage.nasta, 2);
assert.equal(studsPunkt(2), 0); assert.equal(studsPunkt(3), 150); assert.equal(studsPunkt(4), 200);
const a = {}, b = {}; assert.equal(studsLand(sk, a).poang, 0); assert.equal(studsLand(sk, a), null, 'samma studsmatta räknas inte två gånger i samma luftfärd'); assert.equal(studsLand(sk, b).poang, 0); assert.equal(sk.studs.kedja, 2); assert.equal(studsLand(sk, {}).poang, 150); studsNer(sk); assert.equal(sk.studs.kedja, 0); assert.equal(studsLand(sk, a).antal, 1);
assert.equal(skolgardsEnergi({ lage: 'start' }), 0); assert.equal(skolgardsEnergi({ lage: 'spel', pausad: true, hastighet: 7, x: 200 }), 0);
const lugnE = skolgardsEnergi({ lage: 'spel', hastighet: 0, mark: true, x: 5 }), springE = skolgardsEnergi({ lage: 'spel', hastighet: 7.7, mark: true, x: 60 }), rushE = skolgardsEnergi({ lage: 'spel', hastighet: 7.7, mark: false, kombo: 5, x: 190 });
assert.ok(lugnE < .1 && springE > .3 && rushE > .9, 'mer fart, luft, kombo och klockrusning ska tända fler musik- och hejdlager'); assert.ok(Math.abs(rushE - 1) < 1e-9);
}

// Klättereken: verklig klättring upp/ned, mantling till grenen, utkast och mjukt hopp ner
{
  const bas = .5, topp = bas + 6.25, dt = 1 / 60, händelser = [];
  const gren = { x0: 39.25, x1: 41.52 };
  const träd = { x: 40.2, bas, topp };
  gren.yAt = () => topp; gren.typ = 'gren'; träd.platta = gren;
  const mark = () => bas, bana = { mark, tunnel: { x0: 78, x1: 85, h: 1.3 }, plattor: [gren], vatten: [], hot: [], stjärnor: [], minX: -10, maxX: 100, klattra: [träd] };
  const h = { dt, hopp(s) { händelser.push('hopp'); }, land() {}, studs() {}, broms() {}, steg() {}, dopp() {}, slag() {}, plask() {}, flyg() {}, grepp() { händelser.push('grepp'); }, topp() { händelser.push('topp'); }, klattraNer() { händelser.push('ner'); } };
  for (const vem of ['alma', 'luna']) {
    const S = new Spelare(bana, h); S.vem = vem; S.x = träd.x - .52; S.y = bas; S.mark = true; S.vx = 7;
    händelser.length = 0; S.steg1(dt, 1); assert.equal(S.klattra, true, vem + ' kan gripa stammen'); assert.equal(S.klattraSida, 1); assert.equal(S.klattraTrad, träd); assert.ok(Math.abs(S.x - (träd.x - .28)) < 1e-9); assert.deepEqual(händelser, ['grepp']); assert.ok(KAN[vem].max > 0);
    const y0 = S.y; for (let i = 0; i < 30; i++) S.steg1(dt, 1); assert.ok(S.klattra && S.y > y0 + 1.0, 'att hålla in mot trädet klättrar uppåt'); assert.equal(S.vy, 0);
    for (let i = 0; i < 190 && S.klattra; i++) S.steg1(dt, 1); assert.equal(S.klattra, false); assert.equal(S.mark, true); assert.equal(S.p, gren); assert.equal(S.y, topp); assert.equal(S.x, träd.x + .56); assert.ok(händelser.includes('topp'));
    S.steg1(dt, 0); S.vx = KAN[vem].max; S.tryck(); S.steg1(dt, 1); assert.equal(S.treHopp, 1, 'hopp från grenen ger grenhoppskänsla'); assert.ok(S.vx > KAN[vem].max, 'grenen ger extra skjuts framåt'); assert.ok(S.vy > KAN[vem].hopp, 'grenen ger lite högre studs'); assert.equal(S.klattra, false);
  }
  const S = new Spelare(bana, h); händelser.length = 0; S.x = träd.x + .5; S.y = bas + 1.9; S.mark = false; S.dir = -1; S.vx = -4; S.steg1(dt, -1); assert.equal(S.klattra, true); assert.equal(S.klattraSida, -1, 'man kan gripa från båda håll'); assert.ok(Math.abs(S.x - (träd.x + .28)) < 1e-9);
  S.tryck(); händelser.length = 0; S.steg1(dt, 0); assert.equal(S.klattra, false); assert.equal(S.treHopp, 1); assert.ok(S.vx > 4.9, 'avstamp kastar ut från stammen'); assert.ok(S.vy > 10); assert.deepEqual(händelser, ['hopp']); assert.ok(S.klattraSparr > 0);
  const N = new Spelare(bana, h); händelser.length = 0; N.x = träd.x - .5; N.y = bas + 1.2; N.mark = false; N.steg1(dt, 1); assert.equal(N.klattra, true); händelser.length = 0; for (let i = 0; i < 240 && N.klattra; i++) N.steg1(dt, -1); assert.equal(N.klattra, false); assert.equal(N.mark, true); assert.equal(N.p, null); assert.equal(N.y, bas); assert.ok(N.x < träd.x, 'nedklättring lämnar tillbaka på samma sida'); assert.deepEqual(händelser, ['ner']);
  const pose = klattraPose(true, .25, 2.75); assert.ok(pose.length > 0 && pose.every(Number.isFinite), 'klätterposen ska vara giltig för båda systrarna');
}

console.log('OK: inställningar, resultat, medaljer, tips, ljud, kamera, ljus, grafik, Skolgårdens evenemang och klättereken');
