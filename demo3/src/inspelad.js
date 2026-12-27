// Inspelad musik i bitar om fyra takter. Bara biten som spelas och nästa ligger uppackade, så att telefonens minne räcker.
// Kommer en bit inte fram (inget nät) svarar takt() null, och då spelar ljud.js banans vanliga musik i stället.
const KANT = .15, TONA = .06;
export function inspelning() {
  const data = new Map(), klara = new Map(), redo = new Map() /* första biten av en låt som snart ska ta över */; let nu = null, start = 0, igang = false, behall = false, miss = false, fran = null, spelat = false;
  const hamtaFil = u => { if (!data.has(u)) data.set(u, fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.arrayBuffer(); }).catch(() => { data.delete(u); miss = true; return null; })); return data.get(u); };
  const url = (I, c, s) => `${I.mapp}/${c}${s}.m4a?v=${I.v}`;
  const packaUpp = (A, I, c) => { const k = I.mapp + c; if (klara.has(k) && klara.get(k).A === A) return; const V = redo.get(k); if (V?.b && V.A === A) { klara.set(k, V); return; } const P = { A, b: null }; klara.set(k, P); Promise.all(['g', 'm'].map(async s => { const d = await hamtaFil(url(I, c, s)); return d && A.decodeAudioData(d.slice(0)); })).then(([g, m]) => { if (g && m) P.b = { g, m }; else klara.delete(k); }).catch(() => klara.delete(k)); };
  const slut = (n, t, sek) => { if (!n) return; for (const q of n.k) { q.v.gain.cancelScheduledValues(t); q.v.gain.setValueAtTime(q.niva, t); q.v.gain.linearRampToValueAtTime(0, t + sek); try { q.s.stop(t + sek + .02); } catch {} } };
  return {
    /** Spelar inspelningen just nu? */
    get pa() { return igang; },
    /** Hämtar de första bitarna så snart banan är vald */
    hamta(A, I) { miss = spelat = false; fran = null; if (!I || location.protocol === 'file:') return; for (const c of [0, 1]) { if (A) packaUpp(A, I, c); else for (const s of ['g', 'm']) hamtaFil(url(I, c, s)); } redo.clear(); },
    /** Packar upp början av nästa låt i förväg, så att den kan ta över utan paus. Får ropas varje bild */
    varm(A, I) { if (!A || !I || location.protocol === 'file:') return; const k = I.mapp + 0; if (redo.get(k)?.A === A) return; const P = { A, b: null }; redo.clear(); redo.set(k, P); Promise.all(['g', 'm'].map(s => fetch(url(I, 0, s)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(d => A.decodeAudioData(d)))).then(([g, m]) => { P.b = { g, m }; }).catch(() => {}); },
    /** Bara för provet: väntar in alla bitar och behåller dem */
    async alla(A, I) { behall = true; for (let c = 0; c < I.ch.length / (I.bit || 4); c++) { packaUpp(A, I, c); const k = I.mapp + c; for (let v = 0; v < 400 && !klara.get(k)?.b; v++) await new Promise(r => setTimeout(r, 25)); } },
    /** Är låten på väg? Har den börjat en gång byts den aldrig mot banans gamla musik: kommer en bit sent är det tyst tills den är framme. Har den aldrig kommit efter tolv sekunder, eller är nätet borta, får den gamla ta över */
    vantar(A, t) { if (spelat) return true; if (miss || location.protocol === 'file:') return false; fran ??= t; return t - fran < 12; },
    stopp(A) { if (nu && A && nu.A === A) slut(nu, A.currentTime, .4); nu = null; igang = false; start = 0; klara.clear(); behall = false; },
    /** En takt hoppades över för att bilden stod stilla */
    fram() { if (igang) start++; },
    /** Hoppar till en annan takt i låten, till exempel efter en stor händelse med egen musik */
    hoppa(A, i) { this.stopp(A); fran = null; start = i; },
    /** En takt som börjar vid t. Svarar med taktens ackord, eller null om biten inte har kommit än. till: { g, m } är noderna de två spåren går till */
    takt(A, I, t, TAKT, till) {
      if (location.protocol === 'file:') return null; const n = I.ch.length, BIT = I.bit || 4, i = start % n, c = Math.floor(i / BIT), inne = i % BIT, langd = n / BIT;
      packaUpp(A, I, c); const P = klara.get(I.mapp + c); if (!P?.b) { if (nu) slut(nu, Math.max(A.currentTime, t - TONA), TONA * 4); nu = null; igang = false; return null; }
      if (!behall) for (const k of klara.keys()) if (k !== I.mapp + c && k !== I.mapp + (c + 1) % langd) klara.delete(k); packaUpp(A, I, (c + 1) % langd);
      const passar = nu && nu.A === A && nu.c === c && Math.abs(nu.t0 + inne * TAKT - t) < .03;
      if (!passar) { // en ny bit, eller så har klockan hoppat: börja på rätt ställe och tona ihop med den förra
        const T0 = Math.max(A.currentTime, t - TONA), in_ = KANT + inne * TAKT - (t - T0); slut(nu, T0, Math.max(.01, t - T0));
        nu = { A, c, t0: t - inne * TAKT, k: ['g', 'm'].map(s => { const q = A.createBufferSource(), v = A.createGain(); q.buffer = P.b[s]; v.gain.setValueAtTime(0, T0); v.gain.linearRampToValueAtTime(I.niva, Math.max(t, T0 + .01)); q.connect(v).connect(till[s]); q.start(T0, Math.max(0, in_)); return { s: q, v, niva: I.niva }; }) }; }
      igang = spelat = true; miss = false; fran = null; start = i + 1; return I.ch[i];
    } };
}
