// Första rasten: ett vänligt, skippbart Rastkort som visas en gång på Skolgården och kan öppnas igen med ? eller H.
// Modulen rör inte fysik, kamera, musik eller banans innehåll. Den pausar bara spelet medan kortet är öppet.
const NYCKEL = 'alma3d-rastkort-v1', q = new URLSearchParams(location.search), TVINGA = q.get('guide') === '1', AV = q.get('guide') === '0';
const las = () => { try { return localStorage.getItem(NYCKEL) === '1'; } catch { return true; } };
const spara = () => { try { localStorage.setItem(NYCKEL, '1'); } catch {} };
let öppen = false, pausadeSjälv = false, sedd = las(), väntarFokus = 0;

const stil = document.createElement('style');
stil.textContent = `
#fk-hjalp{position:fixed;right:max(14px,env(safe-area-inset-right));top:calc(max(14px,env(safe-area-inset-top)) + 54px);z-index:38;display:none;align-items:center;gap:7px;height:38px;padding:0 13px 0 8px;border-radius:19px;border:0;background:#0b173bd9;color:#fff;font:800 15px ui-rounded,"SF Pro Rounded","Segoe UI",system-ui,sans-serif;letter-spacing:.01em;box-shadow:0 0 0 1.5px #ffffff59,0 5px 14px #07112e66;cursor:pointer;backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px)}
#fk-hjalp b{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:linear-gradient(#fff7c2,#ffc83d);color:#513000;font-size:17px;line-height:1;box-shadow:0 2px 0 #9b6200}
#fk-hjalp:hover{background:#17316df2}#fk-hjalp:focus-visible,#fk-start:focus-visible,#fk-stang:focus-visible{outline:3px solid #77e6ff;outline-offset:3px}
#fk-fond{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;padding:18px;box-sizing:border-box;background:radial-gradient(ellipse at 50% 30%,#2d4b9c66,#050b20e8 72%);backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px);color:#fff;font-family:ui-rounded,"SF Pro Rounded","Nunito","Segoe UI",system-ui,sans-serif}
#fk-fond.pa{display:flex}
#fk-kort{position:relative;width:min(94vw,770px);max-height:94vh;overflow:auto;box-sizing:border-box;padding:clamp(18px,3.3vh,32px) clamp(18px,3.6vw,38px) clamp(16px,2.8vh,26px);border-radius:30px;background:linear-gradient(155deg,#203f8df2,#0a1738fa 62%,#10193df8);box-shadow:0 0 0 2px #ffffff38,0 28px 70px #000000a0,inset 0 1px 0 #ffffff44;text-align:center;animation:fk-in .32s cubic-bezier(.2,1.4,.4,1) both}
@keyframes fk-in{from{opacity:0;transform:translateY(16px) scale(.96)}to{opacity:1;transform:none}}
#fk-kort::before{content:"";position:absolute;inset:-2px;border-radius:32px;pointer-events:none;background:linear-gradient(130deg,#ffe17a99,#ff8eb900 35%,#64dcff88);z-index:-1;filter:blur(9px)}
.fk-topp{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;text-align:left}
.fk-over{display:inline-flex;align-items:center;gap:7px;padding:5px 11px;border-radius:99px;background:#ffcf4a24;color:#ffe17a;font-size:clamp(11px,1.65vh,13px);font-weight:900;letter-spacing:.1em;text-transform:uppercase}
#fk-kort h2{margin:.24em 0 .08em;font-size:clamp(30px,5.4vh,50px);line-height:1.04;font-weight:900;letter-spacing:-.02em;color:#fff5d8;text-shadow:0 3px 0 #e0487c55,0 8px 22px #00000066}
.fk-under{margin:.35em 0 1em;color:#d9e8ff;font-size:clamp(14px,2vh,17px);font-weight:650;line-height:1.4}
#fk-stang{flex:none;width:38px;height:38px;border-radius:50%;border:0;background:#ffffff17;color:#fff;font:800 22px/1 system-ui;cursor:pointer;box-shadow:inset 0 0 0 1.5px #ffffff42}
#fk-stang:hover{background:#ffffff2e}
.fk-rutor{display:grid;grid-template-columns:1fr 1fr;gap:10px;text-align:left}
.fk-ruta{display:flex;gap:11px;align-items:flex-start;padding:11px 13px;border-radius:17px;background:#ffffff0f;box-shadow:inset 0 0 0 1.5px #ffffff1f,0 2px 8px #0000001f}
.fk-ikon{flex:none;width:38px;height:38px;display:grid;place-items:center;border-radius:12px;background:linear-gradient(145deg,#ffe98f,#ffb13d);color:#4d2c00;font-weight:900;font-size:20px;box-shadow:0 3px 0 #9c5a00}
.fk-ruta:nth-child(2) .fk-ikon{background:linear-gradient(145deg,#b8efff,#61baff);color:#0e3760;box-shadow:0 3px 0 #22669c}
.fk-ruta:nth-child(3) .fk-ikon{background:linear-gradient(145deg,#ffc6e0,#ff78ad);color:#5e153a;box-shadow:0 3px 0 #9f2b5b}
.fk-ruta:nth-child(4) .fk-ikon{background:linear-gradient(145deg,#cbffc2,#69dc78);color:#124d20;box-shadow:0 3px 0 #26753a}
.fk-ruta b{display:block;font-size:clamp(14px,2.05vh,17px);font-weight:900;color:#fff;margin-bottom:2px}
.fk-ruta span{display:block;font-size:clamp(12px,1.75vh,14px);line-height:1.38;color:#d7e3fa;font-weight:600}
.fk-ruta kbd{display:inline-grid;place-items:center;min-width:1.65em;height:1.65em;padding:0 .38em;box-sizing:border-box;border-radius:6px;background:#fff;color:#172a52;font:800 .86em/1 inherit;text-shadow:none;box-shadow:0 2px 0 #8fa6c9;margin:0 1px}
.fk-mal{display:flex;align-items:center;justify-content:center;gap:8px;margin:13px 0 0;padding:9px 14px;border-radius:14px;background:#ffcf4a17;color:#ffecb0;font-weight:750;font-size:clamp(13px,1.9vh,15px);line-height:1.35}
.fk-mal b{color:#fff}
.fk-botten{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px;margin-top:15px}
#fk-start{border:0;border-radius:99px;padding:.66em 1.8em .72em;font:900 clamp(20px,3.05vh,26px)/1 inherit;color:#fff;background:linear-gradient(#ff6b93,#df2c5c);box-shadow:0 0 0 3px #fff,0 6px 0 #98193f,0 12px 22px #00000066;cursor:pointer;text-shadow:0 2px 0 #911738;transition:transform .13s,filter .13s}
#fk-start:hover{transform:translateY(-2px) scale(1.03);filter:brightness(1.06)}#fk-start:active{transform:translateY(3px);box-shadow:0 0 0 3px #fff,0 2px 0 #98193f}
.fk-ater{color:#bcd0f2;font-size:clamp(11px,1.55vh,13px);font-weight:650}
@media(max-height:540px){#fk-kort{padding-top:13px;padding-bottom:13px;border-radius:23px}.fk-under{margin:.2em 0 .55em}.fk-ruta{padding:7px 10px;gap:8px}.fk-ikon{width:31px;height:31px;font-size:16px;border-radius:9px}.fk-ruta b{font-size:13px}.fk-ruta span{font-size:11px;line-height:1.28}.fk-mal{margin-top:8px;padding:6px 10px}.fk-botten{margin-top:9px}#fk-start{padding:.5em 1.45em .56em;font-size:20px;box-shadow:0 0 0 2px #fff,0 4px 0 #98193f}#fk-stang{width:32px;height:32px;font-size:19px}}
@media(max-width:560px){.fk-rutor{grid-template-columns:1fr}.fk-over{font-size:10px}.fk-under{margin-bottom:.6em}}
@media(prefers-reduced-motion:reduce){#fk-kort{animation:none}#fk-start{transition:none}}
`;
document.head.append(stil);

const knapp = document.createElement('button'); knapp.id = 'fk-hjalp'; knapp.type = 'button'; knapp.setAttribute('aria-label', 'Öppna Rastkortet – snabb hjälp'); knapp.innerHTML = '<b>?</b><span>Rastkortet</span>';
const fond = document.createElement('div'); fond.id = 'fk-fond'; fond.setAttribute('role', 'dialog'); fond.setAttribute('aria-modal', 'true'); fond.setAttribute('aria-labelledby', 'fk-rubrik'); fond.setAttribute('aria-hidden', 'true');
fond.innerHTML = `<div id="fk-kort"><div class="fk-topp"><div><span class="fk-over">✏️ Första rasten</span><h2 id="fk-rubrik">Välkommen till Skolgården!</h2><p class="fk-under">Fyra små saker gör hela äventyret lättare att förstå.</p></div><button id="fk-stang" type="button" aria-label="Stäng Rastkortet">×</button></div>
<div class="fk-rutor">
 <div class="fk-ruta"><i class="fk-ikon">→</i><div><b>Spring och hoppa</b><span>Håll åt höger för att springa. Håll kvar hoppet för att hoppa högre. På skärmen använder du knapparna längst ner.</span></div></div>
 <div class="fk-ruta"><i class="fk-ikon">↔</i><div><b>Byt syster</b><span><kbd>C</kbd> eller <kbd>Shift</kbd> byter till Alma eller Luna. Alma kan krypa genom låga tunnlar. Luna svävar med sitt paraply.</span></div></div>
 <div class="fk-ruta"><i class="fk-ikon">★</i><div><b>Håll ögonen öppna</b><span>Samla stjärnor, frukost och bokstäver. Perfekta studsar ger extra fart, poäng och musik.</span></div></div>
 <div class="fk-ruta"><i class="fk-ikon">🔔</i><div><b>Ta dig framåt</b><span>Följ skolgården mot skolklockan längst fram. Rullande saker kan du hoppa över – eller studsa på.</span></div></div>
</div>
<div class="fk-mal"><span>🎯</span><span><b>Ditt mål:</b> ta dig igenom skolgården och ring i skolklockan. Du väljer själv om du vill skynda eller utforska.</span></div>
<div class="fk-botten"><button id="fk-start" type="button">Nu kör vi!</button></div><div class="fk-ater" style="margin-top:9px">Du kan öppna Rastkortet igen med <b>?</b>-knappen eller genom att trycka på <kbd>H</kbd>.</div></div>`;
document.body.append(knapp, fond);
const startKnapp = fond.querySelector('#fk-start');

const spela = () => { try { if (window.SPEL?.ljud?.start) window.SPEL.ljud.start(); } catch {} };
const visa = typ => {
  if (öppen) return; const S = window.SPEL; if (!S) return;
  if (S.lage === 'spel' && !S.pausad) { try { S.pausa(true); pausadeSjälv = true; } catch {} }
  öppen = true; fond.classList.add('pa'); fond.setAttribute('aria-hidden', 'false'); spara(); sedd = true; väntarFokus = requestAnimationFrame(() => { if (öppen) startKnapp.focus({ preventScroll: true }); });
};
const stäng = () => {
  if (!öppen) return; öppen = false; cancelAnimationFrame(väntarFokus); fond.classList.remove('pa'); fond.setAttribute('aria-hidden', 'true'); sedd = true;
  try { if (fond.contains(document.activeElement)) document.activeElement.blur(); } catch {}
  const S = window.SPEL; if (pausadeSjälv && S && S.lage === 'spel' && S.pausad) { try { S.pausa(false); } catch {} } pausadeSjälv = false; spela();
};
knapp.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); knapp.blur(); visa('knapp'); });
startKnapp.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); stäng(); });
fond.querySelector('#fk-stang').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); stäng(); });
fond.addEventListener('pointerdown', e => { if (e.target === fond) stäng(); });
// Fångas före spelets egna tangentbordskod så att kortet inte råkar styra spelet bakom sig.
addEventListener('keydown', e => {
  const k = e.key;
  if (öppen) { if (k === 'Escape' || k === 'Enter' || k === ' ') { e.preventDefault(); e.stopImmediatePropagation(); stäng(); } else if (k === 'Tab') { e.stopImmediatePropagation(); const f = [...fond.querySelectorAll('button')]; const i = f.indexOf(document.activeElement); const n = f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length] || startKnapp; e.preventDefault(); n.focus({ preventScroll: true }); } else { e.stopImmediatePropagation(); } return; }
  if ((k === 'h' || k === 'H' || k === '?') && !e.repeat) { const S = window.SPEL; if (S && S.BAN?.id === 'skolgard' && S.lage === 'spel' && !S.pausad) { e.preventDefault(); e.stopImmediatePropagation(); visa('tangent'); } }
}, true);

const kolla = () => {
  const S = window.SPEL; if (!S) return;
  const rättBana = S.BAN?.id === 'skolgard', syns = rättBana && S.lage === 'spel' && !öppen && !S.pausad;
  knapp.style.display = syns ? 'inline-flex' : 'none';
  if (!AV && (TVINGA || !sedd) && rättBana && S.lage === 'spel' && !öppen) visa('auto');
};
setInterval(kolla, 140); kolla();
