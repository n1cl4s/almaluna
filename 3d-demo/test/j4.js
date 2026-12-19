const fs=require('fs');
module.exports = async ({ ev, snap }) => {
  await ev('SPEL.spela();SPEL.S.paus=true;0'); await ev(fs.readFileSync('bot.js','utf8')+';0');
  console.log(await ev(`(()=>{const B=BOT,{P,V,S}=SPEL;
   B.sag('start',B.ga(1,-8)); B.ga(1.2,-21.5); B.sag('holme1',B.hopp(1.4,-29,true));B.sag('holme2',B.hopp(-2.2,-35.2));B.sag('holme3',B.hopp(1,-40.6));B.sag('skogen',B.hopp(1,-47));
   const X=-4,Z=-69;B.ga(3,-58);B.sag('mot trädet',B.ga(X+4.5*Math.cos(1.15)+1.5,Z+4.5*Math.sin(1.15)+2.6,9,.8));
   for(let k=0;k<12;k++){const a=1.15-k*.62;B.sag('ticka'+k,B.hopp(X+Math.cos(a)*4.5,Z+Math.sin(a)*4.5,false)&&P.y>B0());function B0(){return 5+k*1.72}}
   const a=1.15-12*.62;B.sag('kojan',B.hopp(X+Math.cos(a)*3.6,Z+Math.sin(a)*3.6,true)&&P.y>25);B.sag('kista',B.ga(V.kista.x+.9,V.kista.z+.9,4)&&1);for(let i=0;i<60;i++)B.ga(P.x,P.z,.02);B.sag('paraply',P.paraply);B.ga(V.krist[0].x,V.krist[0].z,4);B.sag('kristall1',V.krist[0].tagen);
   B.stall(19,7,-61);B.sag('sving W',B.sving(40,-57.5,27.6,-60)&&B.landa(38,-57));
   B.stall(22,7,-61);B.sag('löv',1);
   B.stall(46,8,-47);B.sag('kristall2',B.ga(54,-43.5,6)&&B.ga(54,-53.3,6,.9));B.sag(' tagen',V.krist[1].tagen);
   B.stall(45,8,-57.5);const K0=V.klatt[0];{let i=0;while(i++<900&&P.y<K0.y1-.1)B.ga(K0.x,K0.z,.016);B.sag('murgröna',P.y>K0.y1-.6)}
   B.ga(58,-66,6,.8);B.sag('sving1',B.sving(60.5,-82,59,-75));B.sag('sving2',(()=>{SPEL.K.hopp=false;let i=0;while(i++<90){SPEL.K.akt=SPEL.K.aktNy=true;BOT.ga(64,-92,.016);if(P.lage==='sving'&&P.krok===V.krokar[2])break}return P.lage==='sving'})());
   return B.logg.join('\\n')})()`));
};
