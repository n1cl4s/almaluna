const fs=require('fs');
module.exports = async ({ ev, snap, zz }) => {
  await snap('m_titel'); await ev('SPEL.spela();0'); await ev(fs.readFileSync('bot.js','utf8')+';0'); await zz(700);
  const J = async (n, k) => { await ev(`SPEL.S.paus=true;(()=>{const B=BOT,{P,V,K}=SPEL;${k}})();for(let i=0;i<40;i++)SPEL.rita(1/60);0`); await snap(n); };
  await J('m_spring', 'B.ga(1,-6)'); await J('m_dubbel', "B.ga(1,-15);K.hopp=K.hoppNy=true;for(let i=0;i<22;i++)B.ga(1.2,-30,.016,-1);K.hoppNy=true;for(let i=0;i<14;i++)B.ga(1.2,-30,.016,-1);SPEL.rita(0.016)");
  await J('m_sving', "B.stall(19,7,-61);P.vem=1;K.hopp=K.hoppNy=true;for(let i=0;i<16;i++)B.ga(40,-57.5,.016,-1);K.hopp=false;K.akt=true;for(let i=0;i<70;i++){if(P.lage!=='sving')K.aktNy=true;B.ga(40,-57.5,.016,-1)}");
  await J('m_glid', "K.akt=false;P.paraply=true;B.stall(-1,28,-64);P.vem=0;K.hopp=K.hoppNy=true;for(let i=0;i<100;i++)B.ga(30,-58,.016,-1)");
  await J('m_klatt', "K.hopp=false;B.stall(45,8,-57.5);for(let i=0;i<170;i++)B.ga(57,-61,.016,-1);SPEL.S.kyaw=-2.1");
  await J('m_spark', "B.stall(43,8,-58);P.vem=1;for(let i=0;i<6;i++)B.ga(43,-62,.016,-1);K.aktNy=true;for(let i=0;i<14;i++)B.ga(43,-62,.016,-1)");
  await J('m_fall', "B.stall(54,8,-43.5);SPEL.S.kyaw=0;SPEL.S.kpitch=.15"); await J('m_grotta', "B.stall(69,7,-113);SPEL.S.kyaw=0;SPEL.S.kpitch=.2"); await J('m_bro', "V.krist.forEach(k=>k.tagen=true);V.bro.t=0;B.stall(.5,6,-85.5);for(let i=0;i<200;i++)B.ga(.5,-85.5,.016);B.hopp(V.bro.steg[0].k.x,V.bro.steg[0].k.z);B.hopp(V.bro.steg[1].k.x,V.bro.steg[1].k.z)");
  await J('m_slut', "B.stall(7,41.4,-151);for(let i=0;i<60;i++)B.ga(5,-151,.016,-1)");
  console.log(await ev("SPEL.S.paus=false;0")); await zz(4000); console.log(await ev("JSON.stringify({s:SPEL.skala,b:SPEL.R.getContext().drawingBufferWidth})"));
};
