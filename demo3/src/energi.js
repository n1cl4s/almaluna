// Varje tjej har en egen mätare och egna hjärtan. Hinder, fiender och hårda fall tar kraft. Choklad ger Alma 30 % och mjölk ger Luna 30 %.
// När kraften är slut svimmar hon och tappar ett hjärta. Har hon hjärtan kvar vaknar hon med full kraft, annars tar systern över tills hennes glaslåda är krossad.
// Två hjärtan var från början, och fyra att hämta på varje bana. Den man spelar just då får hjärtat, så man får byta tjej för att fylla på hos den andra.
const TRAFF = 34, FALL = 12, MAT = 30, HARDFALL = 25, HSTART = 2, HMAX = 3, $ = i => document.getElementById(i), BADA = ['alma', 'luna'];
const HJ = '<svg viewBox="0 0 32 30"><use href="#hjform"/></svg>', visat = { alma: -1, luna: -1 };
export const energi = { alma: 100, luna: 100, hjartan: { alma: HSTART, luna: HSTART }, TRAFF, FALL, MAT, HARDFALL, HSTART, HMAX,
  rita(vem) { for (const q of BADA) { const e = $('pb-' + q), v = this[q], h = this.hjartan[q]; e.style.setProperty('--n', v + '%'); e.classList.toggle('aktiv', q === vem); e.classList.toggle('hel', q !== vem && v >= 100 && h >= HSTART); /* hos systern syns mätaren bara när hon har tappat något */ e.classList.toggle('lag', v > 0 && v <= 34); e.classList.toggle('tom', v <= 0 && h <= 0); e.setAttribute('aria-valuenow', v);
    if (visat[q] !== h) { const ny = visat[q] >= 0 && h > visat[q], w = e.querySelector('.hj'); visat[q] = h; w.innerHTML = Array.from({ length: Math.max(HSTART, h) }, (_, i) => `<i class="${i >= h ? 'slut' : ny && i === h - 1 ? 'ny' : ''}">${HJ}</i>`).join(''); w.setAttribute('aria-label', h + (h === 1 ? ' hjärta' : ' hjärtan')); } } },
  blink(q, k) { const e = $('pb-' + q); e.classList.remove('ont', 'gott'); void e.offsetWidth; e.classList.add(k); },
  skada(vem, n) { this[vem] = Math.max(0, this[vem] - n); this.blink(vem, 'ont'); this.rita(vem); return this[vem] > 0; },
  // giftigt vatten drar jämnt så länge man är i det
  dra(vem, n) { this[vem] = Math.max(0, this[vem] - n); this.rita(vem); return this[vem] > 0; }, GIFT: 10,
  /** En träff: tre tar ett hjärta i värld 1, två räcker i de andra världarna */
  traff: hem => hem ? TRAFF : 50,
  // bara den vars mat det är kan ta den
  mat(vem) { this[vem] = Math.min(100, this[vem] + MAT); this.blink(vem, 'gott'); this.rita(vem); },
  /** Ger true om hjärtat fick plats */
  hjarta(vem) { if (this.hjartan[vem] >= HMAX) return false; this.hjartan[vem]++; this.blink(vem, 'gott'); this.rita(vem); return true; },
  /** Tappar ett hjärta. Ger hur många som är kvar */
  tappaHjarta(q, vem) { this.hjartan[q] = Math.max(0, this.hjartan[q] - 1); this.rita(vem); return this.hjartan[q]; },
  vakna(vem) { this[vem] = 100; this.blink(vem, 'gott'); this.rita(vem); },
  // glaslådan hämtar tillbaka systern med full kraft och ett hjärta
  liv(q, vem) { this[q] = 100; this.hjartan[q] = Math.max(1, this.hjartan[q]); this.blink(q, 'gott'); this.rita(vem); },
  /** Hur högt hon hoppar mot det vanliga: full kraft ger 2 % mer, och varje tiondel som saknas tar 1 % */
  hojd(vem) { return .92 + this[vem] / 1000; },
  /** Lite tillbaka för något modigt */
  ge(vem, n) { if (this[vem] <= 0 || this[vem] >= 100) return false; this[vem] = Math.min(100, this[vem] + n); this.blink(vem, 'gott'); this.rita(vem); return true; },
  full(vem) { this.alma = this.luna = 100; this.hjartan.alma = this.hjartan.luna = HSTART; this.rita(vem); } };
