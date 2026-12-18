// startar en egen Edge utan fönster, laddar spelet, stänger servern och laddar om
const { spawn, execSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'pwa-')), exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f => fs.existsSync(f));
const srv = spawn(process.execPath, [path.join(__dirname, 'srv.js'), process.argv[2]], { stdio: 'ignore' });
const br = spawn(exe, ['--headless=new', '--remote-debugging-port=9333', '--user-data-dir=' + prof, '--no-first-run', '--window-size=800,360', 'about:blank'], { stdio: 'ignore' });
const zz = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let t; for (let i = 0; i < 40 && !t; i++) { await zz(500); try { t = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(x => x.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const w = {}, log = [];
  ws.onmessage = m => { const d = JSON.parse(m.data); if (w[d.id]) w[d.id](d.result || d.error); if (d.method === 'Runtime.exceptionThrown') log.push(d.params.exceptionDetails.text + ' ' + (d.params.exceptionDetails.exception || {}).description); };
  const C = (method, params = {}) => new Promise(r => { w[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  const ev = async e => { const r = await C('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); return r.result ? r.result.value ?? r.exceptionDetails : r; };
  await C('Page.enable'); await C('Runtime.enable');
  await C('Page.navigate', { url: 'http://127.0.0.1:8765/' }); await zz(5000);
  console.log('sw', await ev('navigator.serviceWorker.ready.then(r => !!r.active)'), 'cache', await ev('caches.keys().then(async k => k.join() + " " + (await (await caches.open(k[0])).keys()).length)'));
  console.log('installfel', JSON.stringify(await C('Page.getInstallabilityErrors')), 'manifestfel', JSON.stringify((await C('Page.getAppManifest')).errors));
  srv.kill(); await zz(800);
  await C('Page.reload', { ignoreCache: false }); await zz(6000);
  console.log('utan nät', await ev('JSON.stringify({ title: document.title, mode: S.mode, levels: LEVELS.length, ikon: document.querySelector("#ins img").naturalWidth, styrd: !!navigator.serviceWorker.controller })'));
  await ev('splash=false; levelNo=6; newGame(); S.mode="play"; for (let i=0;i<60;i++) step(); draw();'); console.log('spelar', await ev('S.mode'), 'fel', JSON.stringify(log));
  await C('Browser.close'); await zz(800);
})().catch(e => console.log('FEL', e)).finally(() => { srv.kill(); br.kill(); setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {} process.exit(); }, 1200); });
