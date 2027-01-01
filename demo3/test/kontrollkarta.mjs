// Kartan med handkontroll: gå, starta en bana, och bilden i TV-läget.   node test/kor.mjs kontrollkarta karta
export default async ({ p, vila }) => {
  await p.waitForFunction('window.SPEL&&window.TVLAGE', null, { timeout: 90000 });
  await p.evaluate(() => { document.body.classList.add('touch'); const g = window.G0 = { index: 0, id: 'Pro', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; Object.defineProperty(navigator, 'getGamepads', { value: () => [g], configurable: true }); });
  const tryck = async n => { await p.evaluate(n => { G0.buttons[n].pressed = true; TVLAGE.steg(); G0.buttons[n].pressed = false; TVLAGE.steg(); }, n); };
  await tryck(0); await vila(2500); const tv = await p.evaluate(() => document.body.classList.contains('tv') && !document.getElementById('kbyt').getClientRects().length); await p.screenshot({ path: '/tmp/w/tvkarta.png' });
  await p.evaluate(() => { G0.axes[0] = 1; }); await vila(1500); await p.evaluate(() => { G0.axes[0] = 0; }); await p.evaluate(() => { G0.axes[0] = -1; }); await vila(1500); await p.evaluate(() => { G0.axes[0] = 0; });
  let bana = false; for (let i = 0; i < 12 && !bana; i++) { await tryck(0); await vila(2500); bana = await p.evaluate(() => !!window.SPEL?.S); } if (!bana) await p.waitForFunction('window.SPEL&&SPEL.S', null, { timeout: 60000 }).catch(() => {});
  const ut = await p.evaluate(() => ({ bana: !!window.SPEL?.S, hash: location.hash, tv: document.body.classList.contains('tv') })); await vila(4000); await p.screenshot({ path: '/tmp/w/tvbana.png' }); if (!tv || !ut.bana || !ut.tv) throw Error(JSON.stringify({ tv, ...ut })); return { tv, ...ut };
};
