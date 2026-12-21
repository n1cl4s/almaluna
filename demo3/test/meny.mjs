export default async ({ p, snap, vila }) => {
  await p.waitForFunction('window.SPEL', null, { timeout: 60000 }); await vila(1500); await snap('m_start');
  await p.click('#tillbanor'); await vila(600); await snap('m_banor');
  const r = await p.evaluate(() => ({ kort: document.querySelectorAll('.bkort').length, vald: document.querySelector('.bkort.vald')?.textContent }));
  console.log(JSON.stringify(r));
  await p.click('#tillbaka'); await vila(400); await p.click('#spela'); await vila(500);
  console.log(await p.evaluate(() => SPEL.lage + ' ' + document.getElementById('start').className));
};
