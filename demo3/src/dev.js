// Utvecklarläget: alla banor går att starta från kartan, och inget man gör sparas som framsteg.
// Slås av och på med #dev sist i adressen, eller med fem snabba tryck på tassräknaren på kartan.
import { settBana, valdBana } from './adress.js';
const NYCKEL = 'alma3d-dev', SPARAS_EJ = /^alma3d-(framsteg|mal|kassa|mynt|gomda|spoke|dagens)/;
export const vaxlaDev = () => { try { if (localStorage.getItem(NYCKEL)) localStorage.removeItem(NYCKEL); else localStorage.setItem(NYCKEL, '1'); } catch { /* lagringen är låst */ } };
if (valdBana() === 'dev') { vaxlaDev(); settBana('karta'); }
export const DEV = !!localStorage.getItem(NYCKEL) || new URLSearchParams(location.search).get('feel') === '1';
// TILLFÄLLIGT: DEV-knappen med listan över alla banor syns alltid på kartan, så att ägaren kan prova på mobilen. Framstegen sparas som vanligt. Sätt false när spelet är klart
export const KNAPP = DEV || true;
if (DEV && typeof Storage !== 'undefined') { const spara = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (!SPARAS_EJ.test(k)) spara.call(this, k, v); }; }

/** Listan med alla banor. grupper: [[rubrik, [bana, ...], öppna kartan eller null]] */
export const devLista = (grupper, starta) => { const e = document.createElement('div'); e.id = 'dev'; const knapp = (text, f, k = '') => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; if (k) b.className = k; b.onclick = f; return b; };
  const topp = document.createElement('header'); topp.append(knapp('Stäng', () => e.classList.remove('pa')), knapp(DEV ? 'Lås banorna igen' : 'Öppna alla på kartan', () => { vaxlaDev(); location.reload(); }, 'av')); e.append(topp);
  for (const [namn, banor, karta] of grupper) { const s = document.createElement('section'), h = document.createElement('h2'); h.textContent = namn; if (karta) h.append(knapp('Visa kartan', karta, 'karta')); s.append(h); for (const b of banor) { const q = knapp(b.namn, () => { e.classList.remove('pa'); starta(b.id); }); q.style.setProperty('--c', b.färg); s.append(q); } e.append(s); }
  try { const m = JSON.parse(sessionStorage.getItem('alma3d-matt')); if (m) { const p = document.createElement('p'); p.style.cssText = 'font:600 13px/1.5 ui-monospace,monospace;white-space:pre-wrap;user-select:text;-webkit-user-select:text;padding:12px'; p.textContent = `Mätning från ${m.bana}: bild ${m.niva}, skärpa ${m.skarpa}, ${m.bild ? m.bild.toFixed(1) + ' ms per bild' : 'inte mätt'}, laddat på ${((m.laddat || 0) / 1000).toFixed(1)} s, spelat ${m.tid} s, byten ${m.byten}\nLjud: ${m.ljud}\nHack (sekund, längd ms, varav spelet ms, plats): ${m.hack.map(h => h.join('/')).join('  ') || 'inga'}`; e.append(p); } } catch { /* inget mätt */ }
  for (const n of ['pointerdown', 'pointermove', 'wheel', 'keydown']) e.addEventListener(n, v => v.stopPropagation()); return e; };
