// Varje tjej har en egen power bar. Hinder och fiender tar energi, mjölk och choklad ger 30 % tillbaka.
const TRAFF = 25, FALL = 10, MAT = 30, $ = i => document.getElementById(i);
export const energi = { alma: 100, luna: 100, TRAFF, FALL, MAT,
  rita(vem) { for (const q of ['alma', 'luna']) { const e = $('pb-' + q), v = this[q]; e.style.setProperty('--n', v + '%'); e.classList.toggle('aktiv', q === vem); e.classList.toggle('lag', v > 0 && v <= 30); e.classList.toggle('tom', v <= 0); e.setAttribute('aria-valuenow', v); } },
  blink(q, k) { const e = $('pb-' + q); e.classList.remove('ont', 'gott'); void e.offsetWidth; e.classList.add(k); },
  skada(vem, n) { this[vem] = Math.max(0, this[vem] - n); this.blink(vem, 'ont'); this.rita(vem); return this[vem] > 0; },
  // den som dricker får energin; är hennes stapel full går den till systern
  mat(vem) { const a = vem === 'alma' ? 'luna' : 'alma', q = this[vem] >= 100 ? a : vem; this[q] = Math.min(100, this[q] + MAT); this.blink(q, 'gott'); this.rita(vem); return q; },
  full(vem) { this.alma = this.luna = 100; this.rita(vem); } };
