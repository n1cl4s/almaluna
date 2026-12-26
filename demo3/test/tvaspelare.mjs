// Två spelare: båda styr var för sig, den som är först leder, den som hamnar efter kommer tillbaka, och pausen ser hel ut.   node test/kor.mjs tvaspelare skolgard
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL&&SPEL.S', null, { timeout: 90000 }); await p.evaluate(() => document.body.classList.add('touch'));
  const ut = await p.evaluate(() => { const G = SPEL, U = {}; if (G.lage === 'start') G.borja(); G.hand = true; G.duoPa(true); const x0 = G.bana.start ?? 3; G.flytta(x0); G.kor(.5); const L = () => [G.S.vem, +G.S.x.toFixed(1), G.DUO.S2.vem, +G.DUO.S2.x.toFixed(1), G.DUO.egen];
    U.start = L(); G.DUO.I.alma.h = 1; G.kor(.4); U.almaGar = L(); G.DUO.I.alma.h = 0; G.DUO.I.luna.h = 1; G.kor(.5); U.lunaGar = L(); let n = 0, vem = G.S.vem; G.kor(2.5, () => { if (G.S.vem !== vem) { vem = G.S.vem; n++; } }); U.byten = n; U.lunaLeder = L(); G.DUO.tryck('alma'); G.DUO.tryck('luna'); G.kor(.25); U.hopp = [+G.S.y.toFixed(2), +G.DUO.S2.y.toFixed(2)]; G.DUO.slapp('alma'); G.DUO.slapp('luna'); G.kor(3); U.efter = L(); G.DUO.stilla(); G.kor(1); U.figurer = ['alma', 'luna'].map(q => +G.FL[q].pos.x.toFixed(1)); G.bild(); return U; });
  await p.screenshot({ path: '/tmp/w/duo.png' });
  const paus = await p.evaluate(() => { SPEL.pausa(true); return [...document.querySelectorAll('#paus button, [id^=p] button')].map(b => b.textContent.trim()).filter(Boolean); }); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/w/paus.png' }); if (paus.includes('Foto') || document_foto(await p.content())) throw new Error('fotoläget finns kvar'); return { ...ut, paus };
};
const document_foto = h => /id="p?foto"/.test(h);
