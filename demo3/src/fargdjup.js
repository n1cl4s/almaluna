// Final display-referred grade: deepen existing colors without replacing
// them. All map materials, palettes, lighting, fog and scenery stay on main.
// ?palette=main disables this grade independently of ?glow=original.
export const FARGDJUP = typeof location==='undefined'||new URLSearchParams(location.search).get('palette')!=='main';

// Reference version of the GLSL below, used for deterministic color tests.
// Affine RGB changes preserve HSV hue; no tint, per-channel curve or clipping.
const sat = v=>Math.max(0,Math.min(1,v));
const mix = (a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t);};
export function fargdjup(c, baseMax, natt, figur=0){
  const v=Math.max(...c), m=Math.min(...c);
  if(v<.0001)return c.slice();
  const s=(v-m)/v;
  const fri=1-ss(.12,.85,figur);
  const lev=ss(.018,.11,v);
  const styr=mix(.40,.80,sat(natt))*lev;
  const rik=s+styr*s*(1-s);
  const f=s>.0001?rik/s:1;
  const mid=ss(.035,.18,v)*(1-ss(.66,.95,baseMax));
  const skala=1-mix(.13,.26,sat(natt))*mid;
  return c.map(k=>mix(k,(v+(k-v)*f)*skala,fri));
}
export const FARGDJUP_GLSL = `
  vec3 fargdjup(vec3 c, float baseMax, float natt, float figur){
    float v=max(c.r,max(c.g,c.b)), m=min(c.r,min(c.g,c.b));
    if(v<.0001) return c;
    float s=(v-m)/v;
    float fri=1.-smoothstep(.12,.85,figur);
    float lev=smoothstep(.018,.11,v);
    float styr=mix(.40,.80,clamp(natt,0.,1.))*lev;
    float rik=s+styr*s*(1.-s);
    float f=s>.0001?rik/s:1.;
    float mid=smoothstep(.035,.18,v)*(1.-smoothstep(.66,.95,baseMax));
    float skala=1.-mix(.13,.26,clamp(natt,0.,1.))*mid;
    return mix(c,(vec3(v)+(c-vec3(v))*f)*skala,fri);
  }`;
