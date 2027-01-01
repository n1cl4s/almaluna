// Framing policy, separate from player physics and authored camera sequences.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
const ease=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export const NARBILD = 5.25;
export const NORMAL_ZOOM = .85; // 15% shorter distance in ordinary gameplay
export const EXTRA_CLOSE = .45; // additional resting close-up, after normal zoom
export function framingScale(q) {
  // A zoom preference must never override the view needed for a specific scene.
  const reveal = q.scripted || q.vista || q.danger || q.combo || q.blocked ? 1 : Math.max(
    q.ground ? 0 : smooth(5,15,q.vertical || 0),
    q.ground ? 0 : smooth(2.5,6,q.jumpHeight || 0),
    smooth(3.0,5.5,q.gap || 0),
    smooth(1.0,3.8,q.heightGap || 0));
  return NORMAL_ZOOM + (1-NORMAL_ZOOM)*reveal;
}
export function cameraDistance(original, adapt) {
  return original*adapt.scale - EXTRA_CLOSE*adapt.close;
}
export function kameraFlyt(kam, dt, q) {
  const standing = q.ground && !q.intent && q.speed < (kam.ro > .65 ? .72 : .38)
    && !q.blocked && !q.vista && !q.combo && q.gap < ((q.aspect||1.77)<1.5 ? 2.4 : 3.0) && q.heightGap < 1.25 && q.followerSpeed < .65;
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
  return {close:q.scripted?0:kam.nara,wide:q.scripted?0:kam.vid,scale:framingScale(q)};
}
export function cameraLead(dir,vx,close,partnerOffset=0) {
  const normal=dir*2.35+clamp(vx,-9,12)*.27;
  const together=clamp(partnerOffset*.5,-1.35,1.35)+dir*.35;
  return normal+(together-normal)*clamp(close);
}
