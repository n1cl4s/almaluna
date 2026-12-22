// Studsvägen: räknar ut bågen från en punkt till nästa studshinder. Används av styrningen och när stjärnorna läggs ut.
export const BG = 27; // tyngdkraften i bågen
export function bage(x, y, n) {
  let T = Math.min(1.2, Math.max(.60, (n.x - x) / 8.7)), m = [n.x, n.y];
  for (let i = 0; i < 12; i++) { if (n.sikt) m = n.sikt(T); const dy = m[1] - y, v = dy / T + BG * T / 2; if (v > 0 && v * v / (2 * BG) >= Math.max(dy, 0) + (n.typ === 'kana' ? .55 : .9)) break; T += .05; }
  if (n.sikt) m = n.sikt(T);
  return { n, t: 0, T, x, y, mx: m[0], my: m[1], vx: (m[0] - x) / T, vy: (m[1] - y) / T + BG * T / 2 };
}
