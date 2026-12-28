// Kör ett av proven i en riktig webbläsare: node test/kor.mjs robot [bana] (kräver playwright; CHROME=sökväg vid behov)
// NIVA=av|latt|full väljer bildkvalitet, annars bestämmer spelet själv.
import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { createRequire } from 'module';
import { createServer } from 'http'; import { readFile, stat } from 'fs/promises';
const [namn, bana = 'skolgard'] = process.argv.slice(2), HAR = path.dirname(fileURLToPath(import.meta.url)), krav = createRequire(import.meta.url), { chromium } = krav(process.env.PLAYWRIGHT || 'playwright');
const root = path.resolve(HAR, '..');
const typer = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.webmanifest':'application/manifest+json', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.mp4':'video/mp4', '.woff2':'font/woff2' };
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    let file = path.resolve(root, '.' + pathname);
    if (!file.startsWith(root + path.sep) && file !== root) { res.writeHead(403); return res.end('Forbidden'); }
    let info = await stat(file);
    if (info.isDirectory()) file = path.join(file, 'index.html');
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': typer[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control':'no-store' }); res.end(data);
  } catch { res.writeHead(404); res.end('Not found'); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const address = server.address(), base = 'http://127.0.0.1:' + address.port;
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 960, height: 540 } }); let fel = 0;
p.on('pageerror', e => { fel++; console.log('FEL', e.message.slice(0, 300)); }); p.on('console', m => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) { fel++; console.log('FEL', m.text().slice(0, 300)); } });
const start = namn === 'mobilinteraktion' ? base + '/index.html' : pathToFileURL(path.join(HAR, '../index.html')).href;
await p.goto(start + (process.env.NIVA ? '?film=' + process.env.NIVA : '') + '#' + bana); const vila = ms => new Promise(r => setTimeout(r, ms));
try { const ut = await (await import(new URL(namn + '.mjs', 'file://' + HAR + '/').href)).default({ p, b, vila }); if (ut !== undefined) console.log(typeof ut === 'string' ? ut : JSON.stringify(ut, null, 1)); } catch (e) { fel++; console.log('FEL', e.message.slice(0, 4000)); }
console.log(namn, fel ? `${fel} fel` : 'inga fel'); await b.close(); await new Promise(resolve => server.close(resolve)); process.exit(fel ? 1 : 0);
