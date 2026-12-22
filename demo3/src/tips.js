// Kontextuella engångstips. Rena kriterier + en liten sparad mängd sedda tips.
export const TIPSNYCKEL = 'alma3d-tips';

export class Tips {
  constructor(lagring, touch = false) {
    this.lagring = lagring; this.touch = touch; this.sedda = new Set();
    try { const q = JSON.parse(lagring?.getItem?.(TIPSNYCKEL) || '[]'); if (Array.isArray(q)) for (const id of q) if (typeof id === 'string') this.sedda.add(id); } catch {}
  }
  har(id) { return this.sedda.has(id); }
  markera(id) { this.sedda.add(id); try { this.lagring?.setItem?.(TIPSNYCKEL, JSON.stringify([...this.sedda])); } catch {} }
  aterstall() { this.sedda.clear(); try { this.lagring?.removeItem?.(TIPSNYCKEL); } catch {} }
  kandidat({ x, vem, mark, tunnel, vatten, hot, klattra }) {
    if (!Number.isFinite(x)) return null;
    if (Array.isArray(klattra) && !this.har('klattratrad')) { const t = klattra.find(q => Math.abs(x - q.x) < 3.6); if (t) return { id: 'klattratrad', text: this.touch ? 'Klättereken! Håll in mot trädet med gå-knappen för att klättra. Tryck Hoppa för att kasta dig ner.' : 'Klättereken! Håll in mot trädet för att klättra. Tryck Mellanslag för att kasta dig ner.' }; }
    if (tunnel && Number.isFinite(tunnel.x0) && Number.isFinite(tunnel.x1) && x > tunnel.x0 - 6 && x < tunnel.x1) {
      if (vem === 'luna' && !this.har('tunnel-luna')) return { id: 'tunnel-luna', text: `Alma kan krypa genom tunnlarna. Byt till Alma med ${this.touch ? 'Byt-knappen' : 'C eller Shift'}.` };
      if (vem === 'alma' && mark && !this.har('tunnel-alma')) return { id: 'tunnel-alma', text: 'Alma kryper automatiskt när hon springer in i en låg tunnel.' };
    }
    if (Array.isArray(vatten)) {
      const gap = vatten.find(d => Number.isFinite(d.x0) && x < d.x0 && d.x0 - x < 5.5);
      if (gap) {
        if (vem === 'luna' && !this.har('svav-luna')) return { id: 'svav-luna', text: 'Håll kvar hoppet när Luna faller så öppnar hon paraplyet och svävar.' };
        if (vem === 'alma' && !this.har('svav-alma')) return { id: 'svav-alma', text: `Luna kan sväva över breda gap. Byt till Luna med ${this.touch ? 'Byt-knappen' : 'C eller Shift'} och håll kvar hoppet.` };
      }
    }
    if (Array.isArray(hot)) {
      const hinder = hot.find(h => !h.borta && Number.isFinite(h.x) && h.x > x - .3 && h.x - x < 6.5);
      if (hinder && !this.har('rullhinder')) return { id: 'rullhinder', text: 'Hoppa på det rullande hindret för en studs – eller över det.' };
    }
    return null;
  }
}
