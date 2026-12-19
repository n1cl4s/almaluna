// Bygger varld/index.html (en enda fil, fungerar utan nät).   node verktyg/bygg.js [figurer_ra.json]
// Ges rådatan från exportera.js packas figurerna om till src/figurer.bin.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), zlib = require('zlib');
if (process.argv[2]) {
  const j = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), bufs = []; let off = 0;
  const add = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - b.length % 4) % 4, o = off; bufs.push(b, Buffer.alloc(pad)); off += b.length + pad; return [o, a.length]; };
  const geoms = j.geoms.map(g => { const m = Math.max(...g.p.map(Math.abs)) || 1, s = m / 32000; return { s, p: add(Int16Array.from(g.p, v => Math.round(v / s))), n: add(Int8Array.from(g.n, v => Math.round(v * 127))), u: add(Int16Array.from(g.u, v => Math.round(v * 8000))), c: g.c ? add(Uint8Array.from(g.c, v => Math.max(0, Math.min(255, Math.round(v * 255))))) : 0, i: add(Uint16Array.from(g.i)) }; });
  const figurer = {}; for (const k in j.figurer) { const f = j.figurer[k], clips = {}; for (const c in f.clips) { const fr = f.clips[c], a = new Int16Array(fr.length * f.parts.length * 12); let q = 0; for (const M of fr) for (const m of M) for (const e of [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14]) a[q++] = Math.max(-32767, Math.min(32767, Math.round(m[e] * 400))); clips[c] = [fr.length, ...add(a)]; } figurer[k] = { parts: f.parts, clips, size: f.size || 1 }; }
  const head = Buffer.from(JSON.stringify({ geoms, figurer, texs: j.texs })), hp = Buffer.concat([head, Buffer.alloc((4 - head.length % 4) % 4, 32)]), l = Buffer.alloc(4); l.writeUInt32LE(hp.length);
  const all = Buffer.concat([l, hp, ...bufs]); fs.writeFileSync(path.join(R, 'src/figurer.bin'), zlib.deflateRawSync(all, { level: 9 })); console.log('figurer', Math.round(all.length / 1024), 'kB ->', Math.round(fs.statSync(path.join(R, 'src/figurer.bin')).size / 1024), 'kB');
}
const NM = process.env.NM || path.join(R, 'node_modules'), es = require(path.join(NM, 'esbuild'));
const r = es.buildSync({ entryPoints: [path.join(R, 'src/main.js')], bundle: true, minify: true, format: 'iife', write: false, target: 'safari15', loader: { '.bin': 'base64' }, nodePaths: [NM], logLevel: 'warning' });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
fs.writeFileSync(path.join(R, 'index.html'), fs.readFileSync(path.join(R, 'src/sida.html'), 'utf8').replace('/*SPELET*/', () => js)); console.log('index.html', Math.round(fs.statSync(path.join(R, 'index.html')).size / 1024), 'kB');
