// Medaljerna och vad guldet ger. Varje steg i antal guldmedaljer låser upp en ny fotboll till Alma och ett matchande paraply till Luna.
// Inget slumpas och inget går att förlora: man ser på kartan precis hur många guld som behövs till nästa.
import { fargaBoll } from './fotboll.js'; import { MAL } from './mal.js';
const { min, max, round } = Math, NYCKEL = 'alma3d-boll', las = (n, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(n) || '{}') }; } catch { return d; } };
// guld som krävs, bollens två färger, paraplyets två färger
export const SET = [[0, '#f2f2f4', '#0b0b0e', '#ffcf3a', '#ff6f91'], [1, '#ffffff', '#ff2f78', '#ffffff', '#ff5a9a'], [3, '#fff0d2', '#5a2a12', '#fff0d2', '#7a3a1a'], [6, '#f0f8ff', '#1668f0', '#eaf6ff', '#2f8af0'], [10, '#101a52', '#2af0b0', '#1a2a7a', '#3af0b8'], [15, '#2a0f56', '#ff3fa8', '#3a1670', '#ff4fb0'], [20, '#ffd84a', '#8a5200', '#ffe27a', '#d8960a']];
export const VAL = las(NYCKEL, { v: 0, sett: 0 });
export const antalGuld = F => Object.values(F).filter(f => f?.medalj === 'guld').length;
export const upplasta = n => SET.filter(s => s[0] <= n).length;
let paraFn = null; export const klaSet = (para = paraFn) => { paraFn = para; const s = SET[VAL.v] || SET[0]; fargaBoll(s[1], s[2]); paraFn?.(s[3], s[4]); };
const spara = () => { try { localStorage.setItem(NYCKEL, JSON.stringify(VAL)); } catch { /* lagringen är full eller låst */ } };
/** Kallas när en medalj sparats: ger tillbaka true om något nytt låstes upp. Det nya tas på direkt */
export const nyttPris = F => { const u = upplasta(antalGuld(F)); if (u - 1 <= VAL.sett) return false; VAL.sett = VAL.v = u - 1; spara(); klaSet(); return true; };
// ---- medaljen ----
// Guld: tre fjärdedelar av stjärnorna, hela ordet, och tempo: antingen en bra kombo eller en bra tid. Silver: minst två av de tre. Brons: i mål
export const komboMal = id => max(3, round((MAL[id]?.kombo || 10) * .6)), tidMal = bana => bana.slut && bana.slut < 480 && bana.nat !== undefined ? bana.slut / 7.1 : 0;
export const medalj = ({ id, bana, stj, ord, kombo, tid }) => { const T = tidMal(bana), d = [stj >= .75, ord >= 1, kombo >= komboMal(id) || T > 0 && tid > 5 && tid <= T], n = d.filter(Boolean).length; return { niva: n === 3 ? ['guld', 'GULD'] : n === 2 || stj >= .9 ? ['silver', 'SILVER'] : ['brons', 'BRONS'], d }; };
const S = 'viewBox="0 0 24 24"', IKON = ['<svg ' + S + ' fill="currentColor"><path d="M12 1.800l3 6.600 7.200.800-5.400 4.900 1.500 7.100L12 17.600l-6.300 3.600 1.500-7.100L1.800 9.200 9 8.400z"/></svg>', '<svg ' + S + ' fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 17l4-10 4 10M9.500 13.500h5"/></svg>', '<svg ' + S + ' fill="currentColor"><path d="M13.500 1.500L4 13.500h6.500L9 22.500l10-12.500h-6.500z"/></svg>'];
/** De tre villkoren som små märken under medaljen: tända är klara */
export const villkor = d => `<span class="gvill">${d.map((q, i) => `<em class="${q ? 'har' : ''}">${IKON[i]}</em>`).join('')}</span>`;
// ---- väljaren på kartan ----
const boll = (s, last) => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="${last ? '#3a4570' : s[1]}"/>${last ? '' : `<path d="M20 12l7.600 5.500-2.900 9H15.300l-2.900-9z" fill="${s[2]}"/><path d="M20 12V3M27.600 17.500l8-2.600M24.700 26.500l5 6.900M15.300 26.500l-5 6.900M12.400 17.500l-8-2.600" stroke="${s[2]}" stroke-width="2"/>`}<circle cx="20" cy="20" r="18" fill="none" stroke="#0006" stroke-width="1.500"/></svg>`;
export const bollval = (el, F, ljud, klar) => { const rita = () => { const g = antalGuld(F), u = upplasta(g); el.innerHTML = SET.map((s, i) => `<button data-i="${i}" class="${VAL.v === i ? 'vald' : ''}" ${i >= u ? 'disabled' : ''} aria-label="Boll ${i + 1}">${boll(s, i >= u)}${i >= u ? `<b>${s[0]}</b>` : ''}</button>`).join(''); }; el.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; VAL.v = +b.dataset.i; spara(); klaSet(); ljud.apple?.(); rita(); klar?.(); }; el.onpointerdown = e => e.stopPropagation(); return rita; };
