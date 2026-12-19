// node foto.js <html> <mobil|dator> jobb.js   — jobb får {ev, snap, zz, C}
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const [,, FILE, LAGE, JOBB] = process.argv, prof = fs.mkdtempSync(path.join(os.tmpdir(), 'v3-')), port = 8785;
const srv = http.createServer((q, r) => { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end(fs.readFileSync(FILE)); }).listen(port, '127.0.0.1');
const br = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--remote-debugging-port=9345', '--user-data-dir=' + prof, '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--window-size=1280,800', 'about:blank'], { stdio: 'ignore' });
const zz = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let t; for (let i = 0; i < 40 && !t; i++) { await zz(400); try { t = (await (await fetch('http://127.0.0.1:9345/json')).json()).find(x => x.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const w = {}, sett = new Set();
  const logg = s => { s = s.slice(0, 1500); if (!sett.has(s)) { sett.add(s); console.log(s); } };
  ws.onmessage = m => { const d = JSON.parse(m.data); if (w[d.id]) w[d.id](d.result || d.error); if (d.method === 'Runtime.exceptionThrown') logg('UNDANTAG ' + JSON.stringify(d.params.exceptionDetails.exception && d.params.exceptionDetails.exception.description || d.params.exceptionDetails)); if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) logg('KONSOL ' + d.params.args.map(a => a.description || a.value).join(' ')); };
  const C = (method, params = {}) => new Promise(r => { w[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  const ev = async e => { const r = await C('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) console.log('EVALFEL', (r.exceptionDetails.exception || {}).description); return r.result && r.result.value; };
  const snap = async n => fs.writeFileSync('bilder/' + n + '.jpg', Buffer.from((await C('Page.captureScreenshot', { format: 'jpeg', quality: 86 })).data, 'base64'));
  fs.mkdirSync('bilder', { recursive: true }); await C('Page.enable'); await C('Runtime.enable');
  if (LAGE === 'mobil') { await C('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 2, mobile: true }); await C('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await C('Emulation.setEmulatedMedia', { features: [{ name: 'pointer', value: 'coarse' }] }); } else await C('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  await C('Page.navigate', { url: 'http://127.0.0.1:' + port + '/' }); for (let i = 0; i < 60; i++) { await zz(500); if (await ev('!!window.SPEL')) break; } await zz(2500);
  try { await require(path.resolve(JOBB))({ ev, snap, zz, C }); } catch (e) { console.log('JOBBFEL', e); }
  await C('Browser.close'); srv.close(); process.exit();
})();
