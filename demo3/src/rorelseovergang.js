// Animation-only motion estimates. The simulation owns all movement and timing.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = (a,b,x) => {const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
export function motionStep(prev, s, dt, normal) {
  const v=Number.isFinite(s.vx)?s.vx:0, speed=Math.abs(v), dir=s.dir||1;
  const active=normal && !!s.mark, was=!!prev?.active;
  const changed=active && was && dir!==prev.dir;
  // A facing flip must not become a one-frame acceleration spike.
  const raw=active && was && !changed ? clamp((v-prev.v)/Math.max(dt,.004),-45,45) : 0;
  const acc=(prev?.acc||0)+(raw-(prev?.acc||0))*(1-Math.exp(-dt*12));
  const turn=active ? changed ? .28 : Math.max(0,(prev?.turn||0)-dt) : 0;
  return {v,dir,active,normal,acc,turn,
    launch:normal && !s.mark && was,
    land:active && !!prev?.normal && !was,
    speed,
    turning:smooth(0,.20,turn)};
}
// Choose the landing foot that is already further forward, not an arbitrary
// half-cycle. Keep the unbounded gait phase close to where it was paused.
export function landingPhase(ph, leftZ, rightZ) {
  const offset=leftZ>=rightZ?0:.5;
  return Math.round(ph-offset)+offset;
}

// Predict contact visually from the existing ground height; never move the player.
export function landingReadiness(prev, s, dt, normal) {
  if (!normal || s.mark || s.hand || s.hander || s.volt || s.tryckt || !(s.vy < -.65)) return 0;
  const gap=s.landGap, valid=Number.isFinite(gap) && gap>=-.12;
  const time=valid?Math.max(0,gap)/Math.max(2,-s.vy):Infinity;
  const target=1-smooth(.045,.23,time);
  return prev+(target-prev)*(1-Math.exp(-dt*(target>prev?24:18)));
}
