const fs = require('fs'), vm = require('vm');
const s = fs.readFileSync(process.argv[2], 'utf8');
const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g; let m, i = 0, bad = 0;
while ((m = re.exec(s))) { i++; try { new vm.Script(m[1]); } catch (e) { bad++; console.error('script', i, e.message); } }
console.log('scripts', i, 'errors', bad, 'size', s.length);
