// Spelet ska gå att spela även inbäddat i en annan sida, till exempel en förhandsvisning.
// Där kan både adressen och webbläsarens lagring vara låsta.
let vald = '';
/** Banan som är vald: den i adressen, annars den som valdes senast sedan sidan laddades. */
export const valdBana = () => vald || location.hash.slice(1);
/** Skriver banan i adressen om det går. */
export const settBana = id => { vald = id; try { history.replaceState(null, '', '#' + id); } catch { /* inbäddad: banan finns kvar i vald */ } };
for (const namn of ['localStorage', 'sessionStorage']) {
  try { window[namn].getItem('alma3d'); } catch {
    const m = new Map();
    Object.defineProperty(window, namn, { value: { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } } });
  }
}
