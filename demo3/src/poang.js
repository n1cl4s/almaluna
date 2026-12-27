// Poängen räknas som i Tony Hawk's Pro Skater 2, men talen är en tiondel så stora: en kombo värd en miljon där är värd 100 000 här.
//  · Varje trick har en baspoäng. Under kombon läggs de ihop, och varje trick höjer multiplikatorn ett steg.
//  · Samma trick igen är värt 100, 75, 50, 25 och sedan 10 procent. Byter man syster räknas det som ett nytt trick, som när man byter fot på brädan.
//  · Först när kombon landar blir det poäng: summan gånger antalet trick. Blir man träffad är allt borta.
// Allt är värt hälften, för poängen per bana blev för höga. Poängmålen i mal.js är halverade på samma sätt
const HALV = .5, SLIT = [1, .75, .5, .25, .1], { min, max, round } = Math;
export const tal = n => String(round(n)).replace(/\B(?=(\d{3})+$)/g, ' ');
export function rakna() {
  let tot = 0, bas = 0, gang = 0, gjort = {}; const tom = () => { bas = gang = 0; gjort = {}; };
  return {
    get tot() { return tot; }, get bas() { return round(bas); }, get gang() { return gang; }, get text() { return `${tal(bas)} × ${gang}`; },
    /** ett trick i kombon. Ger vad det blev värt */
    trick(namn, v) { const n = gjort[namn] = (gjort[namn] || 0) + 1, p = max(1, v * HALV * SLIT[min(n, SLIT.length) - 1]); bas += p; gang++; return p; },
    /** småsaker och det man håller i, som stjärnor och räcken: lägger på summan men inte på multiplikatorn. Utan kombo räknas de direkt */
    plus(v) { v *= HALV; if (gang) bas += v; else tot += v; },
    /** räknas direkt, utanför kombon */
    rakt(v) { tot += round(v * HALV); },
    landa() { const u = { bas: round(bas), gang, v: round(bas) * gang }; tot += u.v; tom(); return u; }, tappa() { const v = round(bas) * gang; tom(); return v; }, nolla() { tot = 0; tom(); },
  };
}
