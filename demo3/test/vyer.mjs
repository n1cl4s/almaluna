// Tar färska bilder längs banan: node test/foto.mjs index.html test/vyer.mjs [mobil]
export default async ({ p, snap, vila }) => { await p.evaluate(() => { location.hash = 'skolgard'; location.reload(); }); await vila(200); 
  await p.waitForFunction('window.SPEL', null, { timeout: 60000 }); await vila(3500); await snap('v_start');
  await p.evaluate(() => { SPEL.hand = true; SPEL.borja(); });
  for (const [n, x, sek] of [['v08', 8, .7], ['v30', 29, .9], ['v52', 51, 1.0], ['v67', 66, .4], ['v71', 70.5, .5], ['v92', 91, .9], ['v112', 110, .5], ['v128', 127, .6], ['v150', 149, .5], ['v164', 162.5, .6], ['v180', 178, .6], ['v205', 203, .8]]) {
    await p.evaluate(([x, sek]) => { SPEL.flytta(x); SPEL.ned.h = 1; SPEL.kor(sek); SPEL.ned.h = 0; SPEL.kor(.12); SPEL.bild(); }, [x, sek]); await vila(260); await snap(n);
  }
  await p.evaluate(() => { SPEL.flytta(76); SPEL.ned.h = 1; SPEL.kor(1.4); SPEL.ned.h = 0; SPEL.kor(.1); SPEL.bild(); }); await vila(260); await snap('v81');
  await p.evaluate(() => { SPEL.ned.v = 1; SPEL.kor(1.2); SPEL.ned.v = 0; SPEL.kor(.05); SPEL.bild(); }); await vila(260); await snap('v81b');
};
