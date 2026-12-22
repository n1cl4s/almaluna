// Grafikkvalitet: upplösning, skuggor, glöd och partikeltäthet i tre tydliga nivåer.
export const KVALITETER = Object.freeze(['hog', 'balanserad', 'prestanda']);
export const GRAFIKPROFILER = Object.freeze({
  hog: Object.freeze({ namn: 'Hög', budget: 1.8e6, dpr: 2, golv: .82, skugga: 'hog', glod: 1.15, partiklar: 1.2 }),
  balanserad: Object.freeze({ namn: 'Balanserad', budget: 1.25e6, dpr: 1.5, golv: .78, skugga: 'balanserad', glod: .8, partiklar: .85 }),
  prestanda: Object.freeze({ namn: 'Snabb', budget: .8e6, dpr: 1.15, golv: .72, skugga: 'prestanda', glod: .45, partiklar: .55 }),
});
export function grafikprofil(kvalitet) { return GRAFIKPROFILER[kvalitet] || GRAFIKPROFILER.hog; }
export function nastKvalitet(kvalitet) { const i = KVALITETER.indexOf(kvalitet); return KVALITETER[(i + 1) % KVALITETER.length]; }
export function partikelantal(antal, profil) { return Math.max(0, Math.round(antal * (profil?.partiklar ?? 1))); }
