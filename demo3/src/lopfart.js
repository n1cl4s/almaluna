// Mjukare ansats på vanlig mark: behåll snabb respons och den gamla toppfarten.
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const lopaccel = (acc, fart, maxfart) =>
  acc * (.55 + .45 * smooth(0, .65, fart / maxfart) - .18 * smooth(.78, 1, fart / maxfart));
