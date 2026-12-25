// De hemliga stjärnspåren: tre per bana, och de syns inte. Det enda som avslöjar dem är ett litet glimt på det man studsar på.
// Studsar man perfekt där tänds en smal rad guldstjärnor längs den bana hoppet får. Tre perfekta studsar i rad tar hela spåret, en miss släcker det igen.
import * as T from 'three'; import { tyngd } from './studsvag.js';
const { min, max, abs, sin, cos, PI, floor } = Math, HOPP = 3, PER = 5, N = HOPP * PER + PER, NYCKEL = 'alma3d-stjarnspar', DT = 1 / 120; export const SPAR = 3;
const las = () => { try { return JSON.parse(localStorage.getItem(NYCKEL) || '{}'); } catch { return {}; } };
/** Vilka spår som är hittade på en bana, till exempel [0, 2]. */
export const hittade = id => las()[id] || [];
/** Väljer ut var spåren ligger: tre ställen, jämnt fördelade, där fyra studsar i rad ligger lagom långt ifrån varandra. */
export const valjSpar = V => { const ok = []; if (!V) return ok; for (let i = 0; i + HOPP < V.length; i++) { let bra = 1; for (let k = 0; k <= HOPP; k++) { const a = V[i + k], b = V[i + k + 1]; if (a.typ === 'kana' || a.typ === 'mal' || a.h || k < HOPP && !(b.x - a.x > 4 && b.x - a.x < 12.5)) bra = 0; } if (bra) ok.push(i); }
  const ut = []; for (const u of [.12, .5, .88]) { const i = ok[floor(u * ok.length)]; if (i !== undefined && ut.every(q => abs(q - i) > HOPP)) ut.push(i); } return ut; };
export function stjarnspar({ scen, P, ljud, visa, poang }) {
  const s = new T.Shape(); for (let i = 0; i <= 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? .085 : .175; s[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); }
  const g = new T.ExtrudeGeometry(s, { depth: .04, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1 }).translate(0, 0, -.02), nat = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: '#ffd75a', fog: false }), N); nat.frustumCulled = false; nat.castShadow = false; nat.count = 0; scen.add(nat);
  const L = Array.from({ length: N }, () => ({ x: 0, y: 0, pa: 0, s: 0 })), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V3 = new T.Vector3(), S3 = new T.Vector3(); let bana = null, V = null, start = [], id = '', har = [], nu = null, nasta = 0, glimT = 0;
  const slack = () => { nu = null; for (const q of L) q.pa = 0; };
  const klart = S => { const k = nu.k; slack(); const ny = !har.includes(k); if (ny) { har = [...har, k].sort(); try { const a = las(); a[id] = har; localStorage.setItem(NYCKEL, JSON.stringify(a)); } catch { /* låst lagring */ } } poang(ny ? 500 : 150); visa(ny ? `Hemligt stjärnspår  ${har.length}/${start.length}` : 'Stjärnspår!'); ljud.glim(); P.gnistor(S.x, S.y + 1, 12, '#ffe27a', 4); };
  return {
    get nu() { return nu; }, get start() { return start; }, get har() { return har; }, L, slack: () => { slack(); for (const q of L) q.s = 0; nat.count = 0; },
    bana(b, namn) { bana = b; id = namn; V = b.studsvag; start = valjSpar(V); har = hittade(id).filter(k => k < start.length); this.slack(); },
    /** Anropas vid varje perfekt studs, när nästa hopp är uträknat. */
    perfekt(S) {
      if (!V || !S.sikte || S.styr) return; const vid = V.findIndex(n => abs(n.x - S.x) < 2.2); if (vid < 0) return;
      if (nu) { if (vid !== start[nu.k] + nu.h + 1) return slack(); nu.h++; if (nu.h >= HOPP) return klart(S); } else { const k = start.indexOf(vid); if (k < 0) return; nu = { k, h: 0, n: 0, T: 0 }; }
      // stjärnorna läggs exakt där hon kommer att flyga
      const m = S.sikte, x1 = m.mx - (m.kort || 0), H = []; let y = S.y, v = m.vy; for (let t = 0; t < 1.7; t += DT) { v = max(v - tyngd(v, true) * DT, -17.5); y += v * DT; H.push(y); if (v < 0 && y <= m.my + .2) break; } nu.T = 0;
      for (let i = 0; i < PER; i++) { const u = .2 + .15 * i, q = L[nasta = (nasta + 1) % N]; Object.assign(q, { x: S.x + (x1 - S.x) * u, y: H[min(H.length - 1, floor(u * H.length))] + .95, pa: 1, s: 0, vid: i * .05 }); }
    },
    miss() { if (nu) slack(); },
    steg(dt, t, S, spelar) {
      if (nu) { nu.T += dt; if (!spelar || S.dod > 0 || S.styr || nu.T > 2.6 || !S.kedja) slack(); }
      // glimten: bara när man är nära, och bara på spår man inte har hittat
      if (spelar && V && (glimT -= dt) < 0) { glimT = 1.1 + Math.random() * .5; start.forEach((i, k) => { const n = V[i]; if (har.includes(k) || nu?.k === k || abs(n.x - S.x) > 13) return; const y = (n.p?.yAt?.(n.x) ?? n.y) + .25; for (let j = 0; j < 2; j++) P.ny({ x: n.x + (Math.random() - .5) * .9, y: y + Math.random() * .4, z: .5, vy: .35, s: .30, vs: -.18, k: 1, a: .95, T: .75, f: '#ffe9a0' }); }); }
      let n = 0; for (const q of L) { if (q.pa && spelar && abs(q.x - S.x) < .65 && abs(q.y - S.y - .9) < 1.3) { q.pa = 0; if (nu) { ljud.stjarna(nu.n % 5 === 4 ? nu.n - 1 : nu.n); nu.n++; } poang(10); P.gnistor(q.x, q.y, 4, '#ffe27a', 2.4); } if (q.pa && (q.vid -= dt) > 0) continue; q.s += ((q.pa ? 1 : 0) - q.s) * (1 - Math.exp(-(q.pa ? 12 : 9) * dt)); if (q.s < .03) continue;
        M.compose(V3.set(q.x, q.y + .03 * sin(t * 3 + q.x), .05), Q.setFromEuler(E.set(0, .5 * sin(t * 2.2 + q.x), 0)), S3.setScalar(q.s)); nat.setMatrixAt(n++, M); } if (n || nat.count) nat.instanceMatrix.needsUpdate = true; nat.count = n; },
  };
}
