// Bygger spelet.   node verktyg/bygg.js [studio|web]
// Standard: index.html, hela spelet i en fil utan nät.
// web: web/index.html + web/assets/*, cachevänliga externa filer för snabbare start och återbesök.
import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import zlib from 'zlib'; import { fileURLToPath } from 'url'; import { buildSync } from 'esbuild';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), lage = process.argv[2] || 'inline', st = lage === 'studio', web = lage === 'web';
if (!['inline', 'studio', 'web'].includes(lage)) throw new Error('Okänt byggläge: ' + lage);
const gemensamt = { bundle: true, minify: true, format: 'esm', target: 'safari16', define: { __FIGURER_EXTERN__: web ? 'true' : 'false' }, logLevel: 'warning' };
const skriv = (fil, data) => { fs.mkdirSync(path.dirname(fil), { recursive: true }); fs.writeFileSync(fil, data); };
const kB = n => Math.round(n / 1024) + ' kB';

if (web) {
  const ut = path.join(R, 'web'), start = fs.readFileSync(path.join(R, 'src/start.webp')), startHash = crypto.createHash('sha256').update(start).digest('hex').slice(0, 10), startNamn = `start-${startHash}.webp`;
  fs.rmSync(ut, { recursive: true, force: true });
  const r = buildSync({ ...gemensamt, entryPoints: [path.join(R, 'src/start.js')], outdir: path.join(ut, 'assets'), entryNames: 'spel', assetNames: '[name]-[hash]', write: false, loader: { '.bin': 'file' } });
  let jsNamn = '', binNamn = '';
  for (const f of r.outputFiles) {
    const rel = path.relative(ut, f.path).replaceAll('\\', '/'); if (rel.startsWith('..') || path.isAbsolute(rel)) throw new Error('Ogiltig utfil: ' + f.path);
    skriv(f.path, f.contents); if (rel.endsWith('.js')) jsNamn = rel; if (/figurer-.*\.bin$/.test(rel)) binNamn = rel;
  }
  if (!jsNamn || !binNamn) throw new Error('Bygget saknar spel.js eller figurer.bin');
  skriv(path.join(ut, 'assets', startNamn), start);
  const förhand = `<link rel="modulepreload" href="${jsNamn}"><link rel="preload" as="fetch" href="${binNamn}" crossorigin="anonymous">`;
  let sida = fs.readFileSync(path.join(R, 'src/sida.html'), 'utf8').replace('/*STARTBILD*/', () => `assets/${startNamn}`);
  sida = sida.replace('</head>', () => förhand + '</head>').replace('<script type="module">/*SPELET*/</script>', () => `<script type="module" src="${jsNamn}"></script>`);
  skriv(path.join(ut, 'index.html'), sida);
  const js = r.outputFiles.find(f => f.path.endsWith('.js')).contents, html = Buffer.from(sida), transfer = zlib.gzipSync(html, { level: 9 }).length + zlib.gzipSync(js, { level: 9 }).length + start.length + fs.statSync(path.join(ut, binNamn)).size;
  console.log(`web/index.html ${kB(html.length)} (${kB(zlib.gzipSync(html, { level: 9 }).length)} gzip), ${jsNamn} ${kB(js.length)} (${kB(zlib.gzipSync(js, { level: 9 }).length)} gzip), ${binNamn} ${kB(fs.statSync(path.join(ut, binNamn)).size)}, ${startNamn} ${kB(start.length)}`);
  console.log(`Webbversionen: ${kB(html.length + js.length + start.length + fs.statSync(path.join(ut, binNamn)).size)} rå, högst ${kB(transfer)} över nätet vid första besöket.`);
} else {
  const r = buildSync({ ...gemensamt, entryPoints: [path.join(R, st ? 'src/studio.js' : 'src/start.js')], write: false, loader: { '.bin': 'binary' } });
  const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script'), ut = st ? path.join(R, 'bilder/studio.html') : path.join(R, 'index.html');
  const sida = st ? '<!DOCTYPE html><meta charset=utf-8><style>body{margin:0}</style><script type=module>/*SPELET*/</script>' : fs.readFileSync(path.join(R, 'src/sida.html'), 'utf8');
  const slut = sida.replace('/*STARTBILD*/', () => 'data:image/webp;base64,' + fs.readFileSync(path.join(R, 'src/start.webp')).toString('base64')).replace('/*SPELET*/', () => js);
  skriv(ut, slut); console.log(path.basename(ut), kB(Buffer.byteLength(slut)), `(${kB(zlib.gzipSync(Buffer.from(slut), { level: 9 }).length)} gzip)`);
}
