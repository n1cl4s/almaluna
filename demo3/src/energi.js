// Varje tjej har en egen power bar. Hinder, fiender och hårda fall tar kraft. Choklad ger Alma 30 % och mjölk ger Luna 30 %. Den som får slut försvinner tills systern krossar hennes glaslåda.
const TRAFF = 25, FALL = 10, MAT = 30, HARDFALL = 20, $ = i => document.getElementById(i);
export const energi = { alma: 100, luna: 100, TRAFF, FALL, MAT, HARDFALL,
  rita(vem) { for (const q of ['alma', 'luna']) { const e = $('pb-' + q), v = this[q]; e.style.setProperty('--n', v + '%'); e.classList.toggle('aktiv', q === vem); e.classList.toggle('lag', v > 0 && v <= 30); e.classList.toggle('tom', v <= 0); e.setAttribute('aria-valuenow', v); } },
  blink(q, k) { const e = $('pb-' + q); e.classList.remove('ont', 'gott'); void e.offsetWidth; e.classList.add(k); },
  skada(vem, n) { this[vem] = Math.max(0, this[vem] - n); this.blink(vem, 'ont'); this.rita(vem); return this[vem] > 0; },
  // giftigt vatten drar jämnt så länge man är i det
  dra(vem, n) { this[vem] = Math.max(0, this[vem] - n); this.rita(vem); return this[vem] > 0; }, GIFT: 10,
  // bara den vars mat det är kan ta den
  mat(vem) { this[vem] = Math.min(100, this[vem] + MAT); this.blink(vem, 'gott'); this.rita(vem); },
  // glaslådan hämtar tillbaka systern med full kraft
  liv(q, vem) { this[q] = 100; this.blink(q, 'gott'); this.rita(vem); },
  full(vem) { this.alma = this.luna = 100; this.rita(vem); } };
