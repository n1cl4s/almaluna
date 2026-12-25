// Kör ett av proven i en riktig webbläsare:  node test/kor.mjs robot [bana]   (kräver playwright; CHROME=sökväg vid behov)
// NIVA=av|latt|full väljer bildkvalitet, annars bestämmer spelet själv
import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { createRequire } from 'module';
const [namn, bana = 'skolgard'] = process.argv.slice(2), HAR = path.dirname(fileURLToPath(import.meta.url)), krav = createRequire(import.meta.url), { chromium } = krav(process.env.PLAYWRIGHT || 'playwright');
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 960, height: 540 } }); let fel = 0;
p.on('pageerror', e => { fel++; console.log('FEL', e.message.slice(0, 300)); }); p.on('console', m => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) { fel++; console.log('FEL', m.text().slice(0, 300)); } });
// robotarna kan inte systerportar: byt till rätt syster strax innan (provet `krav` provar portarna på riktigt)
if (namn !== 'krav') await p.addInitScript(() => { let v; Object.defineProperty(window, 'SPEL', { configurable: true, get: () => v, set: q => { v = q; const kor = q.kor; q.kor = (s, fn) => kor.call(q, s, t => { const n = q.bana.portar?.find(o => !o.klar && o.x > q.S.x - .5); if (n && n.x - q.S.x < 2.5) q.S.vem = n.vem; return fn?.(t); }); } }); });
await p.goto(pathToFileURL(path.join(HAR, '../index.html')).href + (process.env.NIVA ? '?film=' + process.env.NIVA : '') + '#' + bana); const vila = ms => new Promise(r => setTimeout(r, ms));
try { const ut = await (await import(pathToFileURL(path.join(HAR, namn + '.mjs')).href)).default({ p, b, vila }); if (ut !== undefined) console.log(typeof ut === 'string' ? ut : JSON.stringify(ut, null, 1)); } catch (e) { fel++; console.log('FEL', e.message.slice(0, 400)); }
console.log(namn, fel ? `${fel} fel` : 'inga fel'); await b.close(); process.exit(fel ? 1 : 0);
