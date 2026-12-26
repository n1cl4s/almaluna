// Dagens utmaning: en bana och ett mål om dagen. Klarar man det får man mynt, och fler mynt ju fler dagar i rad.
import { MAL } from './mal.js';
const NYCKEL = 'alma3d-dagens', { round, max, min } = Math, HOPPA = ['planen', 'hemresan', 'godisbutik', 'cykel', 'nattemporia' /* borttagen */];
const dag = (d = 0) => { const t = new Date(); t.setDate(t.getDate() + d); return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; };
const las = () => { try { return JSON.parse(localStorage.getItem(NYCKEL)) || {}; } catch { return {}; } }, spara = q => { try { localStorage.setItem(NYCKEL, JSON.stringify(q)); } catch { /* lagringen är låst */ } };
const slump = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
/** Dagens bana väljs bland dem man klarat, och står fast hela dagen. klarade: banornas id */
export function valjDagens(klarade) {
  const q = las(), i = dag(); if (q.dag === i && q.id && !HOPPA.includes(q.id)) return q;
  const L = klarade.filter(id => MAL[id] && !HOPPA.includes(id)), id = (L.length ? L : ['skolgard']).sort((a, b) => slump(i + a) - slump(i + b))[0], typ = ['kombo', 'samla', 'poang'][slump(i + 'mal') * 3 | 0], M = MAL[id];
  const n = { dag: i, id, typ, mal: typ === 'kombo' ? max(4, round(M.kombo * .75)) : typ === 'samla' ? 80 : round(M.poang * .7 / 100) * 100, klar: false, rad: q.klarDag === dag(-1) ? q.rad || 0 : 0, klarDag: q.klarDag }; spara(n); return n;
}
export const dagensText = q => q.typ === 'kombo' ? `Kombo ×${q.mal}` : q.typ === 'samla' ? `Samla ${q.mal} %` : `${String(q.mal).replace(/(\d)(?=(\d{3})+$)/g, '$1 ')} poäng`;
export const lon = q => min(100, 40 + 10 * (q.klar ? max(0, q.rad - 1) : q.rad || 0));
/** Vad som gäller på den här banan i dag, eller null */
export const dagensHar = id => { const q = las(); return q.dag === dag() && q.id === id && !q.klar ? q : null; };
/** I mål: ger antalet mynt om dagens mål klarades, annars 0 */
export const dagensMal = (id, { kombo, samla, poang }) => { const q = dagensHar(id); if (!q || { kombo, samla: samla * 100, poang }[q.typ] < q.mal) return 0; const m = lon(q); q.klar = true; q.rad = (q.rad || 0) + 1; q.klarDag = q.dag; spara(q); return m; };
