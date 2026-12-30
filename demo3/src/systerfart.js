// Follow the recorded trajectory at its normal rate, or gently close the
// horizontal gap for a running combo high five. Never move the active player.
const { min, max } = Math, clamp = (x, a, b) => max(a, min(b, x));
export function systerFart({ efter, langt, hojd, mark, luft, vidare, samla = false, fart = 0 }) {
  const lagg = samla ? clamp(.88 / max(1, fart), .065, .115) : .22;
  const ga = luft || vidare || mark && hojd > 4 ? 1 : clamp((langt - (samla ? .55 : .9)) / (samla ? .35 : .45), 0, 1);
  const ikapp = max(0, langt - (samla ? .9 : 1.7)) * (samla ? 1.05 : .55) + max(0, efter - .8) * .9 + (mark ? max(0, efter - .5) * .5 : 0);
  return efter <= lagg * .4 ? 0 : min(ga * (1 + min(1.8, ikapp)), 1 + (efter - lagg) * (samla ? 8 : 5));
}
