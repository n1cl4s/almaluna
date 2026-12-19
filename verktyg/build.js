// node pwa/build.js <skolgarden.html> <utmapp>
const fs = require('fs'), path = require('path'); const [,, SRC, OUT] = process.argv; let s = fs.readFileSync(SRC, 'utf8');
function rep(a, b) { const n = s.split(a).length - 1; if (n !== 1) throw new Error('träffar ' + n + ': ' + a.slice(0, 90)); s = s.replace(a, () => b); }
s = s.replace(/<meta name="claude:search"[^>]*>\n?/, '');
rep('<title>Alma &amp; Luna</title>', '<title>Alma &amp; Luna</title>\n<meta name="robots" content="noindex,nofollow">\n<meta name="apple-mobile-web-app-title" content="Alma &amp; Luna">\n<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="ikon-180.png"><link rel="icon" href="ikon-192.png">');
rep("else tell('iPhone: Dela → Lägg till på hemskärmen ger helskärm', 5000);", "else if (window.visaInstall) window.visaInstall();\n    else tell('iPhone: Dela → Lägg till på hemskärmen ger helskärm', 5000);");
const k = s.lastIndexOf('</body>'); if (k < 0) throw new Error('body'); s = s.slice(0, k) + fs.readFileSync(path.join(__dirname, 'install.html'), 'utf8') + s.slice(k);
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, 'index.html'), s);
const v = require('crypto').createHash('sha256').update(s).digest('hex').slice(0, 10);
fs.writeFileSync(path.join(OUT, 'sw.js'), fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8').replace('__V__', v));
fs.copyFileSync(path.join(__dirname, 'manifest.webmanifest'), path.join(OUT, 'manifest.webmanifest'));
for (const n of [180, 192, 512]) { const f = path.join(__dirname, `ikon-${n}.png`); if (fs.existsSync(f)) fs.copyFileSync(f, path.join(OUT, `ikon-${n}.png`)); }
const prototype3d = path.join(__dirname, '..', 'kristalloarna-3d.html');
if (fs.existsSync(prototype3d)) fs.copyFileSync(prototype3d, path.join(OUT, 'kristalloarna-3d.html'));
console.log('klart', v, fs.readdirSync(OUT).join(' '));
