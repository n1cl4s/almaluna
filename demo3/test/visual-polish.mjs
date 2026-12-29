import path from 'path';
import fs from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';

export default async ({ p, vila }) => {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const game = pathToFileURL(path.resolve(here, '../index.html')).href;
  const out = path.resolve(here, 'artifacts/visual-polish');
  fs.mkdirSync(out, { recursive: true });
  const levels = ['skolgard', 'emporia', 'lysskog', 'molnriket', 'godisbutik', 'hemresan'];
  const report = [];

  for (const id of levels) {
    await p.goto('about:blank');
    await p.goto(game + '#' + id, { waitUntil: 'load', timeout: 90000 });
    await p.waitForFunction('window.SPEL && window.SPEL.S && typeof window.SPEL.borja === "function"', null, { timeout: 90000 });
    await p.evaluate(() => { SPEL.borja(); });
    await vila(1600);

    const state = await p.evaluate(() => {
      const canvas = document.querySelector('canvas');
      const s = window.SPEL?.S;
      return {
        canvas: !!canvas,
        canvasWidth: canvas?.width || 0,
        canvasHeight: canvas?.height || 0,
        playerFinite: !!s && Number.isFinite(s.x) && Number.isFinite(s.y),
        playerX: s?.x ?? null,
        playerY: s?.y ?? null,
        webgl: !!canvas?.getContext('webgl2') || !!canvas?.getContext('webgl')
      };
    });
    if (!state.canvas || !state.playerFinite || !state.canvasWidth || !state.canvasHeight) {
      throw new Error(id + ': canvas/player state invalid: ' + JSON.stringify(state));
    }
    await p.screenshot({ path: path.join(out, id + '.png') });
    report.push({ level: id, ...state });
    console.log('VISUAL', JSON.stringify(report[report.length - 1]));
  }
  return { levels: report, screenshots: out };
};
