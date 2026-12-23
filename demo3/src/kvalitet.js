// Ett enda kvalitetsläge. Starka enheter får hela filmbilden, mobiler en lätt variant. ?film tvingar på den, ?enkel stänger av den.
const q = new URLSearchParams(location.search), NYCKEL = 'alma3d-enkel', DYGN = 864e5;
const svag = matchMedia('(pointer:coarse)').matches || (navigator.hardwareConcurrency || 4) <= 4;
// orkade enheten inte ens den lätta bilden börjar den utan film i ett par dagar i stället för att hacka igen
const orkade = (() => { try { return Date.now() - (+localStorage.getItem(NYCKEL) || 0) > 2 * DYGN; } catch { return true; } })();
export const glomFilm = () => { try { localStorage.setItem(NYCKEL, Date.now()); } catch { /* lagringen är låst */ } };
export const FILM = q.has('film') || (!q.has('enkel') && orkade);
export const LATT = svag;             // lätt efterbehandling på svaga enheter: ingen kontaktskugga, inga strålar, ingen oskärpa
export const TATA = FILM && !svag;    // täta trädkronor bara på starka
