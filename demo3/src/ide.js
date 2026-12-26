// En idé per bana. Varje bana lär ut en enda sak, i fyra steg som i Ori: först visas den där inget kan hända, sedan byggs den ut, sedan vänds den, och till sist prövas den på riktigt.
// visa = [från, till] i meter. Där kostar ett fall ingenting, man slungas bara upp igen. Provet node test/kor.mjs ide kontrollerar att det stämmer på varje bana.
export const IDE = {
  godis:       { ide: 'Allt är en studsmatta', visa: [0, 56], bygg: 58, vand: 207, prov: 290 },
  choklad:     { ide: 'Chokladen rinner, och allt följer med strömmen', visa: [0, 52], bygg: 52, vand: 77, prov: 226 },
  glass:       { ide: 'Glassen växer', visa: [0, 44], bygg: 68, vand: 100, prov: 132 },
  sockervadd:  { ide: 'På tivolit går allt runt', visa: [0, 43], bygg: 43, vand: 112, prov: 268 },
  bakverk:     { ide: 'Grädden stiger för den som väntar', visa: [0, 48], bygg: 90, vand: 170, prov: 205 },
  dimdjungel:  { ide: 'Djungeln rör sig på taktslaget', visa: [0, 48], bygg: 48, vand: 186, prov: 322 },
  konsert:     { ide: 'Varje studs är ett slag i låten', visa: [0, 146], bygg: 146, vand: 251, prov: 333 },
  skuggstaden: { ide: 'Världen vänds upp och ner', visa: [0, 90], bygg: 92, vand: 214, prov: 330 },
  morkskogen:  { ide: 'Det man lyser upp är inte farligt', visa: [0, 44], bygg: 44, vand: 196, prov: 262 },
  nojesfaltet: { ide: 'Allt sätter igång när man kommer', visa: [0, 45], bygg: 45, vand: 104, prov: 186 },
  skuggslottet: { ide: 'Slottet räcker fram det man behöver, om man vågar', visa: [0, 45], bygg: 45, vand: 77, prov: 105 },
};
/** Är det här fortfarande den trygga början? */
export const visas = (id, x) => { const q = IDE[id]?.visa; return !!q && x >= q[0] && x <= q[1]; };
