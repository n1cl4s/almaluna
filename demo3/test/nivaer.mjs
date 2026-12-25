// Bilder på varje tema i alla fyra kvaliteterna, och ett minnesprov över två kapitelbyten:  node test/kor.mjs nivaer
// Bilderna hamnar i bilder/. Ett fel i ett ljusprogram syns som en FEL-rad och fäller provet.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const UT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../bilder');
const VYER = [['skolgard', 2], ['skatepark', 30], ['emporia', 30], ['cykel', 40], ['xzone', 20], ['godis', 20], ['choklad', 20], ['glass', 20], ['lysskog', 20], ['lysskog', 300], ['lysskog', 700], ['mansjo', 8], ['mansjo', 120, -6], ['klockgrotta', 20], ['molnriket', 11], ['svamptrippen', 20], ['konsert', 20], ['skuggstaden', 20]];
export default async ({ p }) => {
  fs.mkdirSync(UT, { recursive: true }); const url = p.url().split('#')[0].split('?')[0], ut = [];
  const ladda = async (niva, id) => { await p.goto('about:blank'); await p.goto(`${url}?film=${niva}#${id}`); await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 }); await p.evaluate(() => { SPEL.hand = true; SPEL.R.debug.checkShaderErrors = true; if (SPEL.lage !== 'spel') SPEL.borja(); }); };
  for (const niva of ['av', 'latt', 'mellan', 'full']) for (const [id, x, y] of VYER) {
    await ladda(niva, id); const nu = await p.evaluate(([x, y]) => { SPEL.flytta(x, y); SPEL.S.vy = 0; SPEL.kor(.5); SPEL.bild(); return SPEL.kvalitet.niva; }, [x, y]); if (nu !== niva) throw new Error(`${id}: bad om ${niva}, fick ${nu}`);
    await p.waitForTimeout(150); await p.evaluate(() => SPEL.bild()); await p.screenshot({ path: path.join(UT, `niva_${id}_${x}_${niva}.jpg`), type: 'jpeg', quality: 88 });
  }
  for (const niva of ['latt', 'full']) {
    await ladda(niva, 'lysskog'); const m = await p.evaluate(() => { const G = SPEL, rad = []; const matt = () => { for (const x of [5, 60, 200]) { G.flytta(x); G.S.vy = 0; G.kor(.1); G.bild(); } rad.push({ bana: G.BAN.id, ...G.R.info.memory }); }; matt(); for (let i = 0; i < 2; i++) { G.kapitel(); matt(); } return rad; });
    ut.push(`minne ${niva}: ${m.map(q => `${q.bana} ${q.geometries} former, ${q.textures} bilder`).join(' → ')}`); if (m[2].textures > m[0].textures * 1.5 || m[2].geometries > m[0].geometries * 1.5) throw new Error('minnet växer: ' + ut.at(-1));
  }
  return ut.join('\n');
};
