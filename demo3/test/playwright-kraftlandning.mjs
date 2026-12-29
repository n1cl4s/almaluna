import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, devices } from 'playwright';

const root = resolve(fileURLToPath(new URL('../', import.meta.url)));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream' };
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(data);
  } catch { res.writeHead(404).end('Not found'); }
});
await new Promise(resolveListen => server.listen(4173, '127.0.0.1', resolveListen));
const browser = await chromium.launch({ headless: false, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] });
const failures = [];
async function smoke(context, label, mobile = false) {
  const page = await context.newPage();
  page.on('pageerror', e => failures.push(label + ': ' + e.message));
  page.on('console', m => { if (m.type() === 'error') failures.push(label + ' console: ' + m.text()); });
  await page.addInitScript(() => localStorage.setItem('alma3d-bana', 'dimdjungel'));
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.locator('canvas').first().waitFor({ state: 'attached', timeout: 25000 });
  await page.waitForTimeout(1000);
  assert.ok(await page.locator('canvas').count(), label + ': renderer canvas missing');
  if (mobile) {
    const control = await page.locator('#kb').evaluate(el => ({ display: getComputedStyle(el).display, width: el.getBoundingClientRect().width, touch: document.body.classList.contains('touch') }));
    assert.equal(control.touch, true, 'mobile: touch mode did not activate');
    assert.notEqual(control.display, 'none', 'mobile: power-landing control is hidden');
    assert.ok(control.width >= 60, 'mobile: power-landing control is too small');
    await page.locator('#kb').evaluate(el => {
      for (const type of ['pointerdown', 'pointerup']) el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, pointerType: 'touch', isPrimary: true }));
    });
  }
  await page.close();
}
try {
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await smoke(desktop, 'desktop');
  await desktop.close();
  const mobile = await browser.newContext({ ...devices['iPhone 13'] });
  await smoke(mobile, 'iPhone', true);
  await mobile.close();
  assert.deepEqual(failures, [], 'browser runtime errors');
  console.log('Playwright smoke: Dimdjungeln renderer loads on desktop and iPhone; mobile power-landing control is visible and receives touch events.');
} finally {
  await browser.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
