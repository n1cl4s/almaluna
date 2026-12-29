import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await context.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) errors.push(m.text()); });
try {
  const url = pathToFileURL(path.join(root, '../index.html')).href + '#molnriket';
  await page.goto(url, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction('window.SPEL && window.SPEL.S && typeof window.SPEL.borja === "function"', null, { timeout: 90000 });
  await page.evaluate(() => window.SPEL.borja());
  await page.waitForTimeout(2500);
  const state = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    const r = canvas?.getBoundingClientRect();
    return { x: window.SPEL.S.x, y: window.SPEL.S.y, canvas: !!canvas, width: r?.width, height: r?.height };
  });
  assert.ok(state.canvas && state.width > 0 && state.height > 0, 'mobile canvas should be visible');
  assert.ok(Number.isFinite(state.x) && Number.isFinite(state.y), 'mobile player coordinates should remain finite');
  assert.deepEqual(errors, [], 'mobile scene should not emit runtime errors');
  console.log('mobile Molnriket render passed', JSON.stringify(state));
} finally {
  await browser.close();
}
