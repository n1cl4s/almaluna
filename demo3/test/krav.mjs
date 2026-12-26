// Kräver banan något av spelaren? 1: den som bara håller åt höger får inte komma i mål. 2: en ovan spelare, som trycker lite fel och ibland missar helt, ska klara sig.
// KRAFT=.92 ger de låga hoppen hela vägen, så att man ser att allt går att klara ändå. Lås inte mätaren: då kan systern aldrig ta över.
// node test/kor.mjs krav godis          (FRO=2 ger en annan ovan spelare)
export default async ({ p }) => {
  await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 }); const fro = +(process.env.FRO || 1);
  const spela = (L, T) => p.evaluate(([L, T, fro, kraft]) => { if (SPEL.lage !== 'spel') SPEL.borja(); SPEL.hand = true; if (kraft) SPEL.energi.hojd = () => kraft; const S=SPEL.S,B=SPEL.bana;let sd=fro*7919+13;const r=()=>(sd=sd*16807%2147483647)/2147483647,ga=()=>(r()+r()+r()+r()-2)*1.7;
const sig=L==='barn'?.13:.04,miss=L==='barn'?.22:.03;let nf=0,hits=0,slut=0,fk={},pk={},mk=0,f0=0,e0=[100,100],plan=null,sist=0,bytT=0,mx=0,stoppad=0,langst=0;
const nodset=new Set((B.studsvag||[]).map(q=>q.p));const mal=()=>{const u=[];for(const p of B.plattor){if(p.x0>1e4||p.x1-p.x0>14&&p.studs||p.x1<S.x-9||p.x0>S.x+17)continue;const c=(p.x0+p.x1)/2,s=nodset.has(p)||p.studs;u.push({x:s||p.x1-p.x0<3.4?c:p.x0+1.1,x0:p.x0,x1:p.x1,y:p.yAt(c),p,s})}for(const k of B.KUL||[])if(k.lage==='vila'&&k.x>S.x-2&&k.x<S.x+17&&B.rider()!==k)u.push({x:k.x,x0:k.x-.7,x1:k.x+.7,y:B.hogst(k),p:k,s:1});return u.sort((a,b)=>a.x-b.x)};
const tk=(vy,dy)=>{let y=0;for(let t=0;t<1.6;t+=1/60){vy-=24.5/60;y+=vy/60;if(vy<0&&y<=dy)return t}return 9};const mark=x=>B.mark(x)>-2.5&&B.mark(x)<S.y+3;
let i=0;for(;i<60*T&&SPEL.lage==='spel';i++){
if(L==='h'){SPEL.ned.h=1;SPEL.ned.v=0}else{
 // porten
 const po=(B.portar||[]).find(q=>!q.klar&&q.x>S.x-1);if(po&&po.x-S.x<(L==='barn'?5:7)&&S.vem!==po.vem&&!SPEL.borta.alma&&!SPEL.borta.luna&&i>bytT&&!S.fangad){if(r()<(L==='barn'?.05:.2)){SPEL.byt();bytT=i+40}}
 let h=1,v=0;if(!S.styr&&!S.mark&&!S.fangad){const fx=S.stodPa?S.stodPa.x:S.x;let m=S.sikte?{x:S.sikte.mx,y:S.sikte.my}:null;if(!m){m=mal().find(q=>q.x>Math.max(fx,S.x-3)+1.8&&q.y<S.y+4);if(m&&m.x-S.x>14)m=null;if(mark(S.x)&&S.y-B.mark(S.x)<1)m=null}if(m){if(S.x>m.x+.55){h=0;v=1}else if(S.x>m.x-.15)h=0}
  const y0=m&&Math.abs(S.x-m.x)<3?m.y:mark(S.x)?B.mark(S.x):-9;if(S.vy<0){const t=tk(S.vy,y0-S.y);if(plan===null)plan=r()<miss?-1:Math.max(0,.07+ga()*sig);if(plan>=0&&t<=plan&&y0>-9){S.slapp();S.tryck();plan=-1}}else if(S.vy>2)plan=null;}
 else if(S.mark&&!S.styr){plan=null;const kant=S.p?S.p.x1:null,mk2=!mark(S.x+.8),edge=S.p?(S.x+.7>kant&&!mark(kant+1.2)):mk2;if(edge){const M=mal().filter(q=>q.p!==S.p&&q.x>S.x+1.2&&q.x<S.x+11),n=M.find(q=>q.y-S.y<2.35&&q.y-S.y>-9);const ok=!M.length||!!n;if(ok){if(r()<(L==='barn'?.35:.9)){S.slapp();S.tryck()}else h=0}else{h=0;v=S.p&&S.x>kant-.35?1:0}}else if(S.p&&S.p.typ==='gunga'){const n=mal().find(q=>q.p!==S.p&&q.x>S.x+1.2);if(n&&n.y-S.y>=2.35){h=0}}else if(i%50===0&&r()<.6){S.slapp();S.tryck()}}
 else if(S.styr&&B.BOMMAR){const m=B.BOMMAR.find(m=>m.x>S.x);if(m&&m.x-S.x<4.4&&m.x-S.x>1.2&&r()<(L==='barn'?.13:.3)){S.slapp();S.tryck()}}
 else if(S.styr&&i%45===0&&r()<.7){S.slapp();S.tryck()}
 SPEL.ned.h=h;SPEL.ned.v=v}
SPEL.steg(1/60);if(S.fangad&&!f0){nf++;const k=Math.round(S.x/10)*10;fk[k]=(fk[k]||0)+1}f0=!!S.fangad;const e=[SPEL.energi.alma,SPEL.energi.luna];if(e[0]<e0[0]-6||e[1]<e0[1]-6){hits++}if(e[0]===100&&e[1]===100&&(e0[0]<60||e0[1]<60)&&S.x<langst-1)slut++;e0=e;if(S.x>langst){langst=S.x;sist=i}stoppad=Math.max(stoppad,i-sist);if(!isFinite(S.x+S.y))return 'NaN '+i}
function max2(a,b){return a>b?a:b}
return `${SPEL.lage==='spel'?'EJ KLAR':'klar'} ${i/60|0} s, x${langst.toFixed(0)} nät ${nf} träffar ${hits} omstart ${slut} stopp ${stoppad/60|0}s ${JSON.stringify(fk)}` }, [L, T, fro, +(process.env.KRAFT || 0)]);
  const h = await spela('h', 100); if (h.startsWith('klar')) throw new Error('banan klarar sig själv om man bara håller åt höger: ' + h);
  await p.reload(); await p.waitForFunction('window.SPEL && SPEL.S', null, { timeout: 90000 });
  return `bara höger: ${h}\novan spelare: ${await spela('barn', 240)}`;
};
