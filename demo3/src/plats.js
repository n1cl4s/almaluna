// Platsens egna ljud, svagt under musiken: fåglar på Skolgården, dropp i Klockgrottan, vind i Molnriket, sorl på Emporia.
// Varje plats har ett underlag av filtrerat brus som andas (b) och små händelser som kommer slumpvis från olika håll (h). Allt räknas fram, inga ljudfiler.
const { random, max, min, exp, PI, sin } = Math, mellan = (a, b) => a + (b - a) * random();
// b: [filter, frekvens, Q, styrka, hur fort det andas (Hz), hur mycket]   h: [händelse, sekunder mellan gångerna, styrka]
const SKOG = [['bandpass', 420, .5, .020, .07, .5], ['bandpass', 2600, .7, .006, .11, .7]], GODA = [['bandpass', 700, .5, .010, .08, .5]], SLOTT = [['bandpass', 210, .8, .030, .05, .5], ['bandpass', 900, 2.2, .006, .09, .9]];
export const PLATS = {
  skolgard: { b: SKOG, h: [['fagel', 2.6, .050], ['barn', 7, .030], ['lov', 6, .022]] },
  station: { b: [['bandpass', 340, .5, .022, .06, .4]], h: [['fagel', 5, .034], ['taget', 13, .040], ['cykel', 11, .022]] },
  kopcentrum: { b: [['bandpass', 520, .9, .020, .31, .35], ['bandpass', 1150, 1.3, .010, .43, .5]], h: [['sorl', .9, .020], ['klirr', 3.4, .018], ['ding', 12, .024]] },
  skatepark: { b: SKOG, h: [['fagel', 4, .040], ['barn', 5, .034], ['cykel', 14, .020]] },
  planen: { b: SKOG, h: [['fagel', 5, .034], ['barn', 3.6, .036], ['lov', 7, .020]] },
  cykel: { b: SKOG, h: [['fagel', 3, .046], ['cykel', 8, .024], ['lov', 6, .020]] },
  godisbutik: { b: [['bandpass', 180, .7, .026, .05, .4]], h: [['klirr', 6, .010], ['droppe', 9, .010]] },
  hemresan: { b: [['bandpass', 300, .5, .024, .06, .4]], h: [['syrsa', 2.4, .012], ['fagel', 7, .026], ['ugla', 14, .024]] },
  xzone: { b: [['bandpass', 480, .9, .018, .27, .4]], h: [['sorl', 1.3, .018], ['barn', 4, .032], ['klirr', 8, .014]] },
  ljustrad: { b: SKOG, h: [['syrsa', 1.8, .014], ['ugla', 9, .036], ['lov', 5, .026]] },
  lysskog: { b: [['bandpass', 360, .6, .020, .06, .5]], h: [['syrsa', 1.9, .013], ['groda', 6, .030], ['klocka', 8, .013], ['ugla', 15, .026]] },
  mansjois: { b: [['bandpass', 700, .6, .026, .06, .7]], h: [['vindil', 7, .030], ['klocka', 9, .010], ['val', 22, .024]] },
  mansjo: { b: [['lowpass', 420, .6, .040, .12, .55]], h: [['bubbla', 2.6, .034], ['val', 15, .030]] },
  klockgrotta: { b: [['bandpass', 190, .8, .034, .05, .5]], h: [['droppe', 1.7, .050], ['vindil', 11, .024]] },
  molnriket: { b: [['bandpass', 620, .8, .030, .09, .7], ['bandpass', 1500, 1.4, .008, .13, .9]], h: [['vindil', 4.5, .036], ['fagel', 12, .020]] },
  svamptrippen: { b: [['bandpass', 520, 1.4, .014, .10, .7]], h: [['bubbla', 3, .024], ['klocka', 3.5, .015], ['groda', 9, .022]] },
  dimdjungel: { b: [['bandpass', 420, .6, .022, .07, .5]], h: [['fagel', 3.5, .024], ['groda', 7, .022], ['lov', 4, .022]] },
  konsert: { b: [['bandpass', 760, .7, .016, .23, .45]], h: [['jubel', 7, .030]] },
  godis: { b: GODA, h: [['klocka', 3.2, .014], ['fagel', 6, .024], ['bubbla', 8, .018]] },
  choklad: { b: [['lowpass', 300, .7, .042, .9, .35]], h: [['pys', 4.2, .026], ['kugg', 2.1, .026], ['bubbla', 3.6, .028]] },
  glassmalt: { b: [['lowpass', 520, .6, .040, .10, .5]], h: [['bubbla', 2.2, .030], ['klocka', 11, .010]] },
  glass: { b: [['bandpass', 900, .7, .022, .08, .7]], h: [['vindil', 6, .026], ['klocka', 5, .012]] },
  orkester: { b: GODA, h: [['klocka', 6, .012], ['bubbla', 9, .014]] },
  bakverk: { b: GODA, h: [['klirr', 4, .018], ['klocka', 6, .011], ['pys', 11, .014]] },
  sockervadd: { b: [['bandpass', 780, .7, .018, .08, .7]], h: [['barn', 6, .024], ['ding', 8, .018], ['vindil', 10, .018]] },
  skuggstaden: { b: [['bandpass', 240, .7, .030, .07, .4]], h: [['droppe', 5, .022], ['katt', 16, .022], ['klirr', 7, .014]] },
  morkskogen: { b: [['bandpass', 300, .7, .026, .06, .6]], h: [['ugla', 7, .040], ['knak', 5.5, .024], ['syrsa', 3, .011], ['groda', 11, .024]] },
  nojesfaltet: { b: [['bandpass', 340, .8, .024, .06, .6]], h: [['knak', 4.5, .026], ['vindil', 8, .024], ['ding', 13, .014]] },
  fallet: { b: [['bandpass', 420, .6, .050, .13, .5], ['bandpass', 1500, .8, .012, .21, .7]], h: [['vindil', 4, .030], ['ding', 11, .014]] },
  skuggslottet: { b: SLOTT, h: [['kedja', 6, .022], ['vindil', 8, .026], ['droppe', 7, .020]] },
  karta: { b: SKOG, h: [['fagel', 3.4, .036], ['barn', 11, .018]] }, drom: { b: SKOG, h: [['syrsa', 2.4, .011], ['klocka', 6, .012]] }, mard: { b: SLOTT, h: [['ugla', 9, .026], ['vindil', 9, .020]] },
};
/** En ljudmaskin för platsen. A = ljudkontexten, till = dit ljudet går, brus = en sekund vitt brus, klang = rumsklangen. */
export const platsljud = (A, till, brus, klang) => {
  const buss = A.createGain(); buss.gain.value = 2.6; buss.connect(till); /* ungefär en tiondel så starkt som musiken */ let nu = null, lagen = [], nasta = [];
  // en källa i sidled, med lite rumsklang så att den hamnar en bit bort
  const plats = (p, rum = .5) => { const s = A.createStereoPanner ? A.createStereoPanner() : A.createGain(), g = A.createGain(); if (s.pan) s.pan.value = p; g.gain.value = rum; s.connect(buss); if (klang) s.connect(g).connect(klang); return s; };
  const ton = (ut, fr, t, l, v, typ = 'sine', fr2 = fr, upp = .012) => { const o = A.createOscillator(), g = A.createGain(); o.type = typ; o.frequency.setValueAtTime(fr, t); if (fr2 !== fr) o.frequency.exponentialRampToValueAtTime(fr2, t + l); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + min(upp, l * .5)); g.gain.exponentialRampToValueAtTime(.0001, t + l); o.connect(g).connect(ut); o.start(t); o.stop(t + l + .03); };
  const vind = (ut, t, l, v, f1, f2, q = 1, mitt = .45) => { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = brus; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f1, t); b.frequency.exponentialRampToValueAtTime(f2, t + l * mitt); b.frequency.exponentialRampToValueAtTime(f1, t + l); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + l * mitt); g.gain.linearRampToValueAtTime(.0001, t + l); s.connect(b).connect(g).connect(ut); s.start(t, random()); s.stop(t + l + .03); };
  const H = {
    fagel(t, v, p) { const u = plats(p, .35), art = random(); if (art < .4) { const F = mellan(3000, 4300), n = 3 + (random() * 4 | 0); for (let i = 0; i < n; i++) ton(u, F * mellan(.94, 1.06), t + i * .115, .075, v, 'sine', F * mellan(1.12, 1.35)); } else if (art < .75) { const F = mellan(2200, 2900); [[0, 1, .16], [.19, 1.26, .13], [.35, .92, .24]].forEach(([d, k, l]) => ton(u, F * k, t + d, l, v * .9, 'sine', F * k * mellan(.9, 1.12), .03)); } else { const F = mellan(3600, 4600); for (let i = 0; i < 9; i++) ton(u, F, t + i * .052, .040, v * .7, 'sine', F * .86); } },
    barn(t, v, p) { const u = plats(p, 1.6), F = mellan(520, 760), n = 1 + (random() * 3 | 0); for (let i = 0; i < n; i++) { const k = mellan(.9, 1.25); ton(u, F * k, t + i * .24, .20, v * .55, 'triangle', F * k * mellan(1.1, 1.5), .05); ton(u, F * k * 2.1, t + i * .24, .16, v * .22, 'sine', F * k * 2.6, .05); } },
    lov(t, v, p) { vind(plats(p, .2), t, mellan(1.2, 2.2), v, 2600, 4200, .8); }, vindil(t, v, p) { vind(plats(p * .7, .7), t, mellan(2.2, 3.8), v, 340, mellan(700, 1200), 3.2); },
    syrsa(t, v, p) { const u = plats(p, .1), F = mellan(4100, 4700); for (let k = 0; k < 3; k++) for (let i = 0; i < 3; i++) ton(u, F, t + k * .34 + i * .052, .034, v); },
    ugla(t, v, p) { const u = plats(p, 1.3); [[0, .16], [.34, .13], [.50, .46]].forEach(([d, l]) => ton(u, 372, t + d, l + .1, v, 'sine', 338, .05)); },
    groda(t, v, p) { const u = plats(p, .5), n = 2 + (random() * 3 | 0), F = mellan(240, 330); for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) ton(u, F, t + i * .34 + k * .024, .022, v * (1 - k * .12), 'triangle', F * 1.35, .004); },
    droppe(t, v, p) { const u = plats(p, 1.8), F = mellan(850, 1500); ton(u, F, t, .075, v, 'sine', F * 1.9, .003); ton(u, F * 1.02, t + .20, .06, v * .28, 'sine', F * 1.9, .003); },
    bubbla(t, v, p) { const u = plats(p, .3); for (let i = 0, d = 0; i < 2 + (random() * 4 | 0); i++, d += mellan(.05, .13)) { const F = mellan(260, 520); ton(u, F, t + d, .085, v, 'sine', F * 2.3, .01); } },
    val(t, v, p) { const u = plats(p * .6, 2); ton(u, 196, t, 1.7, v, 'sine', 330, .5); ton(u, 330, t + 1.5, 1.9, v * .8, 'sine', 170, .3); },
    klocka(t, v, p) { const u = plats(p, 1.2), F = [1568, 1760, 2093, 2349][random() * 4 | 0]; ton(u, F, t, 1.1, v, 'sine', F, .004); ton(u, F * 2.76, t, .4, v * .35, 'sine', F * 2.76, .004); },
    ding(t, v, p) { const u = plats(p, 1.6); [[0, 1047], [.38, 831]].forEach(([d, F]) => { ton(u, F, t + d, 1.0, v, 'sine', F, .006); ton(u, F * 2, t + d, .5, v * .3, 'sine', F * 2, .006); }); },
    klirr(t, v, p) { const u = plats(p, .6), F = mellan(2300, 3100); ton(u, F, t, .10, v, 'sine', F, .002); ton(u, F * 1.72, t + .012, .07, v * .6, 'sine', F * 1.72, .002); if (random() < .5) ton(u, F * 1.08, t + .16, .08, v * .5, 'sine', F * 1.08, .002); },
    sorl(t, v, p) { const u = plats(p, .9), F = mellan(150, 270), n = 2 + (random() * 4 | 0); for (let i = 0; i < n; i++) { const k = mellan(.88, 1.14); ton(u, F * k, t + i * .15, .13, v * .8, 'triangle', F * k * .94, .03); ton(u, F * k * 3.1, t + i * .15, .11, v * .25, 'sine', F * k * 2.8, .03); } },
    cykel(t, v, p) { const u = plats(p, .4); for (const d of [0, .17]) { ton(u, 2093, t + d, .34, v, 'sine', 2093, .002); ton(u, 3136, t + d, .22, v * .5, 'sine', 3136, .002); } },
    taget(t, v, p) { const u = plats(p, .8); vind(u, t, 3.4, v, 260, 620, .9); for (let i = 0; i < 4; i++) for (const d of [0, .11]) ton(u, 120, t + .8 + i * .52 + d, .06, v * .6, 'triangle', 80, .004); },
    pys(t, v, p) { vind(plats(p, .4), t, mellan(.35, .8), v, 3200, 5200, .8, .12); }, kugg(t, v, p) { const u = plats(p, .7); for (const d of [0, .24]) { ton(u, 310, t + d, .06, v, 'square', 210, .002); ton(u, 1460, t + d, .05, v * .4, 'triangle', 1400, .002); } },
    knak(t, v, p) { const u = plats(p, 1.2), F = mellan(150, 230); for (let i = 0; i < 9; i++) ton(u, F * (1 + i * .05) * mellan(.96, 1.04), t + i * mellan(.032, .046), .022, v, 'sawtooth', F * 1.5, .003); },
    kedja(t, v, p) { const u = plats(p, 1.4); for (let i = 0, d = 0; i < 6; i++, d += mellan(.05, .14)) { const F = mellan(1700, 3400); ton(u, F, t + d, .09, v * mellan(.4, 1), 'triangle', F * .98, .002); } },
    katt(t, v, p) { const u = plats(p, 1.4); ton(u, 520, t, .5, v, 'triangle', 760, .12); ton(u, 760, t + .42, .38, v * .8, 'triangle', 430, .02); },
    jubel(t, v, p) { const u = plats(p * .6, .8); vind(u, t, 2.4, v, 850, 1300, .8, .3); vind(u, t + .1, 2.0, v * .6, 1900, 2400, 1, .3); },
  };
  return {
    /** Byter plats: det gamla tonar bort, det nya tonar in. */
    satt(id) { if (id === nu) return; nu = id; const P = PLATS[id], t = A.currentTime; for (const l of lagen) { l.g.gain.cancelScheduledValues(t); l.g.gain.setTargetAtTime(0, t, .5); l.s.stop(t + 2.5); l.o.stop(t + 2.5); }
      lagen = (P?.b || []).map(([typ, fr, q, v, hz, djup]) => { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(), o = A.createOscillator(), og = A.createGain(), and = A.createGain(); s.buffer = brus; s.loop = true; s.playbackRate.value = mellan(.82, .98); b.type = typ; b.frequency.value = fr; b.Q.value = q; and.gain.value = 1 - djup * .5; o.frequency.value = hz; og.gain.value = djup * .5; o.connect(og).connect(and.gain); g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(v, t, .9); s.connect(b).connect(and).connect(g).connect(buss); s.start(t, random()); o.start(t); return { s, g, o }; });
      nasta = (P?.h || []).map(([, d]) => t + d * mellan(.3, 1.1)); },
    /** Varje bildruta: lägger ut det som ska låta den närmaste stunden. */
    steg() { const P = PLATS[nu]; if (!P) return; const t = A.currentTime; P.h.forEach(([namn, d, v], i) => { if (nasta[i] > t + .1) return; if (nasta[i] > t - 1) H[namn](max(t + .01, nasta[i]), v * mellan(.6, 1.1), mellan(-.9, .9)); nasta[i] = t + d * mellan(.45, 1.55); }); },
    get id() { return nu; },
  };
};


// Verkligheten bakom: en dov ton från ett tomt köpcentrum som andas som en skog, med långa glasiga ekon.
PLATS.verkligheten = { b: [['bandpass', 190, .9, .034, .045, .6], ['bandpass', 1150, 1.7, .006, .11, .8]], h: [['vindil', 5.5, .026], ['ding', 10, .018], ['klocka', 14, .014], ['droppe', 8, .012]] };
