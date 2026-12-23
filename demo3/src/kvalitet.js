// Ett enda kvalitetsläge. ?film tvingar på filmbilden, ?enkel stänger av den.
const q = new URLSearchParams(location.search);
const svag = matchMedia('(pointer:coarse)').matches || (navigator.hardwareConcurrency || 4) <= 4;
export const FILM = q.has('film') || (!q.has('enkel') && !svag);
export const LATT = !(FILM && !svag); // lätt efterbehandling på svaga enheter
export const TATA = FILM && !svag;    // täta trädkronor bara på starka
