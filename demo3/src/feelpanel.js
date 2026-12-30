import { FEEL, feelPreset } from './feel.js';
// Accessible on a preview with ?feel=1. No progress or persistent tuning writes.
export function feelPanel({ wallTest }={}) {
  if (new URLSearchParams(location.search).get('feel') !== '1') return;
  const e=document.createElement('details');
  e.style.cssText='position:fixed;top:max(10px,env(safe-area-inset-top));right:10px;z-index:9999;color:#fff;background:#18233aef;border:1px solid #8cc9ed88;border-radius:12px;padding:8px;font:600 12px/1.3 system-ui;max-width:min(310px,84vw);max-height:75vh;overflow:auto;touch-action:pan-y;box-shadow:0 6px 25px #0007';
  const summary=document.createElement('summary');summary.textContent='⚙ Testa rörelsekänslan';summary.style.cursor='pointer';e.append(summary);
  const fields={acc:['Acceleration',.75,1.35],brake:['Bromsning',.75,1.6],rise:['Tyngd uppåt',.70,1.2],fall:['Tyngd nedåt',.70,1.6],hang:['Tyngd vid toppen',.65,1.7],window:['Toppens fönster',.40,1.35],tap:['Tyngd vid kort tryck',.65,1.1],trick:['Tyngd under trick',.65,1],drop:['Nedsläpp efter höga hopp',1,1.4]};
  const inputs={};
  const reada=()=>{ for(const k of Object.keys(inputs)){inputs[k].input.value=FEEL[k];inputs[k].value.textContent=Math.round(FEEL[k]*100)+'%';} };
  const button=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=fn;b.style.cssText='padding:7px;margin:3px;border:1px solid #b2d8ff88;background:#30456b;color:white;border-radius:7px;font:inherit;cursor:pointer';return b;};
  for(const [name,label] of [['flow','Quick Flow'],['latt','Airtime (förra)'],['tidigare','Light Control'],['rapp','Rapp (Unity-idé)']]) e.append(button(label,()=>{feelPreset(name);reada();}));
  for(const [key,[label,min,max]] of Object.entries(fields)){
    const row=document.createElement('label'), title=document.createElement('span'), value=document.createElement('output'), input=document.createElement('input');
    row.style.cssText='display:grid;grid-template-columns:1fr auto;align-items:center;margin-top:8px;gap:3px';title.textContent=label;
    input.type='range';input.min=min;input.max=max;input.step=.01;input.style.cssText='grid-column:1/3;width:100%;margin:0;accent-color:#74d6fd;touch-action:none';
    input.setAttribute('aria-label',label);input.oninput=()=>{FEEL[key]=Number(input.value);value.textContent=Math.round(FEEL[key]*100)+'%';};
    row.append(title,value,input);e.append(row);inputs[key]={input,value};
  }
  if(wallTest)e.append(button('Prova markerad vägg',()=>{e.open=false;wallTest();}));
  const p=document.createElement('p');p.style.cssText='font-size:11px;color:#c9e6f4;margin:8px 0 0';p.textContent='100 % = neutral faktor. Nedsläpp ökar först efter toppen på ett högt hopp. Korttryck och trick visar faktisk tyngdfaktor. Värden återställs när sidan laddas om.';e.append(p);
  const copy=button('Kopiera värden',async()=>{try{await navigator.clipboard.writeText(JSON.stringify(FEEL));copy.textContent='Kopierat';}catch{copy.textContent=JSON.stringify(FEEL);}});e.append(copy);
  for(const name of ['pointerdown','pointerup','pointermove','pointercancel','touchstart','touchend','wheel','keydown','keyup'])e.addEventListener(name,ev=>ev.stopPropagation());
  reada();document.body.append(e);
}
