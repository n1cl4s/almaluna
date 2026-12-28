// Jämför samma deterministiska rörelseprofil på två separata byggen.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const HAR = path.dirname(fileURLToPath(import.meta.url));
const GAME = path.resolve(process.env.CANDIDATE_GAME_DIR || path.join(HAR, '..'));
const BASE = path.resolve(process.env.BASELINE_GAME_DIR || '');
const level = process.argv[2] || 'skolgard';
if (!process.env.BASELINE_GAME_DIR || !fs.existsSync(path.join(BASE, 'index.html'))) {
  throw new Error('BASELINE_GAME_DIR måste peka på det byggda main/demo3');
}
if (!fs.existsSync(path.join(GAME, 'index.html'))) throw new Error('Kandidatens index.html saknas');
const run = root => {
  const r = spawnSync(process.execPath, [path.join(HAR, 'kor.mjs'), 'rorelseprofil', level], {
    cwd: GAME, encoding: 'utf8', env: { ...process.env, GAME_ROOT: root }
  });
  const output = (r.stdout || '') + (r.stderr || '');
  if (r.status !== 0) throw new Error(`Testet misslyckades för ${root}:\\n${output.slice(-5000)}`);
  const marker = 'BASELINE RÖRELSEPROFIL ';
  const at = output.lastIndexOf(marker);
  if (at < 0) throw new Error('Hittade ingen rörelseprofil i testresultatet:\\n' + output.slice(-3000));
  const tail = output.slice(at + marker.length).trimStart();
  let depth = 0, quoted = false, escaped = false, end = -1;
  for (let i = 0; i < tail.length; i++) {
    const ch = tail[i];
    if (quoted) {
      if (escaped) escaped = false;
      else if (ch === '\\\\') escaped = true;
      else if (ch === '"') quoted = false;
      continue;
    }
    if (ch === '"') quoted = true;
    else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) { end = i + 1; break; }
  }
  if (end < 0) throw new Error('Kunde inte avgränsa JSON-resultatet');
  return JSON.parse(tail.slice(0, end));
};
const baseline = run(BASE);
const candidate = run(GAME);
const metrics = ['coastDistance','speedAfterCoast','groundTurnTime','airTurnTime','tapJumpHeight','tapTimeToApex','tapAirTime','tapHorizontalDistance'];
const rows = [];
for (const character of ['alma','luna']) {
  for (const metric of metrics) {
    const before = baseline[character][metric], after = candidate[character][metric];
    if (typeof before !== 'number' || typeof after !== 'number' || !Number.isFinite(before) || !Number.isFinite(after)) {
      throw new Error(`Ogiltigt mätvärde ${character}.${metric}: ${before} -> ${after}`);
    }
    rows.push({ character, metric, main: before, candidate: after, delta: +(after-before).toFixed(3),
      changePercent: before === 0 ? null : +((after-before)/Math.abs(before)*100).toFixed(1) });
  }
}
const result = { level, baseline: 'main', candidate: 'preview/movement-ab-comparison', rows };
fs.mkdirSync(path.join(GAME, 'test-results'), { recursive: true });
fs.writeFileSync(path.join(GAME, 'test-results', `movement-ab-${level}.json`), JSON.stringify(result, null, 2));
console.log('MOVEMENT A/B ' + JSON.stringify(result, null, 2));
