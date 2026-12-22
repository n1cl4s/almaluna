// Färgsättning per värld. Värdena är avsiktligt små: de ska förstärka originalpaletten, inte byta stil.
export const GRUNDLJUS = Object.freeze({ rim: '#b8dcff', rimI: .8, exp: 1, miljo: 1, fyll: 1, stral: 1, filter: 'saturate(1.12) contrast(1.04)' });
export const LJUSSATTNING = Object.freeze({
  skolgard: Object.freeze({ rim: '#86d6ff', rimI: 1.05, exp: 1.06, miljo: 1.15, fyll: 1.18, stral: 1.55, filter: 'saturate(1.18) contrast(1.055) brightness(1.025)' }),
  djungel: Object.freeze({ rim: '#9dffd0', rimI: .92, exp: 1.045, miljo: 1.12, fyll: 1.16, stral: 1.45, filter: 'saturate(1.16) contrast(1.055) brightness(1.015)' }),
  pirat: Object.freeze({ rim: '#9fb4ff', rimI: 1.05, exp: 1.06, miljo: 1.15, fyll: 1.18, stral: 1.35, filter: 'saturate(1.17) contrast(1.06) brightness(1.02)' }),
  sno: Object.freeze({ rim: '#d4b8ff', rimI: 1.1, exp: 1.055, miljo: 1.14, fyll: 1.2, stral: 1.15, filter: 'saturate(1.12) contrast(1.075) brightness(1.02)' }),
  oken: Object.freeze({ rim: '#7fe2ec', rimI: .9, exp: 1.06, miljo: 1.15, fyll: 1.16, stral: 1.55, filter: 'saturate(1.17) contrast(1.06) brightness(1.02)' }),
  klock: Object.freeze({ rim: '#9faaff', rimI: 1.2, exp: 1.07, miljo: 1.18, fyll: 1.18, stral: 1.3, filter: 'saturate(1.15) contrast(1.07) brightness(1.035)' }),
  xzone: Object.freeze({ rim: '#ffc0e0', rimI: .45, exp: 1.035, miljo: 1.07, fyll: 1.08, stral: .9, filter: 'saturate(1.1) contrast(1.07) brightness(1.01)' }),
  trad: Object.freeze({ rim: '#98e6ff', rimI: 1.1, exp: 1.065, miljo: 1.16, fyll: 1.18, stral: 1.4, filter: 'saturate(1.16) contrast(1.065) brightness(1.02)' }),
  drom: Object.freeze({ rim: '#ffa0ee', rimI: 1.18, exp: 1.07, miljo: 1.18, fyll: 1.16, stral: 1.55, filter: 'saturate(1.19) contrast(1.06) brightness(1.025)' }),
});
export function ljussattning(id) { return { ...GRUNDLJUS, ...(LJUSSATTNING[id] || {}) }; }
export function exponering(themeExp, grade) { return themeExp * grade.exp; }
export function miljostyrka(themeEnv, grade) { return themeEnv * grade.miljo; }
export function skuggkvalitet(touch = false, kvalitet = 'hog') {
  const q = kvalitet === 'prestanda' ? { hog: 1024, touch: 1024, radie: 2.4, sprid: 0 } : kvalitet === 'balanserad' ? { hog: 1536, touch: 1280, radie: 2.8, sprid: .5 } : { hog: 2048, touch: 1536, radie: 3.4, sprid: 1 };
  return Object.freeze({ karta: touch ? q.touch : q.hog, radie: q.radie, vanster: -19 - q.sprid, hoger: 19 + q.sprid, topp: 12 + q.sprid, botten: -11 - q.sprid });
}
