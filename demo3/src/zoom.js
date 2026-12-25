// Safari på iPhone struntar i user-scalable=no. Två tummar samtidigt eller ett dubbeltryck kan zooma hela sidan, och då hamnar flickorna och knapparna utanför skärmen.
// Här stoppas gesterna, och har sidan ändå blivit zoomad läggs allt tillbaka på plats av sig självt.
export function ingenZoom() {
  const d = document, vv = window.visualViewport, stopp = e => { if (e.cancelable) e.preventDefault(); }, akta = { passive: false, capture: true };
  for (const n of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) d.addEventListener(n, stopp, akta);
  for (const n of ['touchstart', 'touchmove']) d.addEventListener(n, e => { if (e.touches.length > 1) stopp(e); }, akta);
  let sist = 0; d.addEventListener('touchend', e => { const n = e.timeStamp, dubbel = n - sist < 320; sist = n; if (dubbel && !e.target.closest?.('button,a,input')) stopp(e); }, akta);
  addEventListener('wheel', e => { if (e.ctrlKey) stopp(e); }, akta);
  if (!vv) return; const meta = d.querySelector('meta[name=viewport]'), org = meta.content, b = d.body; let t = 0, flyttad = false;
  // sista utvägen: krymp sidan lika mycket som den är zoomad, så att allt ryms i det man ser
  const passa = () => { const s = vv.scale; if (s > 1.02) { flyttad = true; b.style.transformOrigin = '0 0'; b.style.transform = `translate(${vv.offsetLeft}px,${vv.offsetTop}px) scale(${1 / s})`; } else if (flyttad) { flyttad = false; b.style.transform = b.style.transformOrigin = ''; } };
  const kolla = () => { if (vv.scale <= 1.02) { passa(); if (scrollX || scrollY) scrollTo(0, 0); return; } if (flyttad) return passa(); if (t) return; meta.content = org.replace('initial-scale=1', 'initial-scale=1,minimum-scale=1'); scrollTo(0, 0); t = setTimeout(() => { t = 0; meta.content = org; passa(); }, 260); };
  vv.addEventListener('resize', kolla); vv.addEventListener('scroll', kolla); addEventListener('pageshow', kolla); addEventListener('orientationchange', () => setTimeout(kolla, 400)); kolla();
}
/** Skärmens storlek som om sidan aldrig var zoomad. Safari ger annars bara den bit man ser. */
export const skarmMatt = () => { const s = window.visualViewport?.scale || 1, e = document.documentElement; return s > 1.02 ? [e.clientWidth, e.clientHeight] : [innerWidth, innerHeight]; };
