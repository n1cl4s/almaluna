// Face-only anticipation. Explicit story, interaction and aiming cues win.
const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
const smooth = (a,b,x) => {const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const vanlig = s => !s.pose && !s.akt && !s.svim && !s.ihop && !s.simma && !s.dyk && !s.hang && !s.rygg && !s.skate && !s.rutsch && !s.skadad && !s.hand && !s.hander && !s.blund && !s.glid && !s.kryp && !s.volt && !s.tryckt;
// More deliberate eye focus shortly before a surface contact, based on time
// to the actual ground underneath the rendered figure.
export function landningsblick(s) {
  if (!vanlig(s) || s.mark || !(s.vy<-.65) || !Number.isFinite(s.landGap) || s.landGap<-.12) return 0;
  return 1-smooth(.05,.27,Math.max(0,s.landGap)/Math.max(2,-s.vy));
}
export function naturligBlick(s, alma, out) {
  const ordinary=vanlig(s);
  const speed=ordinary?smooth(.5,Math.max(1,s.max||8),Math.abs(s.vx||0)):0;
  const landing=landningsblick(s);
  out[0]=(s.dir||1)*speed*(alma ? .28 : .23);
  const height=ordinary && !s.mark ? clamp(-(s.vy||0)/18,-.34,.40) : 0;
  out[1]=height+( (alma?.68:.60)-height)*landing;
  return out;
}
// The existing bounce target tells the eyes where the next pad is, not the
// controller where to move. Keep horizontal and vertical angles bounded.
export function malblick(x,y,target,out=[0,0]) {
  const dx=target?.mx-x, dy=target?.my-y-1;
  if (!Number.isFinite(dx)||!Number.isFinite(dy)) {out[0]=out[1]=0;return out;}
  const d=Math.hypot(dx,dy)||1;
  out[0]=clamp(dx/d*.34,-.34,.34);
  out[1]=clamp(-dy/d,-.65,.78);
  return out;
}
// Timer counts down to the end of a blink: rapid closure, gentler reopening.
export function blinkForm(remaining, alma) {
  const span=alma ? .145 : .175, shut=alma ? .043 : .052;
  if(remaining>=span || remaining<=0)return 0;
  const age=span-remaining;
  return age<shut?smooth(0,shut,age):1-smooth(shut,span,age);
}
