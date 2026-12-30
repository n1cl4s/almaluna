// The feel lab is in-memory only. Presets do not alter scored/locked bounce arcs.
export const FEEL_PRESETS = {
  tidigare: { acc:1, brake:1, rise:1, fall:1, hang:1, window:1, tap:.90, trick:1, drop:1 },
  latt: { acc:1, brake:1, rise:.92, fall:.92, hang:1, window:1, tap:.82, trick:.76, drop:1 },
  // Keep the accepted run curve; halve the gravity/tap/trick changes.
  flow: { acc:1, brake:1, rise:.96, fall:.96, hang:1, window:1, tap:.86, trick:.88, drop:1.20 },
  rapp: { acc:1, brake:1.30, rise:.95, fall:1.28, hang:1.25, window:.60, tap:.90, trick:.76, drop:1 },
};
export const FEEL = { ...FEEL_PRESETS.flow };
export const feelPreset = namn => { if (FEEL_PRESETS[namn]) Object.assign(FEEL,FEEL_PRESETS[namn]); };
const clamp = (x,a=0,b=1) => Math.max(a,Math.min(b,x));
const smooth = (a,b,x) => {const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export function friTyngd(vy, hall, rytm, spec, G=29.5) {
  const upp=vy>0;
  if (upp && !hall) return G*(rytm?1.5:2.15)*FEEL.tap*FEEL.rise;
  const hang = hall && Math.abs(vy) < (rytm?spec.hangV:2.5)*FEEL.window;
  const bas = rytm ? (hang ? spec.upp*spec.hang*FEEL.hang : upp?spec.upp:spec.ner) :
    hang ? G*(upp ? .52 : .58)*FEEL.hang : G*(upp?1:1.28);
  return bas*(upp?FEEL.rise:FEEL.fall);
}
// After a high apex, blend in more downward acceleration only once descending.
// Short hops, rising motion and the brief pause around the apex remain untouched.
export const snabbNer = (vy, hojd) => 1+(FEEL.drop-1)*smooth(1.8,3.2,hojd)*smooth(.8,4.2,-vy);
export const trickTyngd = (kvar,vy=0) => {
  const slapp = FEEL.drop > 1 ? 1-smooth(.8,4.2,-vy) : 1;
  return 1-(1-FEEL.trick)*clamp(kvar/.24)*slapp;
};
export const trickAvstamp = () => 1+.10*clamp((1-FEEL.trick)/.24,0,1.4);
