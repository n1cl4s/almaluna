// Face-only anticipation. Explicit story, interaction and aiming cues win.
const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
const smooth = (a,b,x) => {const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
export function naturligBlick(s, alma, out) {
  const ordinary = !s.pose && !s.akt && !s.svim && !s.ihop && !s.simma && !s.dyk && !s.hang && !s.rygg && !s.skate && !s.rutsch && !s.skadad && !s.hand && !s.blund;
  const speed=ordinary?smooth(.5,Math.max(1,s.max||8),Math.abs(s.vx||0)):0;
  out[0]=(s.dir||1)*speed*(alma ? .22 : .16);
  out[1]=ordinary && !s.mark ? clamp(-(s.vy||0)/18,-.34,.40) : 0;
  return out;
}
// Timer counts down to the end of a blink: rapid closure, gentler reopening.
export function blinkForm(remaining, alma) {
  const span=alma ? .145 : .175, shut=alma ? .043 : .052;
  if(remaining>=span || remaining<=0)return 0;
  const age=span-remaining;
  return age<shut?smooth(0,shut,age):1-smooth(shut,span,age);
}
