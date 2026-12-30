// Bara en gemensam handposition som båda faktiskt kan nå.
// Benmatriserna kommer från senaste färdiga posen, med figurens skala.
const clamp = x => Math.max(0, Math.min(1, x));
const ss = (a,b,x) => { const t = clamp((x-a)/(b-a)); return t*t*(3-2*t); };
export function handkontakt(a, b, p) {
  const hitta = f => {
    if (!f.mesh.visible || !(f.arm > 0) || !(f.storlek > 0)) return null;
    const armar = ['L','R'].map(sida => {
      const m = f.bones[f.B['arm'+sida]]?.matrixWorld.elements;
      if (!m) return { sida, r: Infinity };
      return { sida, r: Math.hypot(p.x-m[12],p.y-m[13],p.z-m[14])/(f.arm*f.storlek) };
    });
    return armar[0].r <= armar[1].r ? armar[0] : armar[1];
  };
  const A=hitta(a), B=hitta(b);
  if (!A || !B) return null;
  const r=Math.max(A.r,B.r), k=1-ss(.83,.96,r);
  return k > .01 ? { a:A.sida, b:B.sida, k } : null;
}
