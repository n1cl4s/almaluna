export default async ({ p, snap }) => { await p.waitForFunction('window.STUDIO', null, { timeout: 60000 });
  const S = (l, k) => p.evaluate(([l, k]) => STUDIO(l, k), [l, k]);
  await S([['alma', -.45, { vandMot: .25 }], ['luna', .45, { vandMot: -.2 }]], [[0, 1.15, 4.1], [0, .84, 0]]); await snap("s1"); if (process.env.K) return;
  await S([['alma', -.22, { vandMot: .35 }], ['luna', .22, { vandMot: -.35 }]], [[0, 1.45, 1.75], [0, 1.36, 0]]); await snap('s2');
  await S([['alma', -2.1, { vx: 7 }, 0, 1.2], ['alma', -.9, { vx: 7 }, 0, 1.3], ['luna', .6, { vx: 7 }, 0, 1.2], ['luna', 2.1, { vx: 7 }, 0, 1.3]], [[0, 1.2, 7.2], [0, .85, 0]]); await snap('s3');
  await S([['alma', -2.2, { mark: false, vy: 10 }, .5, .4], ['alma', -.9, { mark: false, vy: 0 }, .5, .4], ['luna', .6, { mark: false, vy: 10 }, .5, .4], ['luna', 2.2, { mark: false, vy: -9 }, .5, .4]], [[0, 1.5, 7.2], [0, 1.2, 0]]); await snap('s4'); };
