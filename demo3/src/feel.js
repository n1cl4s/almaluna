// The feel lab is in-memory only. Presets do not alter scored/locked bounce arcs.
export const FEEL_PRESETS = {
  tidigare: { acc:1, brake:1, rise:1, fall:1, hang:1, window:1, tap:.90, trick:1 },
  latt: { acc:1, brake:1, rise:.92, fall:.92, hang:1, window:1, tap:.82, trick:.76 },
  rapp: { acc:1, brake:1.30, rise:.95, fall:1.28, hang:1.25, window:.60, tap:.90, trick:.76 },
};
export const FEEL = { ...FEEL_PRESETS.latt };
export const feelPreset = namn => { if (FEEL_PRESETS[namn]) Object.assign(FEEL,FEEL_PRESETS[namn]); };
export function friTyngd(vy, hall, rytm, spec, G=29.5) {
  const upp=vy>0;
  if (upp && !hall) return G*(rytm?1.5:2.15)*FEEL.tap*FEEL.rise;
  const hang = hall && Math.abs(vy) < (rytm?spec.hangV:2.5)*FEEL.window;
  const bas = rytm ? (hang ? spec.upp*spec.hang*FEEL.hang : upp?spec.upp:spec.ner) :
    hang ? G*(upp ? .52 : .58)*FEEL.hang : G*(upp?1:1.28);
  return bas*(upp?FEEL.rise:FEEL.fall);
}
export const trickTyngd = kvar => 1-(1-FEEL.trick)*Math.min(1,Math.max(0,kvar/.24));
