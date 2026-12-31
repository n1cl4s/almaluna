// Independent atmosphere pass. Compare the approved natural character look with
// ?env=original; no changes to movement, level geometry or the girls' materials.
export const NY_MILJO = typeof location === 'undefined' || new URLSearchParams(location.search).get('env') !== 'original';
const DROM = new Set(['lysskog','mansjo','mansjois','klockgrotta','molnriket','svamptrippen','dimdjungel','ljustrad','drom','morkskogen']);
const NATT = new Set(['skuggstad','skuggstaden','nojesfaltet','nattemporia','fallet','skuggslottet','konsert','klock','hemresan']);
const LJUSA = new Set(['skolgard','emporia','skatepark','planen','cykel','godis','choklad','glass','glassmalt','sockervadd','bakverk','orkester','godisbutik']);
export function miljoProfil(id) {
  // Bright worlds remain recognizable; the dream worlds are the strongest.
  if (DROM.has(id)) return { natt: id === 'molnriket' ? .72 : .96, matning: .90, dis: .60, markLjus: .36, sma: .90 };
  if (NATT.has(id)) return { natt: .82, matning: .72, dis: .72, markLjus: .34, sma: .65 };
  if (LJUSA.has(id)) return { natt: .25, matning: .50, dis: .80, markLjus: .17, sma: .34 };
  return { natt: .45, matning: .62, dis: .72, markLjus: .25, sma: .55 };
}
// The final film pass uses the actual camera-space position and depth for each
// pixel. The brightness field follows both sisters, never a screen-space halo.
export const LOKALT_LJUS_GLSL = `
  vec3 nedtoning(vec2 q, float z, vec3 o){
    vec4 r = iP * vec4(q * 2. - 1., .5, 1.);
    vec3 p = vec3(r.xy / -r.z * z, -z);
    float na = 0., kropp = 0.;
    for (int i = 0; i < 2; i++) {
      if (uG[i].z > -.51) continue;
      vec3 d = p - uG[i];
      float l = length(d / vec3(5.2, 4.1, 4.4));
      na = max(na, 1. - smoothstep(.16, 1., l));
      vec2 a = abs(r.xy / -r.z * (-uG[i].z) - uG[i].xy);
      float f = (1. - smoothstep(.60, .95, a.x)) * (1. - smoothstep(1.05, 1.35, a.y));
      kropp = max(kropp, f * (1. - smoothstep(.65, 1.25, abs(d.z))));
    }
    float lum = dot(o, vec3(.2126, .7152, .0722));
    float glod = smoothstep(.55, .96, max(o.r, max(o.g, o.b)));
    float bak = smoothstep(fokL + 2.0, fokL + 16., z);
    float fram = 1. - smoothstep(fok - 5., fok - 1.6, z);
    float djup = max(bak, fram);
    float golv = mix(.77, .43, uNatt) * mix(1., .74, djup);
    // Keep fine midtones, bright objects, hazards and the contrast of silhouettes.
    golv = mix(golv, .85, glod * .72);
    float narljus = mix(golv, .99, na * (1. - .15 * djup));
    narljus = max(narljus, mix(.30, .40, smoothstep(.05, .40, lum)));
    return vec3(mix(narljus, .90, kropp));
  }`;
