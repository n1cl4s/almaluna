// Bygger legends/index.html – en enda fil som fungerar utan nät.   node verktyg/bygg.js [studio]
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { buildSync } from 'esbuild';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), st = process.argv[2] === 'studio';
const r = buildSync({ entryPoints: [path.join(R, st ? 'src/studio.js' : 'src/start.js')], bundle: true, minify: true, format: 'esm', write: false, target: 'safari16', loader: { '.bin': 'binary' }, logLevel: 'warning' });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script'), ut = st ? path.join(R, 'bilder/studio.html') : path.join(R, 'index.html'); fs.mkdirSync(path.dirname(ut), { recursive: true });
const sida = st ? '<!DOCTYPE html><meta charset=utf-8><style>body{margin:0}</style><script type=module>/*SPELET*/</script>' : fs.readFileSync(path.join(R, 'src/sida.html'), 'utf8');
const bild = f => () => 'data:image/webp;base64,' + fs.readFileSync(path.join(R, 'src', f)).toString('base64');
fs.writeFileSync(ut, sida.replace('/*STARTBILD*/', bild('start.webp')).replace('/*LOGGA*/', bild('logga.webp')).replace('/*SPELET*/', () => js)); console.log(path.basename(ut), Math.round(fs.statSync(ut).size / 1024), 'kB');
