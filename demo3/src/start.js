// Startar kartan, eller den bana som står efter # i adressen. Båda ligger i samma fil men bara den ena körs.
import { BANOR } from './banor.js';
if (BANOR.some(b => b.id === location.hash.slice(1))) import('./main.js'); else import('./karta.js');
