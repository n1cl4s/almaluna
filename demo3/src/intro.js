// Introfilmen (intro.mp4 bredvid index.html). Den slutar på samma bild som startskärmen, som sedan väntar på ett tryck.
// Webbläsare spelar oftast inte ljud före första trycket: då går filmen tyst, första trycket slår på ljudet och nästa hoppar över.
// Ger ett löfte som löses när filmen är slut. Spelet byggs först då, annars hackar filmen.
export function intro() {
  let fardig; const lofte = new Promise(ok => { fardig = ok; });
  const q = new URLSearchParams(location.search);
  if (sessionStorage.getItem('alma3d-direkt') || (navigator.webdriver && !q.has('intro'))) { fardig(false); return lofte; } // tillbaka från en bana, eller ett test
  const ram = document.createElement('div'), v = document.createElement('video');
  ram.id = 'intro'; ram.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
  Object.assign(v, { src: 'intro.mp4', playsInline: true, preload: 'auto' }); ram.prepend(v); document.body.append(ram);
  const ikon = () => ram.classList.toggle('tyst', v.muted);
  let klar = false; const slut = () => { if (klar) return; klar = true; fardig(true); removeEventListener('keydown', tangent, true); ram.style.opacity = 0; ram.style.pointerEvents = 'none'; setTimeout(() => { v.pause(); ram.remove(); }, 350); };
  const tryck = () => { if (v.muted) { v.muted = false; ikon(); v.play().catch(slut); } else slut(); };
  // spelet under filmen ska inte höra tangenterna
  const tangent = e => { e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) tryck(); };
  addEventListener('keydown', tangent, true); ram.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); tryck(); });
  v.addEventListener('ended', slut); v.addEventListener('error', slut);
  v.play().catch(() => { v.muted = true; ikon(); v.play().catch(slut); });
  setTimeout(() => { if (v.readyState < 3 && !v.currentTime) slut(); }, 6000); // filmen kommer inte fram: hoppa till startbilden
  return lofte;
}
