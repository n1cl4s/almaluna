// Startar kartan, eller den bana som står efter # i adressen. Båda ligger i samma fil men bara den ena körs.
import { valdBana } from './adress.js';
import { BANOR } from './banor.js';
// Från kartan till en bana laddas sidan inte om: då skulle webbläsaren tysta ljudet tills man trycker igen.
const noder = () => [...document.body.childNodes].filter(n => n.nodeName !== 'SCRIPT'), rent = noder().map(n => n.cloneNode(true)), klass = document.body.className;
// startbilden hinner visas innan banan byggs
const tillBanan = () => { noder().forEach(n => n.remove()); document.body.prepend(...rent); document.body.className = klass; requestAnimationFrame(() => setTimeout(() => import('./main.js').catch(() => location.reload()))); };
if (BANOR.some(b => b.id === valdBana())) import('./main.js'); else import('./karta.js').then(k => k.vidStart(tillBanan));
