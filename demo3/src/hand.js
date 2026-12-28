// Känsla i handen: korta vibrationer på telefoner som kan (Android). iPhone har inget sådant i webbläsaren, och då händer inget.
// Bara det som betyder något känns, annars slutar handen lyssna. "Lugnt" i pausen stänger av.
import { arLugn } from './rus.js';
const M = { bra: [0, 6], perfekt: [1, 12], kast: [2, 18], nara: [2, [8, 22, 14]], duns: [2, 22], krock: [3, [10, 24, 26]], niva: [4, [16, 34, 30]], rus: [5, [18, 40, 24, 40, 46]], traff: [6, 55], fall: [6, [40, 30, 60]], small: [9, [180, 30, 320, 50, 140, 60, 70]] }; let sist = 0, vikt = 0;
export const kann = namn => { if (!navigator.vibrate || arLugn() || document.hidden) return; const [v, m] = M[namn], t = performance.now(); if (t - sist < 110 && v <= vikt) return; /* en svag stöt avbryter aldrig en stark */ sist = t; vikt = v; try { navigator.vibrate(m); } catch { /* spärrat */ } };
