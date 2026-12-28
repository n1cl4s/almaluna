// AI-spelare för demo3: använder spelets riktiga vägplanerare och simulerar en spelare som väljer mål.
// Kör via: npm run test:ai
export default async ({ p, vila }) => {
  await p.waitForFunction('window.SPEL && SPEL.K && Array.isArray(SPEL.P0) && typeof SPEL.ga === "function" && typeof SPEL.kor === "function"', null, { timeout: 90000 });
  await p.evaluate(() => { if (SPEL.lage !== 'spel') SPEL.borja(); });
  await p.waitForFunction('SPEL.lage === "spel"', null, { timeout: 15000 });
  await vila(250);

  const plan = await p.evaluate(() => {
    const player = SPEL.K;
    const points = SPEL.P0
      .filter(q => q && q.b && !q.last && !q.b.varld && Number.isFinite(q.x) && Number.isFinite(q.z))
      .map(q => ({ id: q.b.id || 'okant', name: q.b.namn || q.b.id || 'mål', x: q.x, z: q.z,
        distance: Math.hypot(q.x - player.x, q.z - player.z) }))
      .filter(q => q.distance > 3 && q.distance < 35)
      .sort((a, b) => a.distance - b.distance);
    const chosen = [];
    for (const q of points) {
      if (chosen.every(a => Math.hypot(a.x - q.x, a.z - q.z) > 4)) chosen.push(q);
      if (chosen.length === 6) break;
    }
    return { start: { x: player.x, z: player.z }, targets: chosen };
  });
  if (!plan.targets.length) throw new Error('AI-testaren hittade inga giltiga mål på Skolgården.');

  const results = await p.evaluate(({ targets, planStart }) => {
    const G = SPEL, K = G.K, report = [];
    const finite = () => Number.isFinite(K.x) && Number.isFinite(K.z);
    G.hand = true; // stäng av realtidsloopen; AI:n styr simulerade steg deterministiskt
    try {
      for (const target of targets) {
        const from = { x: K.x, z: K.z };
        G.ga(target.x, target.z);
        let ticks = 0;
        G.kor(20, () => {
          ticks++;
          return finite() && Math.hypot(K.x - target.x, K.z - target.z) > 0.85;
        });
        if (!finite()) {
          report.push({ target: target.name, status: 'fel', reason: 'Ogiltig spelarposition (NaN/Infinity)' });
          break;
        }
        const remaining = Math.hypot(K.x - target.x, K.z - target.z);
        const travelled = Math.hypot(K.x - from.x, K.z - from.z);
        report.push({
          target: target.name, id: target.id,
          status: remaining <= 1.15 ? 'nått' : 'fastnade/timeout',
          startDistance: Math.round(Math.hypot(target.x - from.x, target.z - from.z) * 100) / 100,
          remaining: Math.round(remaining * 100) / 100,
          travelled: Math.round(travelled * 100) / 100,
          simulatedSeconds: Math.round(ticks / 60 * 10) / 10
        });
      }
    } finally { G.hand = false; }
    return { start: { x: Math.round(planStart.x * 100) / 100, z: Math.round(planStart.z * 100) / 100 }, report };
  }, { targets: plan.targets, planStart: plan.start });

  const reached = results.report.filter(x => x.status === 'nått').length;
  const blocked = results.report.filter(x => x.status !== 'nått').length;
  console.log('AI-SPELARE – Skolgården');
  console.log(JSON.stringify({ start: plan.start, totals: { attempted: results.report.length, reached, blocked }, targets: results.report }, null, 2));
  if (results.report.some(x => x.status === 'fel')) throw new Error('AI-spelaren orsakade ogiltig spelarposition.');
  if (!reached) throw new Error('AI-spelaren nådde inget av sina mål. Se målrapporten ovan.');
  return { resultat: 'AI-spelaren genomförde navigeringstestet', reached, blocked, targets: results.report };
};
