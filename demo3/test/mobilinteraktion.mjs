// Pekskärmstest: håll riktning, vänd genom att dra över skärmen, släpp, hoppa och kontrollera responsiv layout.
export default async ({ p, b, vila }) => {
  const url = p.url().split('#')[0];
  const resultat = [];
  for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
    const c = await b.newContext({ viewport, hasTouch: true, isMobile: true });
    const q = await c.newPage();
    await q.goto(url + '?film=latt#skolgard', { waitUntil: 'domcontentloaded', timeout: 90000 });
    await q.waitForFunction('window.SPEL && SPEL.S && document.getElementById("v")', null, { timeout: 120000 });
    await q.evaluate(() => { document.getElementById('start').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: 20, clientY: 20 })); });
    await q.waitForFunction('SPEL.lage === "spel"', null, { timeout: 15000 });
    const r = await q.evaluate(() => {
      const e = document.getElementById('v'), b = e.getBoundingClientRect();
      return { x: b.left + b.width * .78, y: b.top + b.height * .5, mid: b.left + b.width / 2, width: b.width, height: b.height };
    });
    const pointer = (type, x, y) => q.evaluate(([type, x, y]) => {
      const e = document.getElementById('v');
      e.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 31, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y }));
    }, [type, x, y]);
    await pointer('pointerdown', r.x, r.y);
    await q.waitForFunction('document.getElementById("kh").classList.contains("ner") && SPEL.ned.h === 1', null, { timeout: 3000 });
    await vila(350);
    const hold = await q.evaluate(() => ({ h: SPEL.ned.h, v: SPEL.ned.v, x: SPEL.S.x }));
    await pointer('pointermove', r.mid - 55, r.y);
    await q.waitForFunction('document.getElementById("kv").classList.contains("ner") && SPEL.ned.v === 1', null, { timeout: 3000 });
    const turn = await q.evaluate(() => ({ h: SPEL.ned.h, v: SPEL.ned.v }));
    await q.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 31, pointerType: 'touch', clientX: 100, clientY: 100 })));
    await q.waitForFunction('SPEL.ned.h === 0 && SPEL.ned.v === 0', null, { timeout: 3000 });
    const release = await q.evaluate(() => ({ h: SPEL.ned.h, v: SPEL.ned.v }));
    // Hop button must receive a touch pointer and trigger the player's jump action.
    const hb = await q.locator('#hb').boundingBox();
    if (!hb || hb.width < 10 || hb.height < 10) throw new Error('Hoppa-knappen saknas eller är för liten i viewport ' + JSON.stringify(viewport));
    await q.evaluate(([x, y]) => document.getElementById('hb').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 44, pointerType: 'touch', clientX: x, clientY: y })), [hb.x + hb.width / 2, hb.y + hb.height / 2]);
    const jump = await q.evaluate(() => ({ pressed: document.getElementById('hb').classList.contains('ner'), buf: SPEL.S.buf, vy: SPEL.S.vy }));
    await q.evaluate(() => document.getElementById('hb').dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 44, pointerType: 'touch' })));
    if (hold.h !== 1 || turn.v !== 1 || release.h !== 0 || release.v !== 0) throw new Error('Pekstyrning misslyckades: ' + JSON.stringify({ viewport, hold, turn, release }));
    if (!jump.pressed) throw new Error('Hoppa-knappen tog inte emot pektryck: ' + JSON.stringify({ viewport, jump }));
    resultat.push({ viewport, hold, turn, release, jump, status: 'touch OK' });
    await c.close();
  }
  return resultat;
};
