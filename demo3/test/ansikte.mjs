// Närbilder på systrarnas ansikten rakt framifrån, snett från sidan och på spelavstånd.   UT=/tmp/w/fore node test/kor.mjs ansikte skolgard
import { mkdirSync } from 'node:fs';
export default async ({ p }) => { const ut = process.env.UT || '/tmp/w/ansikte'; mkdirSync(ut, { recursive: true }); await p.waitForFunction('window.SPEL&&SPEL.S', null, { timeout: 90000 }); await p.setViewportSize({ width: 844, height: 390 });
  await p.evaluate(() => { const G = SPEL; G.hand = true; if (G.lage !== 'spel') G.borja(); G.kor(1.5); document.querySelectorAll('.start,#start').forEach(e => e.remove()); });
  for (const q of ['alma', 'luna']) for (const [n, vinkel, d] of [['fram', 0, 1.0], ['sida', .6, 1.0], ['langt', 0, 6]]) {
    await p.evaluate(([q, vinkel, d]) => { const G = SPEL, f = G.FL[q], c = G.cam, m = f.bones[f.B.head].matrixWorld.elements; f.syns(true); for (const o of ['alma', 'luna']) if (o !== q) G.FL[o].syns(false); f.uOga.value.set(0, 0, 1, 0); f.uMun.value.set(1, 0, 1, 0);
      const a = Math.atan2(m[8], m[10]) + vinkel, y = m[13] + .13; c.position.set(m[12] + Math.sin(a) * d, y, m[14] + Math.cos(a) * d); c.lookAt(m[12], y, m[14]); c.updateMatrixWorld(); G.bild(); }, [q, vinkel, d]);
    await p.screenshot({ path: `${ut}/${q}-${n}.png` }); }
  return ut; };
