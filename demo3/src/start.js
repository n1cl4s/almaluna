// Startar kartan, eller den bana som står efter # i adressen. Båda ligger i samma fil men bara den ena körs.
import './kontroll.js'; import './utmaning.js'; import './dev.js'; import { valdBana } from './adress.js';
import { BANOR } from './banor.js'; import { hamta, hamtaAllt } from './del.js'; import { GARDEROB } from './klader.js';
import { ljud } from './ljud.js'; // redan det första trycket väcker spelets ljud
// Från kartan till en bana laddas sidan inte om: då skulle webbläsaren tysta ljudet tills man trycker igen.
const noder = () => [...document.body.childNodes].filter(n => n.nodeName !== 'SCRIPT'), rent = noder().map(n => n.cloneNode(true)), klass = document.body.className;
// medan banan byggs visas laddbilden (#ladd), inte startbilden: den hör bara till starten
const tillBanan = () => { const v = (() => { try { return localStorage.getItem('alma3d-varld') || 'verk'; } catch { return 'verk'; } })(), h = document.documentElement.classList; h.remove('faller', 'drom', 'godis', 'mard', 'v-verk', 'v-godis', 'v-drom', 'v-mard'); h.add('direkt', 'v-' + v); noder().forEach(n => n.remove()); document.body.prepend(...rent); document.body.className = klass; requestAnimationFrame(() => setTimeout(() => hamtaAllt().then(() => Promise.resolve(ljud.forbered(valdBana(), 8)).then(() => import('./main.js'))).catch(() => location.reload()))); };
// kartan behöver bara tjejerna, och kläderna om de har något från butikerna på sig. Resten hämtas under tiden
const paKartan = () => Promise.all([hamta('tjejer'), Object.values(GARDEROB.pa).some(p => p.byxor || p.skor || p.troja) && hamta('klader')]).then(() => { hamtaAllt().then(() => hamta('heja')); });
const starta = () => BANOR.some(b => b.id === valdBana()) ? hamtaAllt().then(() => import('./main.js')) : paKartan().then(() => import('./karta.js')).then(k => k.vidStart(tillBanan));
// ett tryck medan spelet byggs bakom startbilden sparas och räknas när det är klart
if (sessionStorage.getItem('alma3d-direkt') || navigator.webdriver) starta(); // tillbaka från en bana, eller ett test
else { let tryckt = false; const ta = () => { tryckt = true; }, ruta = document.getElementById('start'); ruta.addEventListener('pointerdown', ta); addEventListener('keydown', ta);
  setTimeout(() => starta().then(() => { ruta.removeEventListener('pointerdown', ta); removeEventListener('keydown', ta); if (tryckt) ruta.dispatchEvent(new PointerEvent('pointerdown')); }), 80); }
// på hemskärmen och utan internet: se sw.js. Bara där spelet ligger på riktigt, inte i förhandsvisningar
if ('serviceWorker' in navigator && /(^|\.)github\.io$|^localhost$/.test(location.hostname) && (self === top || window.IRAM)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
