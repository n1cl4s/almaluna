// Kör bossens kod i en låtsasvärld och mäter om den någonsin står still.
const fs = require('fs'), vm = require('vm');
const src = fs.readFileSync(process.argv[2], 'utf8');
const a = src.indexOf('const BOSS = {'), b = src.indexOf('/* ---------- vänner på vägen');
const code = src.slice(a, b);
const results = [];
for (const kind of ['bull', 'dog', 'ball', 'blob', 'puma', 'snake', 'keeper', 'goat']) {
  for (const scen of ['nara', 'langt_vanster', 'langt_hoger', 'pa_bossen', 'springer']) {
    const arena = [2740, 3110], hp = 5;
    const S = { t: 0, fx: [], waves: [], boss: null, shake: 0, freeze: 0, checkpoint: 0, p: null, lives: 3 };
    let hurts = 0;
    const DF = +process.env.DF || 0, PL = process.env.PL === '1';
    const ctx = { DIFF: DF, PLUS: PL, DSPEED: () => [.85, 1, 1.15][DF],
      S, FLOOR: 184, console, Math, say: () => {}, burst: () => {}, beep: () => {}, confetti: () => {},
      sfx: { zoom() {}, stomp() {}, win() {}, hurt() {} }, hurt: () => { hurts++; },
      hit: (a, x, y, w, h) => a.x < x + w && a.x + 12 > x && a.y < y + h && a.y + 22 > y,
      LEVEL: { boss: { kind, hp, arena, x: 2950 } },
    };
    vm.createContext(ctx);
    vm.runInContext(code + '\nthis.makeBoss=makeBoss;this.updateBoss=updateBoss;this.updateWaves=updateWaves;this.damageBoss=damageBoss;this.BOSS=BOSS;', ctx);
    S.boss = ctx.makeBoss();
    const p = S.p = { x: 2800, y: 162, vy: 0, inv: 0 };
    const hist = []; let stuck = 0;
    let lastX = S.boss.x, still = 0, maxStill = 0, stillState = '', stateSeen = new Set();
    for (let f = 0; f < 6000; f++) {
      S.t++;
      if (scen === 'nara') p.x = 2800 + 120 * Math.sin(f / 90);
      if (scen === 'langt_vanster') p.x = f < 40 ? 2800 : 2300;
      if (scen === 'langt_hoger') p.x = f < 40 ? 2800 : 3105;
      if (scen === 'pa_bossen') p.x = f < 40 ? 2800 : S.boss.x + 14;
      if (scen === 'springer') p.x = 2760 + (f % 300) * 1.1;
      p.y = 162; p.inv = 0;
      const bossHpBefore = S.boss.hp;
      ctx.updateBoss(p, 184, false);
      ctx.updateWaves(p);
      stateSeen.add(S.boss.state);
      // träffa bossen ibland så att alla faser prövas
      if (f % 700 === 699 && S.boss.hp > 1 && S.boss.state !== 'stun' && S.boss.state !== 'wait') ctx.damageBoss(S.boss, 150, 'x');
      const moving = Math.abs(S.boss.x - lastX) > .05 || S.boss.hgt > 0;
      lastX = S.boss.x;
      const st = S.boss.state;
      const free = !['wait', 'roar', 'stun', 'slam', 'bark', 'dead', 'turn'].includes(st);
      if (free && !moving) { still++; if (still > maxStill) { maxStill = still; stillState = st; } } else still = 0;
      if (st !== 'wait' && st !== 'dead') { hist.push([S.boss.x, st]); if (hist.length > 200) hist.shift(); }
      if (hist.length === 200 && f % 50 === 0 && !hist.some(h => h[1] === 'stun')) {
        const xs = hist.map(h => h[0]), rg = Math.max(...xs) - Math.min(...xs);
        if (rg < 25) { stuck++; }
      }
      // 'turn' (skrapar hoven) är en kort planerad paus, men får inte vara för lång
    }
    results.push([kind, scen, 'längsta stillastående (frames, i rörelsestate):', maxStill, stillState, 'states:', [...stateSeen].join(','), 'hurts', hurts, 'hp', S.boss.hp, 'FASTNAT-fönster:', stuck]);
  }
}
let bad = 0;
for (const r of results) { console.log(r.join(' ')); if (r[3] > 8 || r[r.length - 1] > 0) bad++; }
console.log(bad ? 'PROBLEM: ' + bad : 'OK: bossen står aldrig still i rörelse-lägen');
