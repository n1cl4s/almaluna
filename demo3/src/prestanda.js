// Lättviktsmätning för start, bildrutor, renderer och ljud. Inga externa beroenden och ingen loggning om ?prestanda saknas.
const runda = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
export class Prestanda {
  constructor(klocka = () => performance.now(), max = 240) { this.klocka = klocka; this.max = max; this.start = klocka(); this.marker = Object.create(null); this.rutor = new Float64Array(max); this.antal = 0; this.pos = 0; this.render = Object.create(null); this.extra = null; this.auto = null; this.senasteLogg = 0; }
  mark(namn) { this.marker[namn] = this.klocka() - this.start; return this.marker[namn]; }
  bild(ms) { if (!Number.isFinite(ms) || ms <= 0 || ms > 250) return; this.rutor[this.pos] = ms; this.pos = (this.pos + 1) % this.max; if (this.antal < this.max) this.antal++; }
  efterRender(info) { const r = info.render; this.render = { samtal: r.calls, trianglar: r.triangles, punkter: r.points, linjer: r.lines, geometrier: info.memory.geometries, texturer: info.memory.textures, program: info.programs?.length || 0 }; }
  nollstallBilder() { this.antal = 0; this.pos = 0; }
  minne() { const m = globalThis.performance?.memory; return m ? { jsHeapMB: runda(m.usedJSHeapSize / 1048576, 1), jsHeapTakMB: runda(m.jsHeapSizeLimit / 1048576, 1) } : null; }
  bildstatistik() { if (!this.antal) return { antal: 0 }; const a = Array.from(this.rutor.subarray(0, this.antal)).sort((x, y) => x - y), sum = a.reduce((s, v) => s + v, 0), p = q => a[Math.min(a.length - 1, Math.floor((a.length - 1) * q))]; return { antal: this.antal, fps: runda(1000 * a.length / sum, 1), medelMs: runda(sum / a.length), p50Ms: runda(p(.5)), p95Ms: runda(p(.95)), p99Ms: runda(p(.99)), maxMs: runda(a[a.length - 1]), over20ms: a.filter(v => v > 20).length, over33ms: a.filter(v => v > 33).length }; }
  snapshot(ljud = globalThis.LJUD?.statistik?.() || null) { const uppstart = {}; for (const k of Object.keys(this.marker)) uppstart[k + 'Ms'] = runda(this.marker[k], 1); return { version: 1, tid: new Date().toISOString(), uppstart, bilder: this.bildstatistik(), senasteRender: { ...this.render }, ljud, minne: this.minne(), ...(this.extra?.() || {}) }; }
  rapport(ljud = undefined) { return JSON.stringify(this.snapshot(ljud), null, 2); }
  kopplaAutomatisk(logg = false, intervallMs = 10000) {
    if (this.auto) return; this.auto = true;
    const skriv = () => { if (logg) console.info('[prestanda] ' + this.rapport(globalThis.LJUD?.statistik?.() || null)); };
    globalThis.addEventListener?.('load', () => { skriv(); setTimeout(() => { this.mark('första-vila'); skriv(); }, 3500); });
    if (logg) setInterval(skriv, intervallMs);
  }
}
export const prestanda = new Prestanda();
