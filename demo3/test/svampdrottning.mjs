export default async ({p})=>{
  await p.waitForFunction('window.SPEL?.bana?.F?.DR',null,{timeout:90000});
  return p.evaluate(()=>{
    const G=SPEL,B=G.bana,F=B.F,S=G.S;
    G.hand=true;G.borja();G.flytta(900,B.mark(900));G.kor(.3);
    const until=(fn,seconds=28)=>{for(let i=0;i<seconds*20;i++){if(fn())return;G.kor(.05);}throw Error('timeout '+F.lage+' '+F.n);};
    const safe=()=>{S.x=927.1;S.y=3;S.vx=S.vy=0;S.dod=0;S.mark=false;S.p=null;};
    const orders=[];
    if(F.lage==='vila')throw Error('queen not activated');
    for(let i=0;i<3;i++){
      safe();until(()=>F.lage==='farg');const order=[];
      while(F.lage==='farg'){
        const d=F.DR.find(d=>d.pa);if(!d)throw Error('no colour active');
        const want=d.vem?'luna':'alma';S.vem=want;
        // Hold the real player near the target while the scene runs. This smoke tests
        // collection and transition logic; traversal balance is tested manually.
        until(()=>{if(!d.pa)return true;S.x=d.x;S.y=d.y-.8;S.vx=S.vy=0;S.dod=0;S.mark=false;S.p=null;return false;},4);
        order.push(d.vem);
      }
      orders.push(order);
    }
    safe();until(()=>F.lage==='slut');
    if(F.n!==3||F.TA.some(q=>q.pa)||F.VG.some(q=>q.pa))throw Error('victory cleanup');
    if(orders[2].join(',')!=='0,1,0,1')throw Error('final order '+orders[2]);
    return {rounds:F.n,orders,ended:F.lage};
  });
};
