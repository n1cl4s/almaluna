// Framing policy, separate from player physics and authored camera sequences.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
const ease=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export const NARBILD = 4.25; // previous resting distance offset was 3.0
export function kameraFlyt(kam, dt, q) {
  const standing = q.ground && !q.intent && q.speed < (kam.ro > .65 ? .72 : .38)
    && !q.blocked && !q.vista && !q.combo && q.gap < 3.3 && q.heightGap < 1.25 && q.followerSpeed < .65;
  kam.ro=standing?(kam.ro||0)+dt:0;
  const close=kam.ro>.70?1:0;
  kam.nara=ease(kam.nara||0,close,close?1.8:6.5,dt);
  // Only free gameplay gets this small extra margin. Authored views already
  // have their own distance and don't need a second zoom-out applied to them.
  const anticipatory=q.scripted||q.vista?0:Math.max(
    1.2*smooth(4.5,9,q.speed),
    q.ground?0:1.55*smooth(4,17,q.vertical),
    1.2*smooth(2.4,5.5,q.gap),
    q.danger ? .85 : 0);
  kam.vid=ease(kam.vid||0,anticipatory,anticipatory>(kam.vid||0)?4.5:1.8,dt);
  return {close:q.scripted?0:kam.nara,wide:q.scripted?0:kam.vid};
}
export function cameraLead(dir,vx,close,partnerOffset=0) {
  const normal=dir*2.35+clamp(vx,-9,12)*.27;
  const together=clamp(partnerOffset*.5,-1.35,1.35)+dir*.35;
  return normal+(together-normal)*clamp(close);
}
