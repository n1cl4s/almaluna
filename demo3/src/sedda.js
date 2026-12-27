// Vilka stora ögonblick man redan har sett. Första gången får de ta sin tid, sedan är de kortare.
const NYCKEL = 'alma3d-sedda', las = () => { try { return JSON.parse(localStorage.getItem(NYCKEL)) || {}; } catch { return {}; } };
export const sedd = id => !!las()[id];
export const minnsSedd = id => { try { const s = las(); if (!s[id]) { s[id] = 1; localStorage.setItem(NYCKEL, JSON.stringify(s)); } } catch { /* lagringen är låst */ } };
