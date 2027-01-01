// A small reciprocal pause, timed independently of the camera and locomotion.
// Output is face-only; no pose, IK, position, sound or particles are requested.
const clamp = (v,a=0,b=1) => Math.max(a,Math.min(b,v));
const smooth = (a,b,t) => {const k=clamp((t-a)/(b-a));return k*k*(3-2*k);};
const special = s => !s || !s.mark || s.dod>0 || s.fast || s.styrd || s.kontakt || s.fangad || s.faller || s.simma || s.vatten || s.hang || s.vagn || s.skate || s.kanon || s.rutsch || s.kryp || s.glid || s.h?.simma || s.h?.hang || s.h?.rutsch || s.h?.kryp;
const free = (a,held) => !a.akt && !a.pose && (!a.hand || held) && !a.blick && !a.kant && (!a.min || a.min==='forundran');
export function systerblick() {
  let rest=0, spent=false, first='luna', leader=null;
  const gaze={alma:[0,0],luna:[0,0]};
  return {step(dt,c,FL,av,blocked=false) {
    const {S,folj:F}=c;
    if(!c.spelar || c.borta || c.duo || !F || c.inp || special(S) || special(F) || S.kedja || Math.abs(S.vx||0)>.28 || Math.abs(F.vx||0)>.32 || Math.abs(S.x-F.x)>2.0 || Math.abs(S.y-F.y)>.48 || !FL.alma.mesh?.visible || !FL.luna.mesh?.visible || leader!==null && leader!==S.vem) {
      rest=0;spent=false;leader=S.vem;return;
    }
    leader=S.vem;
    // One exchange per pause. If another action starts, do not restart it.
    const held=av.alma.hand?.systerhand && av.luna.hand?.systerhand && av.alma.hand.p===av.luna.hand.p;
    if(blocked || !free(av.alma,held) || !free(av.luna,held)) { if(rest>=.60)spent=true;rest=0;return; }
    if(spent)return;
    rest+=dt;
    if(rest>=1.68){spent=true;first=first==='alma'?'luna':'alma';return;}
    for(const q of ['alma','luna']) {
      const p=FL[q].pos, other=q==='alma'?'luna':'alma', o=FL[other].pos;
      if(Math.abs(o.x-p.x)<.12 || Math.abs(o.x-p.x)>2.2 || Math.abs(o.y-p.y)>.55)continue;
      const lag=q===first?0:.19, t=rest-lag;
      const k=smooth(.62,.92,t)*(1-smooth(1.13,1.48,t));
      if(k<.005)continue;
      const b=gaze[q];b[0]=clamp((o.x-p.x)*1.25,-1.15,1.15)*k;
      // Alma looks slightly up, Luna slightly down; compare actual floor levels.
      b[1]=clamp(-(o.y-p.y+(q==='alma'?.17:-.17))*.66,-.32,.32)*k;
      av[q].blick=b;av[q].socialSmile=k*(q==='alma'?.65:.48);
    }
  }};
}
