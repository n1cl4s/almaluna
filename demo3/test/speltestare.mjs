// Adaptiv AI-spelare för demo3: använder spelets riktiga spelarstyrning och fysik.
// Den springer, tajmar hopp och registrerar stopp, fall och ogiltiga positioner.
export default async ({ p, vila }) => {
  await p.waitForFunction('window.SPEL && window.SPEL.S && typeof window.SPEL.borja === "function" && typeof window.SPEL.kor === "function" && typeof window.SPEL.flytta === "function"', null, { timeout: 90000 });
  await p.evaluate(() => { if (SPEL.lage !== 'spel') SPEL.borja(); });
  await p.waitForFunction('SPEL.lage === "spel" && SPEL.S', null, { timeout: 15000 });
  await vila(300);

  const result = await p.evaluate(() => {
    const G = SPEL, S = G.S;
    const tangent = (typ, key) => dispatchEvent(new KeyboardEvent(typ, { key, bubbles: true }));
    const start = { x: S.x, y: S.y };
    let furthest = S.x, jumps = 0, grounded = 0, stalledFrames = 0, invalid = false;
    let jumpHold = 0, jumpCooldown = 0, previousX = S.x;
    const samples = [];
    G.hand = true;
    tangent('keydown', 'ArrowRight');
    try {
      G.kor(12, t => {
        if (!Number.isFinite(S.x) || !Number.isFinite(S.y) || !Number.isFinite(S.vx) || !Number.isFinite(S.vy)) {
          invalid = true; return false;
        }
        furthest = Math.max(furthest, S.x);
        if (S.x <= previousX + .002) stalledFrames++; else stalledFrames = 0;
        previousX = S.x;

        // Släpp hoppknappen efter en kort puls. Hoppa igen när figuren står på marken,
        // eller när framdriften har stannat upp och hoppet inte är i cooldown.
        if (jumpHold > 0 && --jumpHold === 0) tangent('keyup', ' ');
        if (jumpCooldown > 0) jumpCooldown--;
        const onGround = !!S.mark && !S.hang && S.dod <= 0;
        if (onGround) grounded++;
        if (jumpHold === 0 && jumpCooldown === 0 && onGround && (t - (samples.at(-1)?.time ?? 0) > 1.15 || stalledFrames > 18)) {
          tangent('keydown', ' ');
          jumpHold = 5;
          jumpCooldown = 52;
          jumps++;
        }
        if (t > 0 && Math.abs(t % 2) < 1 / 60) samples.push({
          time: Math.round(t * 10) / 10,
          x: Math.round(S.x * 100) / 100,
          y: Math.round(S.y * 100) / 100,
          state: S.hang ? 'hänger' : S.mark ? 'mark' : 'luft'
        });
        if (S.dod > 0 && S.hjartan !== undefined && S.hjartan <= 0) return false;
      });
    } finally {
      tangent('keyup', ' ');
      tangent('keyup', 'ArrowRight');
      G.hand = false;
    }
    const distance = furthest - start.x;
    return {
      start: { x: Math.round(start.x * 100) / 100, y: Math.round(start.y * 100) / 100 },
      end: { x: Math.round(S.x * 100) / 100, y: Math.round(S.y * 100) / 100 },
      distance: Math.round(distance * 100) / 100,
      jumps, groundedFrames: grounded, invalid,
      samples
    };
  });

  console.log('AI-SPELARE – Skolgården');
  console.log(JSON.stringify(result, null, 2));
  if (result.invalid) throw new Error('AI-spelaren skapade en ogiltig spelarposition.');
  if (result.distance < 3) throw new Error('AI-spelaren kom inte framåt minst 3 meter.');
  return { resultat: 'AI-spelaren genomförde ett adaptivt rörelse- och stabilitetstest', distance: result.distance, jumps: result.jumps };
};
