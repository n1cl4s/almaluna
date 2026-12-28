// Pekskärmstest: verifiera spelets riktiga pekstyrning i stående och liggande mobilvy.
// Spelet använder ligg.html som mobilram. En liten localhost-server behövs för att efterlikna GitHub Pages-routing.
import path from 'node:path';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export default async ({ p, b, vila }) => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.webmanifest':'application/manifest+json', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.mp4':'video/mp4' };
  const server = createServer(async (req, res) => {
    try {
      let file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
      if (!file.startsWith(root + path.sep) && file !== root) { res.writeHead(403); return res.end('Forbidden'); }
      if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
      const data = await readFile(file);
      res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control':'no-store' }); res.end(data);
    } catch { res.writeHead(404); res.end('Not found'); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const url = base + '/index.html?film=latt#skolgard';
  const resultat = [];
  try {
    for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
      const c = await b.newContext({ viewport, hasTouch: true, isMobile: true });
      const q = await c.newPage();
      q.setDefaultTimeout(10000);
      await q.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await q.waitForSelector('iframe[title="Alma & Luna"]', { state: 'attached', timeout: 10000 });
      let game;
      for (let i = 0; i < 40; i++) {
        game = q.frames().find(f => f !== q.mainFrame());
        if (game) {
          const ready = await game.evaluate(() => !!window.SPEL && typeof SPEL.borja === 'function' && !!document.getElementById('v')).catch(() => false);
          if (ready) break;
        }
        await vila(250);
      }
      if (!game) throw new Error('Spelets iframe laddades inte i mobilvy: ' + JSON.stringify({ viewport, frames: q.frames().map(f => f.url()) }));
      const ready = await game.evaluate(() => ({ url: location.href, keys: Object.keys(window.SPEL || {}), kor: typeof window.SPEL?.kor, canvas: !!document.getElementById('v') }));
      if (ready.kor !== 'function' || !ready.canvas) throw new Error('Spelet blev inte redo i mobilramen: ' + JSON.stringify({ viewport, ready }));
      await game.evaluate(() => SPEL.borja());
      await game.waitForFunction('SPEL.lage === "spel"', null, { timeout: 10000 });
      const r = await game.evaluate(() => {
        const e = document.getElementById('v'), b = e.getBoundingClientRect();
        return { x: b.left + b.width * .78, y: b.top + b.height * .5, mid: b.left + b.width / 2 };
      });
      const pointer = (type, x, y) => game.evaluate(([type, x, y]) => {
        const e = document.getElementById('v');
        e.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 31, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y }));
      }, [type, x, y]);
      await pointer('pointerdown', r.x, r.y);
      await game.waitForFunction('document.getElementById("kh").classList.contains("ner") && SPEL.ned.h === 1', null, { timeout: 3000 });
      await vila(350);
      const hold = await game.evaluate(() => ({ h: SPEL.ned.h, v: SPEL.ned.v }));
      await pointer('pointermove', r.mid - 55, r.y);
      await game.waitForFunction('document.getElementById("kv").classList.contains("ner") && SPEL.ned.v === 1', null, { timeout: 3000 });
      const turn = await game.evaluate(() => ({ h: SPEL.ned.h, v: SPEL.ned.v }));
      await game.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 31, pointerType: 'touch', clientX: 100, clientY: 100 })));
      await game.waitForFunction('SPEL.ned.h === 0 && SPEL.ned.v === 0', null, { timeout: 3000 });
      const release = await game.evaluate(() => ({ h: SPEL.ned.h, v: SPEL.ned.v }));
      const hb = await game.locator('#hb').boundingBox();
      if (!hb || hb.width < 10 || hb.height < 10) throw new Error('Hoppa-knappen saknas eller är för liten i viewport ' + JSON.stringify(viewport));
      await game.evaluate(([x, y]) => document.getElementById('hb').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 44, pointerType: 'touch', clientX: x, clientY: y })), [hb.x + hb.width / 2, hb.y + hb.height / 2]);
      const jump = await game.evaluate(() => ({ pressed: document.getElementById('hb').classList.contains('ner') }));
      await game.evaluate(() => document.getElementById('hb').dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 44, pointerType: 'touch' })));
      if (hold.h !== 1 || turn.v !== 1 || release.h !== 0 || release.v !== 0) throw new Error('Pekstyrning misslyckades: ' + JSON.stringify({ viewport, hold, turn, release }));
      if (!jump.pressed) throw new Error('Hoppa-knappen tog inte emot pektryck: ' + JSON.stringify({ viewport, jump }));
      resultat.push({ viewport, hold, turn, release, jump, status: 'touch OK' });
      await c.close();
    }
    return resultat;
  } finally { await new Promise(resolve => server.close(resolve)); }
};
