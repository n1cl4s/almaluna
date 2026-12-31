// A shared reachable wrist target, computed from the actual animated shoulders.
// Never ask just one sister to reach: both arm chains must be able to meet.
import * as T from 'three';
export const slowEnough = (S, F, holding) => Math.max(Math.abs(S.vx || 0), Math.abs(F.vx || 0)) < (holding ? 3.6 : 2.8);
export function handkontakt(a, b, out, shoulders = [new T.Vector3(), new T.Vector3()], dt = 0) {
  if (!a.mesh.visible || !b.mesh.visible || !a.bones || !b.bones) return null;
  const side = (f, o) => (o.pos.x - f.pos.x) * Math.cos(f.yaw) - (o.pos.z - f.pos.z) * Math.sin(f.yaw) > 0 ? 'L' : 'R';
  const sa = side(a,b), sb = side(b,a), A = a.bones[a.B['arm'+sa]], B = b.bones[b.B['arm'+sb]];
  if (!A || !B) return null;
  const [pa,pb] = shoulders;
  pa.setFromMatrixPosition(A.matrixWorld); pb.setFromMatrixPosition(B.matrixWorld);
  const ra = a.arm * a.storlek * .88, rb = b.arm * b.storlek * .88;
  const d = pa.distanceTo(pb);
  if (!(ra > 0 && rb > 0) || d > ra + rb - .06) return null;
  out.copy(pa).lerp(pb, ra/(ra+rb));
  // Lower the contact toward hip height, but never beyond either arm's reach.
  const y = out.y - Math.min(ra,rb)*.72;
  for (let i=0;i<8;i++) { const next = out.y + (y-out.y)*.4; const old = out.y; out.y=next;
    if(out.distanceTo(pa)>ra || out.distanceTo(pb)>rb) { out.y=old; break; }
  }
  // One frame of shared horizontal travel; avoid chasing a stale target.
  out.x += (a.vel.x+b.vel.x)*.5*dt;
  return [sa,sb];
}
