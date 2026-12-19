const fs=require('fs');
module.exports = async ({ ev, snap, zz }) => {
  await ev('SPEL.spela();SPEL.S.paus=true;0'); await ev(fs.readFileSync('bot.js','utf8')+';0');
  console.log(await ev(`(()=>{const B=BOT,{P,V,K}=SPEL;const H=V.krokar;
   const kedja=(x,z,k,nasta)=>{let i=0;while(i++<120){K.akt=K.aktNy=true;B.ga(H[k].x,H[k].z,.016,-1);if(P.lage==='sving')break}if(P.lage!=='sving')return false;i=0;while(i++<400){B.ga(x,z,.016,-1);const f=((P.x-H[k].x)*(x-H[k].x)+(P.z-H[k].z)*(z-H[k].z))/Math.hypot(x-H[k].x,z-H[k].z);if(f>2.6&&P.vy>0)break}K.akt=false;B.ga(x,z,.016,-1);return true};
   for(const vem of [0,1]){P.vem=vem;B.stall(57,20,-66);B.ga(58.2,-67.5,2,.3);K.hopp=K.hoppNy=true;for(let i=0;i<14;i++)B.ga(59,-75,.016,-1);K.hopp=false;
   B.sag('kedja1 '+vem,kedja(62,-86,1));B.sag('kedja2',kedja(65,-97,2));B.sag('kedja3',kedja(66,-103,3));B.sag('grottön',B.landa(66,-104));}
   B.ga(69,-109,5);B.sag('kristall3',B.ga(69.6,-118.5,6,1.2)||V.krist[2].tagen);B.hopp(69,-120.2);B.sag(' tagen',V.krist[2].tagen);
   V.krist.forEach(k=>k.tagen=true);V.bro.t=0;P.vem=0;B.stall(.5,6,-85.5);for(let i=0;i<200;i++)B.ga(.5,-85.5,.016);let ok=true;V.bro.steg.forEach((s,i)=>{if(ok)ok=B.sag('bro'+i,B.hopp(s.k.x,s.k.z,true))});B.sag('slottsön',B.hopp(3.4,-121));
   B.ga(4,-129,8);B.sag('gården',B.ga(4,-140,8));const kx=4,kz=-151,R=4.6;B.ga(8,-142,4);
   for(let k=0;k<14;k++){if(k===6||k===10){const a=1.57+k*.56,h=V.krokar[k===6?4:5],b=a+.56;K.hopp=K.hoppNy=true;for(let i=0;i<14;i++)B.ga(h.x,h.z,.016,-1);K.hopp=false;let i=0;const X=kx+Math.cos(b)*(R+1.15),Z=kz+Math.sin(b)*(R+1.15);while(i++<60){K.akt=K.aktNy=true;B.ga(h.x,h.z,.016,-1);if(P.lage==='sving')break}const g=P.lage;i=0;while(i++<500){B.ga(X,Z,.016,-1);if(P.vy>1&&i>50&&Math.hypot(P.x-X,P.z-Z)<4.5)break}K.akt=false;B.sag('krok '+k+' '+g+' steg '+i,B.landa(X,Z)&&P.y>20+1.35+k*1.45);continue}
    if(k===7||k===11)continue;const a=1.57+k*.56;B.sag('avsats'+k,B.hopp(kx+Math.cos(a)*(R+1.15),kz+Math.sin(a)*(R+1.15),true)&&P.y>20+1.35+k*1.45-.3)}
   const a=1.57+14*.56;B.sag('toppen',B.hopp(kx+Math.cos(a)*5,kz+Math.sin(a)*5,true)&&P.y>40.5);B.ga(kx,kz,4,2.2);B.sag('Lo '+SPEL.S.lage,SPEL.S.lage==='slut');
   return B.logg.join('\\n')})()`));
  await ev('SPEL.S.paus=false;0'); await zz(2500); await snap('slut');
};
