// A small, opt-in practice route. The tracker observes the real game events;
// it never changes the controller, combo timers, or scoring.
export const FLOW_PADS = [[9.5, 1.45], [17.5, 2.2], [25.5, 3.1], [33.5, 4.1], [41.5, 5.2], [49.5, 4.4]];
export const FLOW_FINISH = { x0: 55.8, x1: 70, y: 3.5 };
export function momentumflow(getRoute) {
  if (new URLSearchParams(location.search).get('flow') !== 'showcase') return {reset(){},perfect(){},swap(){},land(){},step(){}};
  const panel = document.createElement('div');
  panel.className = 'momentum-flow';
  panel.hidden = true;
  panel.innerHTML = '<div class="mf-title">MÅNSKENSFLÖDE <span></span></div><div class="mf-cue"></div><div class="mf-steps"><i></i><i></i><i></i><i></i></div>';
  {
    const style = document.createElement('style');
    style.textContent = '.momentum-flow{position:fixed;left:14px;top:76px;z-index:25;max-width:min(230px,40vw);color:#e6fff6;background:linear-gradient(125deg,#092536cc,#102134bb);border:1px solid #79e1d36b;border-radius:10px;padding:8px 11px;box-shadow:0 3px 20px #0005;font:600 13px/1.3 system-ui,sans-serif;pointer-events:none}.momentum-flow[hidden]{display:none}.mf-title{font-size:10px;letter-spacing:1.6px;color:#a6e9e2;display:flex;justify-content:space-between;gap:12px}.mf-cue{margin:4px 0 7px}.mf-steps{display:flex;gap:4px}.mf-steps i{height:3px;flex:1;background:#ffffff25;border-radius:3px}.mf-steps i.done{background:#a6ffda;box-shadow:0 0 6px #a6ffda77}@media(max-height:500px){.momentum-flow{top:60px;font-size:11px;padding:6px 9px;max-width:38vw}.mf-cue{margin:3px 0 5px}}';
    document.head.append(style); document.body.append(panel);
  }
  const cue = panel.querySelector('.mf-cue'), count = panel.querySelector('span'), pips = [...panel.querySelectorAll('i')];
  let chain=0, swapped=false, landed=false, complete=false, trail=0, last='';
  const reset = () => { chain=0; swapped=landed=complete=false; trail=0; last=''; panel.hidden=true; };
  const relevant = s => { const route=getRoute(); return route && s.x >= route.pads[0][0]-2 && s.x <= route.end; };
  return {
    reset,
    perfect(s,n) { if (relevant(s) && !landed) chain=n; },
    swap(s) { if (relevant(s) && !landed && chain>0) swapped=true; },
    land(s,p) { const route=getRoute(); if (route && !landed && p===route.finish && s.topp>=4 && swapped) landed=true; },
    step(dt,s,playing,particles) {
      const route=getRoute(); if (!route) { panel.hidden=true; return; }
      panel.hidden = !playing || s.x>route.end+12 || s.dod>0;
      if (!playing) return;
      if (!landed && s.topp===0) { chain=0; swapped=false; }
      if (landed && s.simma && s.x>route.end-1) complete=true;
      const active = s.x < route.pads[0][0]-2 ? 'Spring → och hoppa mot maneten' : complete ? 'Flöde klart! Fortsätt under ytan' : landed ? 'High five! Spring ut i sjön' : chain>=4 && swapped && s.x>route.pads.at(-2)[0] ? 'Landa på det lysande bladet' : chain>=2 && !swapped ? 'Byt syster i luften!' : s.simma ? 'Simma vidare eller starta om' : 'Tryck hopp precis före varje studs';
      const stage = complete?4:landed?3:chain>=4&&swapped?2:chain>0?1:0;
      const key = active+'|'+stage+'|'+chain;
      if(key!==last) { last=key; cue.textContent=active; count.textContent=chain?chain+'×':''; pips.forEach((p,i)=>p.classList.toggle('done',i<stage)); }
      // Fixed-rate, velocity-directed comet trail; limited emission and no camera shake.
      if (s.kedja>=2 && Math.abs(s.vx)>3 && relevant(s) && !s.simma) {
        trail+=dt; if(trail>=.045) { trail%=.045; particles.ny({x:s.x-Math.sign(s.vx)*.35,y:s.y+.66,z:.25,vx:-s.vx*.24,vy:-s.vy*.14,dr:2.4,s:.17+Math.min(s.kedja,6)*.014,vs:-.26,a:.68,T:.38,k:1,f:s.vem==='alma'?'#9de9ff':'#ffb9e8'}); }
      } else trail=0;
    },
    get state() { return { chain, swapped, landed, complete }; }
  };
}
