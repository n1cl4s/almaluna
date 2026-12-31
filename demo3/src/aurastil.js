// Character-only visual polish. Keep the old style accessible for A/B previews.
export const NATURLIG_AURA = typeof location === 'undefined' || new URLSearchParams(location.search).get('glow') !== 'original';
export const AURASTIL = NATURLIG_AURA ? {
  kant: .22, inre: 0, skal: .20, gloria: .30, brost: 0,
  band: .48, bandTid: .68, bandBredd: .55, bandSpridning: .80, bandVit: .35,
  skuggSpar: .24, drag: .55, prickar: .45, prickLjus: .60
} : {
  kant: 1, inre: 1, skal: 1, gloria: 1, brost: 1,
  band: 1, bandTid: 1, bandBredd: 1, bandSpridning: 1, bandVit: 1,
  skuggSpar: 1, drag: 1, prickar: 1, prickLjus: 1
};
