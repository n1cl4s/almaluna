// node test/foto.mjs <html> <jobb.mjs> [mobil]   – jobbet får { p, snap, vila }
import { createRequire } from 'module'; import path from 'path'; import os from 'os'; import fs from 'fs'; import { pathToFileURL } from 'url';
const { chromium } = createRequire(path.join(os.homedir(), 'node_modules/'))('playwright'); const [, , fil, jobb, lage] = process.argv;
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage(lage === 'mobil' ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 720 } });
p.on('pageerror', e => (process.exitCode = 1) && console.log('FEL', e.stack?.slice(0, 900))); p.on('console', m => ['error', 'warning'].includes(m.type()) && console.log('KONSOL', m.text().slice(0, 1800)));
const t = setTimeout(() => { console.log('TIDEN SLUT'); process.exit(1); }, +process.env.TID || 110000); await p.goto(pathToFileURL(path.resolve(fil)).href); fs.mkdirSync('bilder', { recursive: true });
try { await (await import(pathToFileURL(path.resolve(jobb)).href)).default({ p, snap: n => p.screenshot({ path: `bilder/${n}.jpg`, type: 'jpeg', quality: 88, timeout: 30000 }), vila: ms => p.waitForTimeout(ms) }); } catch (e) { process.exitCode = 1; console.log('JOBBFEL', e.message.slice(0, 900)); } clearTimeout(t); await b.close();
