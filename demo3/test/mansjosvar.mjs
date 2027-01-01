// Månsjön: riktade luft-, kollisions- och bossprov i riktig webbläsare.
export default async ({p}) => {
  await p.waitForFunction('window.SPEL?.bana?.luftm',null,{timeout:90000});
  const r = await p.evaluate(() => {
    const G=SPEL,B=G.bana,S=G.S, fel=[];
    G.hand=true; G.borja(); G.flytta(78,-3); G.kor(1);
    const luftstart=B.luftm.kvar;
    if(!(luftstart<14 && luftstart>12)) fel.push('luft minskar inte');
    G.flytta(78,0);G.kor(.2);
    if(B.luftm.kvar!==14)fel.push('ytan fyller inte luft');
    const f=B.fickor.find(f=>f.x===120);
    G.flytta(f.x,f.y-.75); B.luftm.kvar=5; G.kor(.15);
    if(B.luftm.kvar<13 || f.ater<5)fel.push('luftficka fyller inte eller saknar återtid');
    G.flytta(80,-4);G.kor(6.2);
    if(f.ater>0)fel.push('luftficka återkommer inte');
    G.flytta(74,-4); G.kor(1.6); B.luftm.kvar=.04;
    const h=G.energi.hjartan[S.vem]; G.kor(.3);
    if(G.energi.hjartan[S.vem]!==h-1)fel.push('syrebrist kostar inte ett hjärta');
    G.igen(); G.borja(); G.flytta(589,-13);G.kor(.4);
    if(B.F.lage!=='vaktar')fel.push('bossen startar inte');
    const q=B.KN[0]; const kontakt=snurr=>{S.x=q.x; S.y=q.y-.75; S.vx=S.vy=0;S.snurr=snurr;G.kor(.05);};
    B.F.T=2;kontakt(0);if(q.borta)fel.push('vanlig kontakt slog ut knuten');
    B.F.T=.2;kontakt(.5);if(q.borta || !q.stangd)fel.push('stängt skal blockerar inte');
    B.F.T=2;kontakt(.5);if(!q.borta || B.F.utfall<=0)fel.push('öppet skal eller utfall fungerar inte');
    if(fel.length)throw Error(fel.join('; '));
    return {luftstart,luftfickor:B.fickor.length,knutBruten:!!q.borta,utfall:B.F.utfall};
  });
  return r;
};
