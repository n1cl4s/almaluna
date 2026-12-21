// Bygger demo2/index.html: en enda fil som fungerar utan nät.   node verktyg/bygg.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const es = require(path.join(R, 'node_modules', 'esbuild'));
const r = es.buildSync({ entryPoints: [path.join(R, 'src/main.js')], bundle: true, minify: true, format: 'iife', write: false, target: 'safari15', logLevel: 'warning' });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
fs.writeFileSync(path.join(R, 'index.html'), fs.readFileSync(path.join(R, 'src/sida.html'), 'utf8').replace('/*SPELET*/', () => js));
console.log('index.html', Math.round(fs.statSync(path.join(R, 'index.html')).size / 1024), 'kB');
