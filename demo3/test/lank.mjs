// Utmaningen: ett varv packas i en länk och kommer tillbaka på nästan samma väg, och spöket ur länken springer
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
export default async ({ p }) => {
  const kod = fs.readFileSync(new URL('../src/utmaning.js', import.meta.url), 'utf8'), f = '/tmp/utmaning-prov.mjs'; fs.writeFileSync(f, kod); const { packaLank, packaUppLank } = await import(pathToFileURL(path.resolve(f)));
  const d = []; for (let i = 0; i < 1500; i++) d.push(Math.round(i * .7 * 20), Math.round(Math.abs(Math.sin(i / 7)) * 60), i % 20 < 10 ? 1 : 4); const varv = { tid: 150.37, luna: 1, d: new Int16Array(d) }, s = packaLank(varv), r = packaUppLank(s);
  let fel = 0; for (let i = 0; i < r.d.length; i += 3) fel = Math.max(fel, Math.abs(r.d[i] - d[i]), Math.abs(r.d[i + 1] - d[i + 1])); console.log('tecken', s.length, 'tid', r.tid, 'luna', r.luna, 'största fel m', fel / 20, 'lägen', r.d.length / 3);
  const u = new URL(p.url()); await p.goto(u.origin === 'null' ? u.href.split(/[?#]/)[0] + '?u=godis.' + s : u.origin + u.pathname + '?u=godis.' + s); await p.waitForFunction('window.SPEL&&SPEL.S', null, { timeout: 90000 });
  return p.evaluate(() => { if (SPEL.lage === 'start') SPEL.borja(); SPEL.kor(2); const t = SPEL.SPK.kompis; SPEL.kor(3); SPEL.bild(); return { adress: location.hash, sok: location.search, bana: SPEL.BAN.id, kompisen: t, spok: SPEL.SPK.har, syns: SPEL.SPK.figur?.mesh.visible, x: SPEL.SPK.figur?.pos.x }; });
};
