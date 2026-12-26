// Myntboken: varje mynt i Malmö går att ta en gång. De man tagit sparas per bana (alma3d-mynt) och ligger kvar som genomskinligt silver, så att de fortfarande visar vägen.
// Platsen är nyckeln, så flyttas ett mynt när en bana byggs om blir det ett nytt mynt.
const NYCKEL = 'alma3d-mynt', { round } = Math, k = (x, y) => round(x * 4).toString(36) + ':' + round(y * 4).toString(36);
export const MALMYNT = 10; // så många mynt ger varje mål (ordet, kombon, poängen och luckorna), första gången
let bok = null; const las = () => { if (!bok) { try { bok = JSON.parse(localStorage.getItem(NYCKEL)) || {}; } catch { bok = {}; } } return bok; };
const M = new Map(); let vantar = 0; const spara = () => { vantar = 0; const b = las(); for (const [id, s] of M) if (s.size) b[id] = [...s].join(' '); try { localStorage.setItem(NYCKEL, JSON.stringify(b)); } catch { /* lagringen är full eller låst */ } };
if (typeof addEventListener !== 'undefined') for (const n of ['pagehide', 'visibilitychange']) addEventListener(n, () => { if (vantar) spara(); });
export const tagnaMynt = id => { if (!M.has(id)) M.set(id, new Set((las()[id] || '').split(' ').filter(Boolean))); const s = M.get(id); return { har: (x, y) => s.has(k(x, y)), get antal() { return s.size; }, /* skrivs högst en gång i sekunden: annars rycker det när man tar många i rad */ ta(x, y) { s.add(k(x, y)); if (!vantar) vantar = setTimeout(spara, 900); } }; };
