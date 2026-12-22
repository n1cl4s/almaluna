// Spelinställningar. Ren logik utan DOM så att den kan testas i Node.
export const INSTALLNINGSNYCKEL = 'alma3d-installningar';
import { KVALITETER } from './grafik.js';
export const STANDARDINSTALLNINGAR = Object.freeze({ musik: true, ljud: true, skakning: true, rodMindre: false, kontrast: false, vibration: true, bredKamera: true, kvalitet: 'hog' });

export function normaliseraInstallningar(sparad, systemLugn = false) {
  const ut = { ...STANDARDINSTALLNINGAR, rodMindre: !!systemLugn };
  if (sparad && typeof sparad === 'object') for (const k of Object.keys(STANDARDINSTALLNINGAR)) if (typeof sparad[k] === 'boolean') ut[k] = sparad[k];
  if (sparad && typeof sparad === 'object' && KVALITETER.includes(sparad.kvalitet)) ut.kvalitet = sparad.kvalitet;
  return ut;
}

export function lasInstallningar(lagring, systemLugn = false) {
  try { return normaliseraInstallningar(JSON.parse(lagring?.getItem?.(INSTALLNINGSNYCKEL) || 'null'), systemLugn); } catch { return normaliseraInstallningar(null, systemLugn); }
}

export function sparaInstallningar(lagring, inst) {
  try { lagring?.setItem?.(INSTALLNINGSNYCKEL, JSON.stringify(normaliseraInstallningar(inst))); return true; } catch { return false; }
}

export function musikGain(inst) { return inst.musik ? .62 : 0; }
export function effektGain(inst) { return inst.ljud ? .9 : 0; }
export function skakfaktor(inst) { return inst.rodMindre || !inst.skakning ? 0 : 1; }
