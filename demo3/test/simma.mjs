// node test/foto.mjs index.html test/simma.mjs – provar simning i Pirathavets sund
import path from 'path'; import { pathToFileURL } from 'url';
export default async ({ p, snap, vila }) => {
  const url = pathToFileURL(path.resolve('index.html')).href;
  await p.goto(url + '#pirat'); await p.reload(); await p.waitForFunction('window.SPEL', null, { timeout: 60000 }); await vila(1000);
  // gå rakt ut i sundet: från bryggan ner i vattnet
  const r = await p.evaluate(() => { const G = SPEL, S = G.S; G.hand = true; G.borja(); G.flytta(25); G.ned.h = 1; G.kor(.5); const a = { x: +S.x.toFixed(2), y: +S.y.toFixed(2), simma: !!S.simma, mark: S.mark, vx: +S.vx.toFixed(2) }; G.kor(.9); G.ned.h = 0; G.kor(.3); G.bild(); const b = { x: +S.x.toFixed(2), y: +S.y.toFixed(2), simma: !!S.simma, vatten: S.vatten && S.vatten.y }; return { a, b }; });
  console.log(JSON.stringify(r)); await vila(250); await snap('s_sim');
  // hoppa upp ur vattnet på en flotte
  const h = await p.evaluate(() => { const G = SPEL, S = G.S; G.flytta(29); G.kor(.5); const innan = { y: +S.y.toFixed(2), simma: !!S.simma }; S.buf = .16; S.hall = true; G.kor(.9); const under = { y: +S.y.toFixed(2), mark: S.mark, simma: !!S.simma, maxY: 0 }; S.hall = false; G.kor(.8); return { innan, under: { y: +S.y.toFixed(2), mark: S.mark, simma: !!S.simma }, efter: { y: +S.y.toFixed(2), simma: !!S.simma } }; });
  console.log(JSON.stringify(h));
};
