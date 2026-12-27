// Fyra mål per bana: stava ordet, en kombo, tre namngivna luckor och en poäng att slå. De sparas, så man kan ta ett i taget.
const { min } = Math, NYCKEL = 'alma3d-mal';
// luckor: [x0, x1, namn] – hela sträckan ska klaras i ett enda svep, utan att röra mark, studs eller lian på vägen.
// kombo: antal hopp i takt (i Extreme Zone: studsar i rad utan att röra golvet)
export const MAL = {
  skolgard: { kombo: 14, poang: 12500, luckor: [[153.8, 169.4, 'Taksprånget'], [322.6, 337, 'Tunnelflyget'], [780.8, 801, 'Gungflygaren']] },
  skatepark: { kombo: 12, poang: 9500, luckor: [[78, 82, 'Kantsprånget'], [95.6, 102.4, 'Lådhoppet'], [174.6, 179, 'Stora glappet']] },
  planen: { kombo: 2, poang: 4000, luckor: [] },
  emporia: { kombo: 10, poang: 6500, luckor: [[15.8, 29.8, 'Busskursflyget'], [535.9, 549, 'Soffsurfaren'], [606.4, 619.6, 'Fontänhoppet']] },
  cykel: { kombo: 10, poang: 6500, luckor: [[252.2, 259.4, 'Målflyget'], [392.2, 397.8, 'Bryggskuttet'], [438.2, 448.6, 'Dammflyget']] },
  glassmalt: { kombo: 4, poang: 3000, luckor: [[50.6, 53.4, 'Rånhoppet'], [269, 271, 'Högt över glassen'], [329.4, 331.6, 'Sista bommen']] },
  glass: { kombo: 7, poang: 3000, luckor: [[165.3, 170, 'Rånskuttet'], [196.3, 201, 'Våffelflyget'], [324.3, 332, 'Jätteskuttet']] },
  bakverk: { kombo: 8, poang: 4000, luckor: [] },
  orkester: { kombo: 12, poang: 9000, luckor: [[287.6, 291.2, 'Halvnoten'], [306.6, 310.2, 'Helnoten']] },
  sockervadd: { kombo: 10, poang: 6500, luckor: [[18.3, 21.2, 'Molnkliv'], [112.3, 115.2, 'Karusellhoppet'], [293.3, 296.8, 'Stormsprånget']] },
  choklad: { kombo: 7, poang: 3000, luckor: [[131.4, 134.2, 'Bandhoppet'], [152.4, 155.2, 'Pralinsprånget'], [285.6, 288.4, 'Nötskuttet']] },
  godis: { kombo: 9, poang: 5500, luckor: [[208, 212.8, 'Läskhoppet'], [325.2, 328.9, 'Kansprånget'], [349, 352.7, 'Polkaskuttet']] },
  nojesfaltet: { kombo: 8, poang: 4000, luckor: [[225.6, 231.2, 'Spökglappet'], [251.6, 257.8, 'Toppglappet'], [278.6, 284.3, 'Sista glappet']] },
  fallet: { kombo: 4, poang: 1200, luckor: [] },
  skuggslottet: { kombo: 7, poang: 3000, luckor: [[20.6, 24.4, 'Slottshoppet'], [104.6, 108.4, 'Bokhoppet'], [237.6, 241.6, 'Kristallhoppet']] },
  morkskogen: { kombo: 9, poang: 5500, luckor: [[20.3, 23.6, 'Träsksprånget'], [292.8, 296.4, 'Skuggsprånget']] },
  skuggstaden: { kombo: 9, poang: 5500, luckor: [[30.8, 38.8, 'Neonhoppet'], [127.6, 135.4, 'Taklöparen'], [287.2, 291.8, 'Skuggfintan']] },
  konsert: { kombo: 12, poang: 9500, luckor: [[31.2, 38.6, 'Cymbalsprånget'], [140.8, 148.6, 'Publikdyket'], [209.4, 217, 'Discoflyget']] },
  xzone: { kombo: 5, poang: 1500, luckor: [[46, 57, 'Gropflyget'], [119, 128, 'Skumskuttet'], [360, 373, 'Monstergropen']] },
  lysskog: { kombo: 12, poang: 9500, luckor: [[203, 217, 'Lianhoppet'], [224.7, 243.4, 'Träskflygaren'], [663.2, 686, 'Vågbrytaren']] },
  klockgrotta: { kombo: 10, poang: 6500, luckor: [[72, 86, 'Droppdansen'], [130.2, 145, 'Syrasprånget'], [198.8, 214.2, 'Tonhoppet']] },
  molnriket: { kombo: 9, poang: 5500, luckor: [[50.2, 59.8, 'Molnhoppet'], [231.6, 243.6, 'Lakansprånget'], [741, 751.4, 'Åsksprånget']] },
  svamptrippen: { kombo: 6, poang: 2500, luckor: [[144.8, 153.6, 'Andetaget'], [198.4, 208.2, 'Hattsprånget'], [261, 289.4, 'Sporsvävet']] },
  dimdjungel: { kombo: 10, poang: 6000, luckor: [[45, 59, 'Trumvirveln'], [139, 153, 'Lianhoppet'], [343, 357, 'Tempelsprånget']] },
  mansjois: { kombo: 5, poang: 3500, luckor: [[317.9, 326.6, 'Ishoppet'], [341.9, 350.6, 'Vakflyget'], [369.9, 382.6, 'Månsprånget']] },
  mansjo: { kombo: 6, poang: 2500, luckor: [[17.5, 27.5, 'Grodhoppet'], [50.5, 60.5, 'Näckrosspranget'], [309.4, 325, 'Manethoppet']] },
};
const las = () => { try { return JSON.parse(localStorage.getItem(NYCKEL) || '{}'); } catch { return {}; } };
export const hamta = id => ({ o: 0, k: 0, p: 0, l: [], ...las()[id] });
const S0 = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"';
const IKON = {
  ord: `<svg ${S0}><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 17l4-10 4 10M9.500 13.500h5"/></svg>`,
  kombo: `<svg ${S0}><path d="M12 2.500c1 4 6 6 6 11.500a6 6 0 01-12 0c0-2.500 1.500-4 2.500-5 .3 1.800 1 2.700 2 3C10 8.500 10.500 5 12 2.500z"/></svg>`,
  lucka: `<svg ${S0}><path d="M2 20h5M17 20h5M4.500 16C6 5 18 5 19.500 15M16 12l3.500 3.500L22 11.500"/></svg>`,
  poang: `<svg ${S0}><path d="M7 3h10v6a5 5 0 01-10 0zM7 5H3.500c0 3.500 1.500 5 3.800 5M17 5h3.500c0 3.500-1.500 5-3.800 5M12 14v4M8 21h8"/></svg>`,
};
const tal = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
/** Målraden som visas i pausen, i slutet och på kartan. nya: de mål som togs nyss */
export const malRad = (id, ord = 'ALMA', nya = null) => { const m = MAL[id]; if (!m) return ''; const h = hamta(id), rad = [['ord', h.o, ord], ['kombo', h.k, m.kombo], ...(m.luckor.length ? [['lucka', h.l.length >= m.luckor.length, `${h.l.length}/${m.luckor.length}`]] : []), ['poang', h.p, tal(m.poang)]]; return `<span class="malrad">${rad.map(([k, har, t]) => `<em class="${har ? 'har' : ''}${nya?.has(k) ? ' ny' : ''}">${IKON[k]}${t}</em>`).join('')}</span>`; };

// c: { visa(text), fest(x, y), poang(n) }
export function mal(c) {
  let id = '', m = null, har = null, fran = null, bast = 0; const nya = new Set();
  const spara = () => { try { const a = las(); a[id] = har; localStorage.setItem(NYCKEL, JSON.stringify(a)); } catch {} };
  const klar = (nyckel, falt, text) => { if (!m || har[falt]) return; har[falt] = 1; spara(); nya.add(nyckel); c.mynt?.(); if (text) { c.visa(text); c.fest(); } };
  return {
    bana(b) { id = b; m = MAL[b]; har = hamta(b); fran = null; nya.clear(); bast = 0; }, nolla() { fran = null; nya.clear(); bast = 0; }, get bast() { return bast; },
    ord() { klar('ord', 'o'); }, kombo(n) { if (n > bast) bast = n; if (m && n >= m.kombo) klar('kombo', 'k', `Kombomålet! ×${n}`); }, slut(p) { if (m && p >= m.poang) klar('poang', 'p'); }, nya,
    // körs varje bildruta. kontakt: flickan rör mark, studs, lian, vatten eller vagn
    steg(S, kontakt) {
      if (!m) return; if (S.dod > 0) { fran = null; return; } if (kontakt) { fran = S.x; return; } if (fran === null) return;
      m.luckor.forEach(([a, b, namn], i) => { if (fran > a || S.x < b || S.tagenLucka === i + id) return; S.tagenLucka = i + id; fran = null; c.poang(500); const ny = !har.l.includes(i); if (ny) { har.l = [...har.l, i].sort(); spara(); nya.add('lucka'); c.mynt?.(); } c.visa(ny ? `${namn}!  ${min(har.l.length, m.luckor.length)}/${m.luckor.length}` : `${namn}!`); c.fest(); });
    },
  };
}
