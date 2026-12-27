// Utmana en kompis: spöket av det bästa varvet packas i en länk. Den som öppnar länken möter spöket på samma bana.
// Ett varv blir ungefär en till två tusen tecken: några lägen i sekunden, och bara skillnaden mot förra läget.
const { round, min, max, floor, abs } = Math, HZ = 10, SKALA = 20, NYCKEL = 'alma3d-utmaning', klamma = v => max(-127, min(127, v));
/** d: Int16 med x, y och flaggor, tio gånger i sekunden. Ger text som kan stå i en adress */
export function packaLank({ tid, luna, d }) {
  const n = floor(d.length / 3), hz = max(2, min(4, floor(620 / (n / HZ)))), m = floor((n - 1) / HZ * hz) + 1, u = new Uint8Array(10 + m * 3), v = new DataView(u.buffer);
  u[0] = 1; u[1] = hz; u[2] = luna ? 1 : 0; v.setUint16(3, floor(tid * 100) >> 8); u[5] = floor(tid * 100) & 255; v.setInt16(6, d[0]); v.setInt16(8, d[1]);
  let x = d[0], y = d[1]; for (let i = 0; i < m; i++) { const j = min(n - 1, round(i * HZ / hz)) * 3, dx = klamma(d[j] - x), dy = klamma(d[j + 1] - y); x += dx; y += dy; v.setInt8(10 + i * 3, dx); v.setInt8(11 + i * 3, dy); u[12 + i * 3] = d[j + 2]; }
  let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function packaUppLank(s) {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')), u = Uint8Array.from(b, c => c.charCodeAt(0)), v = new DataView(u.buffer); if (u[0] !== 1 || !(u[1] >= 2 && u[1] <= 10) || u.length < 22) return null;
  const hz = u[1], m = floor((u.length - 10) / 3), X = [], Y = []; let x = v.getInt16(6), y = v.getInt16(8); for (let i = 0; i < m; i++) { X.push(x += v.getInt8(10 + i * 3)); Y.push(y += v.getInt8(11 + i * 3)); }
  // mjuk linje mellan lägena, så att hoppen blir runda igen
  const L = [], n = floor((m - 1) * HZ / hz), kurva = (A, i, e) => { const a = A[max(0, i - 1)], p = A[i], q = A[min(m - 1, i + 1)], r = A[min(m - 1, i + 2)]; return abs(q - p) > 100 || abs(p - a) > 100 || abs(r - q) > 100 ? p + (q - p) * e : .5 * (2 * p + (q - a) * e + (2 * a - 5 * p + 4 * q - r) * e * e + (3 * p - a - 3 * q + r) * e * e * e); };
  for (let k = 0; k <= n; k++) { const q = k * hz / HZ, i = min(m - 1, floor(q)), e = q - i; L.push(round(kurva(X, i, e)), round(kurva(Y, i, e)), u[12 + i * 3] & 31); }
  return { tid: (v.getUint16(3) * 256 + u[5]) / 100, luna: u[2], d: new Int16Array(L) };
}
// en öppnad länk: spöket läggs undan för besöket och adressen städas
try { const q = new URLSearchParams(location.search).get('u'), i = q ? q.indexOf('.') : -1; if (i > 0 && /^[a-z]+$/.test(q.slice(0, i))) { sessionStorage.setItem(NYCKEL, q); sessionStorage.removeItem('alma3d-direkt'); history.replaceState(null, '', location.pathname + location.search + '#' + q.slice(0, i)); } } catch { /* inbäddad eller trasig länk */ }
/** Kompisens varv, eller null */
export const utmaningen = () => { try { const q = sessionStorage.getItem(NYCKEL), i = q.indexOf('.'), r = packaUppLank(q.slice(i + 1)); return r && r.tid > 1 ? { id: q.slice(0, i), ...r } : null; } catch { return null; } };
export const slutUtmanad = () => { try { sessionStorage.removeItem(NYCKEL); } catch {} };
/** Öppnar telefonens delaruta, annars kopieras länken. Ger 'delad', 'kopierad' eller '' */
export const dela = async (id, varv, text) => {
  const url = location.origin + location.pathname + '?u=' + id + '.' + packaLank(varv);
  if (navigator.share) { try { await navigator.share({ title: 'Alma & Luna', text, url }); return 'delad'; } catch (e) { if (e.name === 'AbortError') return ''; } }
  try { await navigator.clipboard.writeText(text + ' ' + url); return 'kopierad'; } catch { return ''; }
};
