import { GODIS_STRAND, GODIS_LJUS, GODIS_KULOR, GODIS_TROLL, GODIS_POP, GODIS_POP_DJUP, GODIS_MAX, DAL_LEK, godisPastell, VADDKV, NY_MILJO, MANATT, miljoProfil, detaljProfil, ytaProfil } from './miljostil.js';
// Färger, ljus och himmel för varje bana. Mörkare, mustigare Rayman/Yooka-färger: djup skugga, mättad sol och färgstark horisont.
const S = (låg, mitt, topp, horisont, sol, solstyrka = 1, stjärnor = 0, norrsken = 0) => ({ låg, mitt, topp, horisont, sol, solstyrka, stjärnor, norrsken });
export const TEMAN = {
  // färgerna följer skolan på riktigt: mulen vårhimmel, vita paneler, tegel, grus och dämpat grönt
  skolgard: { fog: '#cdd3d6', fogN: 34, fogF: 210, sol: '#fff0d8', solI: 3.0, fyll: '#c4d4e6', fyllI: .62, exp: .98, env: .82,
    sky: S('#ece4d6', '#b4c0cc', '#7f93ab', '#f2e6d2', '#fff0d0', .55), shaft: '#fff0d0', huvud: [1., .95, .86], mys: .08, bark: '#5d4a3a',
    mark: { g: ['#42682c', '#7c9a48', '#5d8040'], s: ['#9a8a7c', '#b3a496', '#87786c', '#a89a8c'], a: ['#6e7376', '#8b9092'], gr: ['#86736c', '#a5938a'], j: ['#6b5140', '#35281f', '#85664e'], st: ['#5f5044', '#a89a8c'], r: '#a89a8c' },
    gras: ['#3c6326', '#93ad57', .08], löv: ['#4f8a34', '#7fa848', '#33663a', '#c98a3a', '#c98a98', '#2f5a38'], vatten: { w: ['#5b7c92', '#a9bcc6'], d: ['#3f5a6c', '#2c4252'] },
    partikel: { f: ['#8fa84c', '#b9a04a', '#7c9a48', '#d8cfae', '#a8b86a'], pol: '#fffaf0' }, studs: ['#3a6f96', '#2b3440'],
    fjärran: [[-120, 4, '#8fa38f', '#a9b6a6', 2, 2.2], [-160, 6, '#a9b7bd', '#c0c9cc', 4, 1.3]] },
  // skateparken: samma trakt som skolan, en klar vårdag
  skatepark: { fog: '#d5dfe6', fogN: 40, fogF: 230, sol: '#fff2da', solI: 3.3, fyll: '#bcd4ee', fyllI: .66, exp: .98, env: .86,
    sky: S('#cfe4f4', '#6fb0ea', '#2f78cc', '#fbf0dc', '#fff4da', .7), shaft: '#fff0d0', huvud: [1., .97, .90], mys: .06, bark: '#5d4a3a',
    mark: { g: ['#4a7a2e', '#84a84a', '#64903e'], s: ['#9a8a7c', '#b3a496', '#87786c', '#a89a8c'], a: ['#7d8386', '#9aa0a2'], gr: ['#86736c', '#a5938a'], j: ['#6b5140', '#35281f', '#85664e'], st: ['#5f5044', '#a89a8c'], r: '#a89a8c' },
    gras: ['#3f6e28', '#98b456', .07], löv: ['#5a9a3a', '#86b04c', '#3f7a3e', '#8fae50', '#6f9a3c', '#2f5a38'], vatten: { w: ['#5b7c92', '#a9bcc6'], d: ['#3f5a6c', '#2c4252'] },
    partikel: { f: ['#d8cfae', '#b9a04a', '#f0b45a'], pol: '#fffaf0' }, studs: ['#3a6f96', '#2b3440'],
    fjärran: [[-120, 4, '#93a596', '#b0bcae', 2, 2.2], [-160, 6, '#aebcc4', '#c6d0d4', 4, 1.3]] },
  djungel: { fog: '#8fd8bc', fogN: 34, fogF: 200, sol: '#ffe2a0', solI: 3.4, fyll: '#6fc8e0', fyllI: .42, exp: .89, env: .58,
    sky: S('#a8e8d0', '#1290d8', '#073c94', '#ffd868', '#fff2b0'), shaft: '#fff0a0', huvud: [1., .9, .56], mys: .2, bark: '#6b4a2a',
    mark: { g: ['#075426', '#229234', '#0c7640'], s: ['#d9a94e', '#f0cc7a', '#b8803a', '#e6c078'], a: ['#8e9a80', '#b8c2a0'], j: ['#9c4c22', '#55240f', '#c06e30'], st: ['#84542e', '#cfa274'], r: '#dcb882' },
    gras: ['#074e1e', '#48ac34', .012], löv: ['#0c742a', '#249832', '#085a3a', '#62a628', '#dc8624', '#074e30'], vatten: { w: ['#0e98b0', '#54e0d0'], d: ['#0a7896', '#065272'] },
    partikel: { f: ['#6ce04a', '#ffd23a', '#ff9a3a', '#3fd8c0', '#ff7ab0'], pol: '#fffbe0' }, studs: ['#13a89a', '#0e5c66'],
    fjärran: [[-200, 52, '#2a8a8c', '#9adcc0', 1, 1.2], [-150, 30, '#1f7a6e', '#7cc8a8', 4, 1.6], [-108, 15, '#176a4c', '#4fae6e', 2, 2]] },
  pirat: { fog: '#f0a878', fogN: 34, fogF: 195, sol: '#ffb062', solI: 3.6, fyll: '#8f9cff', fyllI: .42, exp: .95, env: .60,
    sky: S('#ffc070', '#c04a96', '#221e60', '#ffa445', '#ffd884'), shaft: '#ffb870', huvud: [1., .78, .5], mys: .19, bark: '#8a6038',
    mark: { g: ['#c99a5a', '#e8c47c', '#d6a862'], s: ['#e2b276', '#f6d49c', '#c48a4e', '#ecc48a'], a: ['#a86a3a', '#cf9252'], j: ['#b05e34', '#5c2c18', '#cf8044'], st: ['#8a542c', '#d8a474'], r: '#e4c08c' },
    gras: ['#a87626', '#f0cc70', .02], löv: ['#1fa046', '#54d048', '#0e7a4a', '#ffb032', '#ff8a4a', '#166a3e'], vatten: { w: ['#0f6aa8', '#38b4d4'], d: ['#0b4e84', '#07305c'] },
    partikel: { f: ['#ffb347', '#ff7a5a', '#ffd86a', '#e0608a', '#8a6ad8'], pol: '#ffe6c0' }, studs: ['#d43c4a', '#5a1c24'],
    fjärran: [[-200, 40, '#6a3a8a', '#d86a8a', 1, 1], [-150, 22, '#4a2a78', '#b04a7a', 4, 1.4], [-110, 10, '#2a1e5e', '#7a3a7a', 2, 1.8]] },
  sno: { fog: '#a9c8ee', fogN: 34, fogF: 200, sol: '#e6ecff', solI: 3.0, fyll: '#7a9cff', fyllI: .5, exp: .93, env: .70,
    sky: S('#c2d8f8', '#3a68cc', '#0c1658', '#ff8cc8', '#f0f6ff', .8, 1, 1), shaft: '#c8ecff', huvud: [.82, .92, 1.], mys: .15, bark: '#4a3a4a',
    mark: { g: ['#9cc0ec', '#f0f8ff', '#c4e0fa'], s: ['#9cbce0', '#c8e0f8', '#7498c6', '#b0d0ee'], a: ['#5874a4', '#84a2cc'], j: ['#4e5e88', '#262f50', '#6e7aac'], st: ['#44507a', '#9cb0d8'], r: '#aebce0' },
    gras: ['#4268ac', '#d0e4fa', 0], löv: ['#155a5e', '#249086', '#0f464a', '#38b096', '#155a5e', '#54c0ac'], vatten: { w: ['#1c7ec0', '#7cd8f4'], d: ['#125294', '#0c346c'] },
    partikel: { f: ['#cfe8ff', '#dcecff', '#c4e2ff', '#a8d0ff', '#eaf6ff'], pol: '#ffffff', snö: 1 }, studs: ['#2f8fe0', '#173a6a'],
    fjärran: [[-200, 62, '#2a3f88', '#7a9ad8', 1, 1.3], [-150, 40, '#23347a', '#5f84c8', 4, 1.6], [-110, 22, '#1c2c68', '#4a6cb0', 2, 2.2]] },
  oken: { fog: '#f2cc94', fogN: 34, fogF: 205, sol: '#ffe0a0', solI: 3.9, fyll: '#8fc8ff', fyllI: .4, exp: .95, env: .62,
    sky: S('#ffd080', '#2fa8e8', '#0e4cb8', '#ffc060', '#fff2b8'), shaft: '#ffe29a', huvud: [1., .86, .56], mys: .2, bark: '#8a6238',
    mark: { g: ['#d68e3a', '#f0c46a', '#e2a852'], s: ['#eab866', '#ffdc98', '#cc883e', '#f2cc84'], a: ['#c98a4c', '#e0aa66'], j: ['#b4562e', '#622814', '#d87a42'], st: ['#9c522e', '#e0ac74'], r: '#e8bc84' },
    gras: ['#a86a1e', '#f0cc68', .02], löv: ['#269036', '#66d434', '#187c46', '#ffac24', '#ff7634', '#146c3c'], vatten: { w: ['#0e9cc4', '#5fe0dc'], d: ['#0a72a0', '#066080'] },
    partikel: { f: ['#ffd06a', '#ff9a4a', '#ffe89a', '#f0b860', '#ffb47a'], pol: '#fff2cc' }, studs: ['#e0503a', '#6a2014'],
    fjärran: [[-200, 42, '#c87a5a', '#f0b47a', 1, 1], [-150, 28, '#b86a52', '#e8a870', 4, 1.4], [-110, 14, '#a85e4a', '#d8986a', 2, 2]] },
  klock: { fog: '#1e2458', fogN: 30, fogF: 175, sol: '#ffcf88', solI: 3.4, fyll: '#5c78ff', fyllI: .42, exp: .97, env: .54,
    sky: S('#343a86', '#161c58', '#05082a', '#c05a3e', '#ffd28a', 1, 1, 0), shaft: '#ffd890', huvud: [1., .84, .52], mys: .22, bark: '#3e3040',
    mark: { g: ['#1a5e64', '#48a494', '#268078'], s: ['#b87c30', '#e0a850', '#8a5220', '#d8a458'], a: ['#5a5674', '#7c789a'], j: ['#5c3424', '#2e1610', '#7a442c'], st: ['#4e3424', '#b88c52'], r: '#e0b468' },
    gras: ['#0e444a', '#58b494', .03], löv: ['#166a62', '#dc9e40', '#0e4650', '#f2c050', '#b86c30', '#12605a'], vatten: { w: ['#146494', '#44b4d0'], d: ['#0c4670', '#062a4c'] },
    partikel: { f: ['#ffd060', '#ffb43a', '#ffe89a', '#8ad8e0', '#ff9a4a'], pol: '#fff0c0' }, studs: ['#f0a830', '#5c3610'], moln: ['#333c80', '#40428e', '#1e2460'],
    fjärran: [[-190, 44, '#0e1238', '#2a3170', 1, 1], [-145, 28, '#0c1030', '#202760', 4, 1.4], [-105, 14, '#0a0c28', '#181e4e', 2, 2]] },
  // EXTREME ZONE: ljus trampolinhall som i 2D-demon – gråblå vägg, vitt tak med lysrör, röd list, ljust golv.
  xzone: { fog: '#8f8c9a', fogN: 40, fogF: 220, sol: '#ffe6d2', solI: 2.5, fyll: '#ccc6f4', fyllI: .8, exp: .98, env: .8,
    sky: S('#eceae8', '#d4d6da', '#a9acb4', '#c8cbd0', '#ffffff', .6), shaft: '#ffffff', huvud: [1., .96, .92], mys: .10, bark: '#3a3d45',
    mark: { g: ['#c8c7cc', '#e2e1e4', '#d4d3d8'], s: ['#d8d6da', '#eceae8', '#b8b6bc', '#e0dee2'], a: ['#c9c8ce', '#dedde2'], j: ['#7a2a6a', '#35124c', '#c0448a'], st: ['#6a6870', '#c8c6cc'], r: '#e8484a' },
    gras: ['#b4b4bc', '#d4d4da', 0], löv: ['#3a3d45', '#ff4a5a', '#5c616c', '#ffd0d4', '#241058', '#8a8e98'], vatten: { w: ['#fff0f4', '#ffd0d8'], d: ['#f0b0c0', '#d08098'] },
    partikel: { f: ['#ff7a5a', '#f4f0ea', '#e8e8ee'], pol: '#ffffff' }, studs: ['#ff4a5a', '#ffd0d4'], moln: false,
    fjärran: [[-190, 54, '#5c616c', '#a9acb4', 1, 1.2], [-150, 36, '#6a6f7a', '#b8bcc4', 4, 1.4], [-108, 20, '#8a8e98', '#c8cbd0', 2, 2]] },
  // Ljusträdets krona: en klar natt med norrsken. Trädet är det som lyser upp banan (src/ljustrad.js).
  ljustrad: { fog: '#0c2a40', fogN: 24, fogF: 130, sol: '#cfe6ff', solI: 2.5, fyll: '#8ab4d8', fyllI: .85, exp: 1.0, env: .5,
    sky: S('#1c5a68', '#0e2c50', '#050f24', '#5ac8b8', '#ffffff', 1, .8, .5), shaft: '#c8f0ff', huvud: [1., .97, .90], mys: .2, bark: '#2c2a40',
    mark: { g: ['#0c3a48', '#1f7a74', '#12505a'], s: ['#3a4660', '#566684', '#2a3650', '#4a5a78'], a: ['#34506a', '#446480'], j: ['#1c2440', '#0c1226', '#2a3452'], st: ['#22304c', '#4a6684'], r: '#5a8a98' },
    gras: ['#0c3f4a', '#3fb8a0', .06], löv: ['#2fae8a', '#3fc89a', '#a8e08a', '#ffcf5a', '#ff8fa0', '#ffe9b0'], vatten: { w: ['#1a4a8a', '#8ad8ff'], d: ['#0a2a5a', '#041030'] },
    partikel: { f: ['#ffd27a', '#8affd8', '#fff0c0'], pol: '#fff0c8' }, studs: ['#ffd05a', '#1a3a4a'], moln: false,
    fjärran: [[-200, 46, '#1b405e', '#2c7180', 1, 1.2], [-150, 28, '#133750', '#225d70', 4, 1.5], [-110, 14, '#0a2238', '#18495a', 2, 2]] },
  // Drömmarnas dal: skymning, glödande svampar och svävande öar – Rayman/Yooka-fantasi.
  mansjo: { fog: '#1a3458', fogN: 14, fogF: 60, sol: '#e8f4ff', solI: 2.5, fyllI: .95, exp: 1.02, env: .55,
    sky: S('#8ab8d0', '#4a6aa0', '#0a1430', '#ffd0a8', '#ffffff', 1, .6), shaft: '#c8e8ff', huvud: [.9, .95, 1.], mys: .2, fyll: '#8ab8ff', bark: '#1a2446',
    mark: { g: ['#123a5a', '#2a7a86', '#1a4a78'], s: ['#4a5a8a', '#7a8ab0', '#3a4a78', '#8a9ac0'], a: ['#3a5a78', '#4a6a88'], j: ['#1a2a50', '#0a1430', '#2a3a66'], st: ['#2a4a70', '#5a8aa8'], r: '#8ac8e0', kaustik: 1 },
    gras: ['#0c3a50', '#4ac8b8', .10], löv: ['#1f7a6a', '#2fa89a', '#3a5a9a', '#6fd8c8', '#2a7a8a', '#2a8aaa'], vatten: { w: ['#1a4a8a', '#8ad8ff'], d: ['#0a2a5a', '#041030'] },
    partikel: { f: ['#c8e8ff', '#fff2c0', '#8df6ff', '#ffc8e8', '#c8b8ff'], pol: '#e8f8ff' }, studs: ['#5ae8ff', '#0a2a4a'], moln: false },
  // Svamptrippen: färgerna kommer ur tripp.js, här står bara ljuset
  svamptrippen: { fog: '#1e4a58', fogN: 30, fogF: 160, sol: '#c8fff0', solI: 2.2, fyll: '#5ad8ff', fyllI: .9, exp: 1.0, env: .5,
    sky: S('#2ac8c8', '#1a4a9a', '#0a0a3a', '#8affd8', '#ffffff', 1), shaft: '#c8fff0', huvud: [1., 1., 1.], mys: .15, bark: '#2a1a4a',
    mark: { g: ['#0a3f86', '#0fb0b4', '#123a6a'], s: ['#0a3f86', '#0fb0b4', '#123a6a', '#0fb0b4'], a: ['#0a3f86', '#0fb0b4'], j: ['#0a1a4a', '#050a2c', '#123a6a'], st: ['#123a6a', '#0fb0b4'], r: '#5affc8' },
    gras: ['#0a3f86', '#5affc8', .10], löv: ['#0fb0b4', '#5affc8', '#e02a98', '#ff8a5a', '#6c1290', '#f2ffb0'], vatten: { w: ['#0fb0b4', '#5affc8'], d: ['#0a3f86', '#050a2c'] },
    partikel: { f: ['#5affc8', '#ff8ad0', '#f2ffb0', '#b88aff', '#ffc24a'], pol: '#ffffff' }, studs: ['#ff5ab8', '#2a0a4a'], moln: false },
  // Molnriket: stjärnklar natt ovanför molnen
  molnriket: { fog: '#3a5a8a', fogN: 40, fogF: 220, sol: '#ffd88a', solI: 3.1, fyll: '#90b4e8', fyllI: .85, exp: .74, env: .46, ljus: [-.86, .30, .42], /* låg sol från vänster */
    sky: S('#8aa0b8', '#3a5a8a', '#2a4a7a', '#ffc890', '#ffe2b0', .9), shaft: '#ffd88a', huvud: [1., .95, .92], mys: .08, bark: '#c98a5a',
    mark: { g: ['#ffe9f2', '#ffffff', '#e8d0f4'], s: ['#ffffff', '#ffe9f2', '#e8d0f4', '#ffffff'], a: ['#ffffff', '#ffe9f2'], j: ['#e8c8f0', '#c8a8e8', '#ffe0f0'], st: ['#e0d0f0', '#ffffff'], r: '#ffd0e4' },
    gras: ['#ffffff', '#ffe9f2', .10], löv: ['#ffd0e4', '#ffffff', '#d8e8ff', '#ffe8b0', '#ffc8d8', '#e0d0ff'], vatten: { w: ['#8ad0ff', '#ffffff'], d: ['#4a90e0', '#2a60b0'] },
    partikel: { f: ['#ffe0a0', '#b8fff0', '#fff0b0', '#c8e8ff', '#e0d0ff'], pol: '#ffffff' }, studs: ['#ff9ec8', '#e06aa8'], moln: false },
  // Klockgrottan: blåsvart sten med guld och turkos
  klockgrotta: { fog: '#10284e', fogN: 14, fogF: 58, sol: '#cfe4ff', solI: 2.3, fyll: '#ffb070', fyllI: .8, exp: 1.04, env: .5,
    sky: S('#1a3a5a', '#0a1830', '#040a18', '#8fd8ff', '#ffffff', 1, .5), shaft: '#a8d8ff', huvud: [1., .97, .92], mys: .3, bark: '#1a2238',
    mark: { g: ['#16263e', '#2c4660', '#1c3050'], s: ['#2a3c5c', '#48628a', '#1e2e4a', '#5a78a0'], a: ['#34486a', '#4a6288'], j: ['#101c34', '#060c1a', '#1c2c4a'], st: ['#1c2c4a', '#48688f'], r: '#4a7a98' },
    gras: ['#16263e', '#2c4660', .10], löv: ['#1f4a6a', '#2f6a8a', '#24365a', '#4fa8c8', '#3a6ab0', '#2a5a8a'], vatten: { w: ['#5a1a96', '#e07aff'], d: ['#2c0a52', '#0a0218'] },
    partikel: { f: ['#ffe2a0', '#8df6ff', '#ffd27a', '#c8b8ff', '#ffd27a'], pol: '#fff2d0' }, studs: ['#ffc84a', '#3a2a1a'], moln: false },
  lysskog: { fog: '#05263a', fogN: 12, fogF: 40, sol: '#c8f6ff', solI: 2.6, fyll: '#ffb488', fyllI: 1.05, exp: 1.02, env: .55,
    sky: S('#7af0e6', '#1f8fa8', '#062a48', '#c8fff4', '#e8ffff', 1.2, .5), shaft: '#a8fbff', huvud: [.86, 1., 1.], mys: .34, bark: '#16283e',
    mark: { g: ['#062b38', '#12695f', '#07384c'], s: ['#24465f', '#33687c', '#1a3650', '#3d7a88'], a: ['#3a5a78', '#4a6a88'], j: ['#0c2a3e', '#051522', '#143a4e'], st: ['#173a52', '#3f8a98'], r: '#5fd8c8' },
    gras: ['#063038', '#3fd8a8', .12], löv: ['#12806c', '#1fae86', '#0f5f6e', '#4fd89a', '#2a9a7a', '#1a8a9a'], vatten: { w: ['#5a1a96', '#e07aff'], d: ['#2c0a52', '#0a0218'] },
    partikel: { f: ['#7af4ff', '#c8fff0', '#8dffb0', '#aef8ff', '#ffd27a'], pol: '#c8ffff' }, studs: ['#ff7a3c', '#4a1a2a'], moln: false },
  drom: { fog: '#3a3a8a', fogN: 32, fogF: 190, sol: '#ffd0a8', solI: 3.1, fyll: '#6a7cff', fyllI: .5, exp: .97, env: .60,
    sky: S('#ff9ab8', '#5a3ea8', '#0d1040', '#ffb07a', '#ffe6c8', 1, 1, .7), shaft: '#ffd0e0', huvud: [1., .86, .72], mys: .24, bark: '#4a3a6a',
    mark: { g: ['#1a6a5a', '#4fc98a', '#2a9a8a'], s: ['#b89ae0', '#d8c0f4', '#8a6cc8', '#c8b0ea'], a: ['#6a6a9a', '#8a8ab8'], j: ['#7a4a7a', '#3e2248', '#9a5a8a'], st: ['#5a4a8a', '#b8a8e0'], r: '#e0a0d0' },
    gras: ['#0e4e48', '#6fe0b0', .10], löv: ['#2fb88a', '#e06ad0', '#1a7a8a', '#ffd060', '#ff7ab0', '#7a4ad0'], vatten: { w: ['#1a8ad0', '#7af0ff'], d: ['#1250a0', '#0a2a70'] },
    partikel: { f: ['#ffe27a', '#7ad8ff', '#ff9ae0', '#b48cff', '#9fffe0'], pol: '#fff6d8' }, studs: ['#e8457a', '#5a1a4a'], moln: ['#5a4aa0', '#6a58b0', '#3a2e78'],
    fjärran: [[-200, 54, '#2a2a72', '#7a5ab0', 1, 1.2], [-150, 34, '#232266', '#5a4a9a', 4, 1.5], [-110, 18, '#1a1a58', '#3f3a86', 2, 2]] },
};

// Cykelturen: samma vårdag som skateparken, men solen har börjat sjunka och är varmare
TEMAN.cykel = { ...TEMAN.skatepark, fog: '#f2cdb4', fogN: 50, fogF: 250, sol: '#ffcf94', solI: 3.5, fyll: '#a8b8f8', sky: S('#ffcf94', '#ff9c8a', '#5a78d8', '#ffd89a', '#fff0c0', 1.2), shaft: '#fff0c8', gras: ['#3f7e28', '#98c456', .07], mark: { ...TEMAN.skatepark.mark, g: ['#4a8a2e', '#86b44a', '#64a03e'], s: ['#8f9698', '#a9b0b2', '#7d8486', '#9aa2a4'] }, vatten: { w: ['#3f8fb0', '#a4d4dc'], d: ['#2f6a8c', '#1c465e'] } };
// Konserten: mörk arena där scenljuset gör jobbet. Solen är strålkastaren framifrån
TEMAN.konsert = { ...TEMAN.xzone, fog: '#101838', fogN: 60, fogF: 260, sol: '#ffe6da', solI: 2.7, fyll: '#8aa8ff', fyllI: .85, exp: 1.0, env: .55, sky: S('#101838', '#0b152f', '#060a1e', '#1c2548', '#ffd8b0', .3), shaft: '#ffc85a', mys: .05, partikel: { f: ['#ff7ab8', '#7ae0ff', '#ffe27a'], pol: '#ffffff' }, moln: false };
// Staden upp och ner: serietidningens grundfärger, rött, kobolt och gult mot svart
TEMAN.skuggstad = { ...TEMAN.konsert, fog: '#0a0620', sol: '#fff0dc', solI: 1.0, fyll: '#5a7aff', fyllI: 1.0, exp: 1.06, env: 1.0, shaft: '#7affc8', partikel: { f: ['#ff3050', '#2f7aff', '#ffcc1f'], pol: '#fff0c8' } };
// Lösgodisdalen: varm eftermiddag, persika och turkos
TEMAN.godis = { ...TEMAN.konsert, fog: '#a8d8ff', sol: '#fff2dc', solI: 1.0, fyll: '#bfe4ff', fyllI: 1.0, exp: 1.0, env: 1.0, shaft: '#fff0c8', godis: 1, solRikt: [35, 40], sky: S('#8ac8ff', '#2a5ad8', '#2a5ad8', '#8ac8ff', '#fff4e0', .9), partikel: { accent: '#ffd83a' } };
// Chokladfabriken: varm mjölk och choklad
TEMAN.choklad = { ...TEMAN.godis, fog: '#362018', sol: '#ffe7ca', fyll: '#e9c9b0', fyllI: .72, shaft: '#ffe0be', godis: 0, solRikt: [60, 30], sky: S('#936746', '#68432f', '#352119', '#a77b59', '#d2a27a', .72), partikel: { f: ['#c8803a', '#ffb870'], pol: '#ffe0b0', accent: '#ffcf8a' } };
// Glassberget: klar kall himmel och starka glassfärger
TEMAN.glass = { ...TEMAN.godis, fog: '#d0ecff', sol: '#fff6e4', fyll: '#8fc8ff', shaft: '#ffd070', godis: 1, solRikt: [30, 45], sky: S('#bfe4ff', '#1f4ad0', '#1f4ad0', '#bfe4ff', '#fff4e0', .9), partikel: { accent: '#ffd83a' } };
// Sockervaddsmolnen: kvällssol, rosa och lila
TEMAN.sockervadd = { ...TEMAN.godis, fog: '#ffd8ec', sol: '#ffe0b8', fyll: '#b8a0ff', shaft: '#ffd070', godis: 1, solRikt: [-48, 20], sky: S('#ffd0e8', '#3a70e8', '#3a70e8', '#ffd0e8', '#fff4e0', .9), partikel: { accent: '#ffd83a' } };
// Bakverken: mintgrön morgon och gräddvitt
// Godisorkestern: solnedgång i violett och aprikos
TEMAN.orkester = { ...TEMAN.godis, fog: '#d87ab0', sol: '#ffd0a0', fyll: '#a88aff', shaft: '#ffc890', godis: 1, solRikt: [-30, 22], sky: S('#ff9a7a', '#2a1a78', '#2a1a78', '#ff9a7a', '#fff4e0', .9), partikel: { accent: '#ffd83a' } };
TEMAN.bakverk = { ...TEMAN.godis, fog: '#ffe0c0', sol: '#fff0cc', fyll: '#c8e4ff', shaft: '#fff0c8', godis: 1, solRikt: [35, 35], sky: S('#9ad0ff', '#2a5ad8', '#2a5ad8', '#9ad0ff', '#fff4e0', .9), partikel: { accent: '#ffd83a' } };
// Fotbollsplanen ligger bredvid skateparken: samma dag och samma gräs
TEMAN.planen = { ...TEMAN.skatepark };
// Mörkskogen: turkos natt med magenta och glöd
TEMAN.morkskogen = { ...TEMAN.godis, godis: 0, solRikt: null, sky: TEMAN.konsert.sky, fog: '#1a4a5a', sol: '#b8e8ff', fyll: '#8a7aff', shaft: '#7affe0', partikel: { f: ['#3af0d0', '#ffb53a', '#8a6aff'], pol: '#c8fff0' } };
// Dimdjungeln: gryning i grönt, turkost dis och guld
TEMAN.dimdjungel = { ...TEMAN.godis, godis: 0, solRikt: null, sky: TEMAN.konsert.sky, fog: '#a0b8a8', sol: '#ffe0a0', fyll: '#8ad8c4', shaft: '#ffe0a0', partikel: { f: ['#ffe27a', '#4af0d0', '#ff8ab0'], pol: '#fff6d8' } };
// Nöjesfältet: magenta natt med glödlampor
TEMAN.nojesfaltet = { ...TEMAN.godis, godis: 0, solRikt: null, sky: TEMAN.konsert.sky, fog: '#16204a', sol: '#ffd8b0', fyll: '#8aa0ff', shaft: '#ffd88a', partikel: { f: ['#ffc02a', '#ff5a8a', '#5ad0ff'], pol: '#ffe0f0' } };
// Nattemporia: guld och bärnsten i mörkret
TEMAN.nattemporia = { ...TEMAN.godis, godis: 0, solRikt: null, sky: TEMAN.konsert.sky, fog: '#3a2018', sol: '#ffd8a0', fyll: '#ff9a5a', shaft: '#ffc87a', partikel: { f: ['#ffb83a', '#3ae0e0', '#ff5aa0'], pol: '#fff0d0' } };
// Fallet: djupt blått schakt med varma drömbitar, och gryning längst ner
TEMAN.fallet = { ...TEMAN.godis, godis: 0, solRikt: null, sky: TEMAN.konsert.sky, fog: '#0c2036', fogN: 26, fogF: 90, sol: '#ffe2b8', fyll: '#5a8ac0', shaft: '#9ad8ff', partikel: { f: ['#ffc23a', '#7ad8f0', '#fff1d6'], pol: '#e0f4ff', tom: 1 } };
// Skuggslottet: lila kväll, och när Lo är fri blir det morgon
TEMAN.skuggslottet = { ...TEMAN.godis, godis: 0, solRikt: null, sky: TEMAN.konsert.sky, fog: '#1a2030', sol: '#c8d8ff', fyll: '#7a90c8', shaft: '#8ab4ff', partikel: { f: ['#a8c8ff', '#ffd890', '#8ad8ff'], pol: '#e0ecff' } };
// Hemresan: natt som blir morgon
TEMAN.godisbutik = { ...TEMAN.godis, godis: 0, solRikt: null, sky: TEMAN.konsert.sky, fog: '#141226', fogN: 40, fogF: 150, sol: '#8a90d8', fyll: '#5a5ab0', shaft: '#ff9ac0', partikel: { f: ['#ffd0e0', '#ffd0a0'], pol: '#ffe0f0' } };
TEMAN.hemresan = { ...TEMAN.godis, godis: 0, solRikt: null, sky: TEMAN.konsert.sky, fog: '#1c1a34', fogN: 60, fogF: 190, sol: '#8a90ff', fyll: '#5a5ad0', shaft: '#ffc890', partikel: { f: ['#ffe0b0', '#ffc0a0'], pol: '#fff0d8' } };

// ---- filmbildens färger ----
// Varje tema har ett film-block. Det som inte står där tas ur STANDARD. Färgerna är linjära [r, g, b] och får gå över 1.
export const STANDARD = {
  dis: { fjarr: [.42, .60, .78], sol: [1.25, .86, .46], styrka: .72, start: 5, tathet: .0135 }, // diset långt bort, och närmast solen
  foljDimma: 0, // 1 = diset tar banans dimma och solljus i varje bild i stället för färgerna ovan
  ao: { farg: [.16, .17, .30], styrka: 1 },
  lov: { pa: 1, mork: [.58, .62, .82], ljus: [1.17, 1.10, .98] }, // lövskuggor: bara ute under träd
  stral: { pa: 1, farg: [1, .70, .34], styrka: .42 },
  solHimmel: [-.45, .30, -.85], // var solen eller månen syns, sett från kameran. Strålarna kommer därifrån
  grade: { skugga: [.86, .96, 1.20], ljus: [1.05, 1.0, .93], exp: 1.30, kurva: .38, gronTillRod: .20, matning: 0 },
  bloom: { troskel: .75, styrka: .055 },
  vinjett: { styrka: .34, farg: [0, 0, 0] },
  bak: { farg: [.2, .2, .2], styrka: 0 }, // mellantonen bakom flickorna, så att de syns mot bakgrunden. Sätts per bana i BAK
  luft: { farg: [.6, .66, .8], styrka: 0, mark: 0 }, // ljusa banor: blekare fjärran och mättad mark. Sätts per bana i LUFT
  regi: { djup: [.12, .23, .36], skugga: [.70, .83, 1.02], sol: [1.18, 1.05, .86], styrka: 0, svamp: 0 },
  detalj: 0, // finare miljökontrast oberoende av karaktärerna
  natt: 0, // slutbildens djupare skuggor; dagbanorna behåller sin egen ljuskaraktär
  over: {}, // temavärden som läggs in av anpassaTeman i kvalitet.js
};
// morgonljuset på skolan är gjort för filmbilden. Emporiabanan börjar utanför skolan och har samma ljus
const MORGON = { sol: '#ffc27a', solI: 4.3, env: .52, sky: { horisont: '#f6dcc0' }, gras: ['#24500f', '#b4c84a', .08], mark: { g: ['#2f5f1c', '#86a83a', '#58903c'], s: ['#9c7446', '#b9925c', '#84623c', '#c2a070'] } };
// Månsjön när den frusit: samma natt, men isen och norrskenet lyser upp den
TEMAN.mansjois = { ...TEMAN.mansjo, fog: '#16365c', solI: 2.7, fyllI: 1.15, exp: 1.06 };
// Glassberget när det smälter: hög sommarsol och varm dis
TEMAN.glassmalt = { ...TEMAN.glass, fog: '#ffe0b8', sol: '#fff0cc', fyll: '#ffc8b0', shaft: '#ffd070', solRikt: [-20, 52], sky: S('#ffd8a0', '#3a8af0', '#3a8af0', '#ffd8a0', '#fff4e0', .9), partikel: { accent: '#ff7a9a' } };
TEMAN.emporia = { ...TEMAN.skolgard };
// hörnen är nästan inte mörkare på dagen, då blir bilden ren
const DAG = { styrka: .04 };
const DAGVARLD = ['skolgard', 'skatepark', 'planen', 'emporia', 'cykel'], GODISVARLD = ['godis', 'choklad', 'glass', 'glassmalt', 'sockervadd', 'bakverk', 'orkester', 'godisbutik'];
/** Banorna i dagsljus: ren luft och inga mörka hörn */
export const DAGSBANOR = new Set([...DAGVARLD, ...GODISVARLD]);
const FILM = {
  skolgard: { vinjett: DAG, over: MORGON, dis: { fjarr: [.50, .60, .70], sol: [1.20, .88, .54] }, stral: { farg: [1, .87, .63], styrka: .36 } },
  emporia: { vinjett: DAG, over: MORGON, foljDimma: 1, dis: { styrka: .22 } },
  planen: { vinjett: DAG, dis: { fjarr: [.67, .74, .79], sol: [1, .87, .63], styrka: .12 }, lov: { pa: 0 }, grade: { gronTillRod: 0 } },
  skatepark: { vinjett: DAG, dis: { fjarr: [.67, .74, .79], sol: [1, .87, .63], styrka: .12 }, lov: { pa: 0 }, grade: { gronTillRod: 0 } },
  cykel: { vinjett: DAG, dis: { fjarr: [.69, .72, .75], sol: [1, .87, .58], styrka: .12 }, lov: { pa: 0 }, grade: { gronTillRod: 0 } },
  xzone: { dis: { fjarr: [.27, .26, .32], sol: [.27, .26, .32], styrka: .25 }, lov: { pa: 0 }, stral: { pa: 0 }, bloom: { troskel: .9 }, vinjett: { styrka: .2 }, grade: { gronTillRod: 0 } },
  // drömlandet målar det mesta av sitt dis i lagren bakom, så här räcker lite. Månen lyser rakt bakifrån
  lysskog: { foljDimma: 1, dis: { styrka: .08 }, lov: { pa: 0 }, stral: { farg: [.39, .96, 1], styrka: .09 }, solHimmel: [.07, .12, -1], bloom: { troskel: .55, styrka: .09 }, vinjett: { styrka: .50, farg: [.10, .16, .22] }, grade: { gronTillRod: 0 } },
  mansjo: { foljDimma: 1, dis: { styrka: .15 }, lov: { pa: 0 }, stral: { farg: [.58, .81, 1], styrka: .05 }, solHimmel: [.12, .09, -1], bloom: { troskel: .55, styrka: .09 }, vinjett: { styrka: .60, farg: [.08, .14, .28] }, grade: { gronTillRod: 0 } },
  mansjois: { foljDimma: 1, dis: { styrka: .15 }, lov: { pa: 0 }, stral: { farg: [.58, .81, 1], styrka: .05 }, solHimmel: [.12, .09, -1], bloom: { troskel: .55, styrka: .09 }, vinjett: { styrka: .42, farg: [.14, .30, .50] }, grade: { gronTillRod: 0 } },
  klockgrotta: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [.39, .69, 1], styrka: .14 }, bloom: { styrka: .024 }, grade: { gronTillRod: 0 } },
  molnriket: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [1, .62, .22], styrka: .06 }, bloom: { troskel: .8, styrka: .035 }, grade: { gronTillRod: 0 } },
  svamptrippen: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [.58, 1, .87], styrka: .08 }, bloom: { styrka: .024 }, grade: { gronTillRod: 0 } },
  konsert: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { pa: 0 }, bloom: { styrka: .024 }, grade: { gronTillRod: 0 } },
  skuggstad: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { pa: 0 }, bloom: { styrka: .024 }, grade: { gronTillRod: 0 } },
  godis: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [1, .87, .58], styrka: .10 }, vinjett: { styrka: .06, farg: [.10, .14, .30] }, bloom: { styrka: .024 }, grade: { gronTillRod: 0 } },
  choklad: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [1, .86, .72], styrka: .06 }, vinjett: { styrka: .09, farg: [.18, .10, .06] }, bloom: { troskel: .78, styrka: .035 }, grade: { gronTillRod: 0 } }, // inne i fabriken
  glass: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [.74, .90, 1], styrka: .10 }, vinjett: { styrka: .06, farg: [.10, .14, .30] }, bloom: { styrka: .024 }, grade: { gronTillRod: 0 } },
  glassmalt: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [1, .84, .52], styrka: .10 }, vinjett: { styrka: .06, farg: [.30, .14, .10] }, bloom: { styrka: .024 }, grade: { gronTillRod: 0 } },
  orkester: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [1, .74, .52], styrka: .10 }, vinjett: { styrka: .08, farg: [.16, .08, .30] }, bloom: { styrka: .028 }, grade: { gronTillRod: 0 } },
  bakverk: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [1, .88, .66], styrka: .10 }, vinjett: { styrka: .06, farg: [.10, .14, .30] }, bloom: { styrka: .024 }, grade: { gronTillRod: 0 } },
  nojesfaltet: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [1, .78, .5], styrka: .10 }, bloom: { troskel: .6, styrka: .07 }, vinjett: { styrka: .5, farg: [.10, .14, .30] }, grade: { gronTillRod: 0 } },
  nattemporia: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [1, .78, .4], styrka: .10 }, bloom: { troskel: .6, styrka: .07 }, vinjett: { styrka: .55, farg: [.26, .16, .22] }, grade: { gronTillRod: 0 } },
  fallet: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [.55, .82, 1], styrka: .06 }, bloom: { troskel: .65, styrka: .06 }, vinjett: { styrka: .42, farg: [.08, .18, .30] }, grade: { gronTillRod: 0 } },
  skuggslottet: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [.42, .62, 1], styrka: .07 }, bloom: { troskel: .6, styrka: .08 }, vinjett: { styrka: .5, farg: [.10, .12, .22] }, grade: { gronTillRod: 0 } },
  godisbutik: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { pa: 0 }, bloom: { troskel: .72, styrka: .05 }, vinjett: { styrka: .30, farg: [.16, .10, .22] }, grade: { gronTillRod: 0 } },
  hemresan: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [1, .8, .6], styrka: .08 }, bloom: { troskel: .7, styrka: .05 }, vinjett: { styrka: .35, farg: [.26, .2, .3] }, grade: { gronTillRod: 0 } },
  dimdjungel: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [1, .76, .38], styrka: .28 }, bloom: { troskel: .75, styrka: .04 }, grade: { gronTillRod: 0 } },
  morkskogen: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [.35, 1, .85], styrka: .16 }, bloom: { troskel: .6, styrka: .06 }, vinjett: { styrka: .5, farg: [.20, .30, .50] }, grade: { gronTillRod: 0 } },
  sockervadd: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [1, .72, .50], styrka: .10 }, vinjett: { styrka: .06, farg: [.10, .14, .30] }, bloom: { styrka: .026 }, grade: { gronTillRod: 0 } },
  pirat: { dis: { fjarr: [.87, .39, .19], sol: [1.25, .62, .24] }, stral: { farg: [1, .48, .16] }, grade: { gronTillRod: 0 } },
  sno: { dis: { fjarr: [.40, .58, .85], sol: [.70, .90, 1.05] }, lov: { pa: 0 }, stral: { farg: [.58, .84, 1], styrka: .3 }, grade: { gronTillRod: 0 } },
  oken: { dis: { fjarr: [.89, .60, .30], sol: [1.20, .84, .40] }, lov: { pa: 0 }, stral: { farg: [1, .76, .32] }, grade: { gronTillRod: 0 } },
  klock: { dis: { fjarr: [.03, .04, .16], sol: [1, .69, .28], styrka: .4 }, lov: { pa: 0 }, stral: { farg: [1, .69, .28], styrka: .3 }, bloom: { troskel: .55 }, grade: { gronTillRod: 0 } },
  drom: { dis: { fjarr: [.06, .06, .30], sol: [1, .63, .75], styrka: .4 }, lov: { pa: 0 }, stral: { farg: [1, .63, .75], styrka: .3 }, bloom: { troskel: .55 }, grade: { gronTillRod: 0 } },
  ljustrad: { dis: { styrka: 0 }, lov: { pa: 0 }, stral: { farg: [.55, .85, 1], styrka: .10 }, bloom: { troskel: .75, styrka: .05 }, grade: { gronTillRod: 0 } }, djungel: { grade: { gronTillRod: 0 } },
};
// Starkare ljus: djupare och färgstarkare skuggor, varmare högdagrar, tydligare solstrålar och mer glöd, lika mycket på varje bana
const starkare = f => { const G = { ...STANDARD.grade, ...f.grade }, B = { ...STANDARD.bloom, ...f.bloom }, V = { ...STANDARD.stral, ...f.stral }, W = { ...STANDARD.vinjett, ...f.vinjett }; return { ...f, grade: { ...G, skugga: G.skugga.map((v, i) => v * [.84, .86, .93][i]), ljus: G.ljus.map((v, i) => v * [1.10, 1.075, 1.03][i]), kurva: G.kurva + .12 }, bloom: { ...B, styrka: Math.max(.040, B.styrka * 1.45), troskel: B.troskel * .94 }, stral: { ...V, styrka: V.styrka * 1.5 }, vinjett: { ...W, styrka: W.styrka + .05 } }; };
for (const id in FILM) { const t = TEMAN[id], f = TEMAN[id].film = starkare(FILM[id]); t.solI *= 1.16; t.fyllI *= .84; if (f.over?.solI) f.over = { ...f.over, solI: f.over.solI * 1.12 }; }

// Mellantonen bakom flickorna (film.js): [färg], hur mycket, och hur stark ljuskanten på kläderna är. Banor som saknas syns de redan bra på
const BAK = { konsert: [[.08, .12, .26], .46, .5], choklad: [[.23, .13, .09], .30, .4], nattemporia: [[.34, .17, .10], .52, .5], nojesfaltet: [[.05, .16, .27], .42, .45], fallet: [[.10, .26, .40], .50, .6], skuggslottet: [[.08, .11, .19], .40, .5], dimdjungel: [[.10, .30, .24], .26, -.2], morkskogen: [[.06, .25, .25], .38, .35], klockgrotta: [[.05, .14, .36], .20, .4], lysskog: [[.03, .13, .19], .34, .3], mansjois: [[.08, .24, .38], .26, .1], mansjo: [[.08, .20, .36], .30, .3], skuggstad: [[.17, .10, .34], .26, .35],
  bakverk: [[.10, .18, .42], .16, -.6], orkester: [[.20, .10, .40], .22, -.6], sockervadd: [[.12, .20, .52], .16, -.6], svamptrippen: [[.10, .30, .36], .36, -.6], emporia: [[.30, .22, .16], .26, -.6], molnriket: [[.10, .20, .42], .16, -.6], glass: [[.10, .22, .50], .16, -.6], glassmalt: [[.40, .20, .22], .16, -.6] };
for (const id in BAK) { const [farg, styrka, kant] = BAK[id]; TEMAN[id].film = { ...TEMAN[id].film, bak: { farg, styrka } }; TEMAN[id].kant = kant; }
// Skillnad mellan det man springer på och det som är bakom (film.js): [färgen långt bort], hur mycket den tar över, och hur mycket mörkare och mer mättad marken är. Prov: test/kontrast.mjs
const LUFT = { sockervadd: [[.70, .78, 1.04], .46, .95], molnriket: [[.30, .42, .66], .12, .45], drom: [[.46, .44, .86], .35, .6], svamptrippen: [[.26, .62, .66], .14, .6], bakverk: [[.86, .82, .80], .40, .45], godis: [[.62, .80, 1.06], .24, .75] };
for (const id in LUFT) { const [farg, styrka, mark] = LUFT[id]; TEMAN[id].film = { ...TEMAN[id].film, luft: { farg, styrka, mark } }; }

// Banans accentfärg: de få löven och kornen i luften och kantljuset på tjejerna
const ACCENT = { skolgard: '#f2c26a', emporia: '#f2c26a', skatepark: '#f0b45a', planen: '#ffd23a', cykel: '#ffb870', xzone: '#ff7a5a', godis: '#ffb04a', choklad: '#ffc880', glass: '#ff9a6a', glassmalt: '#ff7a9a', sockervadd: '#ffd27a', bakverk: '#ff9a7a', orkester: '#ffc23a', lysskog: '#ffd27a', mansjo: '#ffd8a0', mansjois: '#fff0c0', klockgrotta: '#ffd27a', ljustrad: '#ffd27a', molnriket: '#ffe0a0', svamptrippen: '#ffbe82', dimdjungel: '#ffe27a', konsert: '#ffb04a', skuggstad: '#ffcc1f', morkskogen: '#ffb53a', nojesfaltet: '#ffc02a', nattemporia: '#ffb83a', fallet: '#ffc23a', skuggslottet: '#ffc02a', godisbutik: '#ffd0a0', hemresan: '#ffd8a8' };
for (const id in ACCENT) if (TEMAN[id]) TEMAN[id].partikel = { ...TEMAN[id].partikel, accent: ACCENT[id] };
// Drömlandet: luften är tom, och tjejerna har en guldkant mot det blå. I Månsjön är kanten månvit
for (const id of DAGVARLD) TEMAN[id].partikel = { ...TEMAN[id].partikel, ren: 1 }; // inget damm i dagsljuset
for (const id of GODISVARLD) if (TEMAN[id]) TEMAN[id].partikel = { ...TEMAN[id].partikel, tom: 1 };
for (const id of ['lysskog', 'mansjo', 'mansjois', 'klockgrotta', 'molnriket', 'svamptrippen', 'dimdjungel', 'ljustrad']) { TEMAN[id].partikel = { ...TEMAN[id].partikel, tom: 1 }; TEMAN[id].rim = id === 'mansjo' || id === 'mansjois' ? '#fff0d0' : '#ffd890'; TEMAN[id].kant = .45; if (TEMAN[id].gras) TEMAN[id].gras = [...TEMAN[id].gras.slice(0, 2), 1e-9]; /* inga småblommor i gräset */ }
// Malmö: varm sol från sidan, långa skuggor och svala skuggsidor
for (const id of ['skatepark', 'planen', 'cykel']) Object.assign(TEMAN[id], { sol: '#ffd9a8', fyll: '#9ab8d8' }); for (const id of ['skolgard', 'emporia', 'xzone']) TEMAN[id].fyll = '#9ab8d8';
// Färgregi: vardagen är varm och naturlig, godisvärlden lekfull och drömmen djupare.
const MAGISKA = new Set(['lysskog', 'mansjo', 'mansjois', 'klockgrotta', 'molnriket', 'svamptrippen', 'dimdjungel', 'ljustrad', 'drom', 'morkskogen']);
const MARD = new Set(['skuggstad', 'nojesfaltet', 'nattemporia', 'fallet', 'skuggslottet']);
for (const [id, t] of Object.entries(TEMAN)) {
  const drom = MAGISKA.has(id), mard = MARD.has(id), godis = GODISVARLD.includes(id), dag = DAGVARLD.includes(id);
  const f = t.film;
  if (!f) continue;
  f.grade.matning = drom ? .38 : mard ? .25 : godis ? .23 : dag ? .10 : .15;
  f.grade.kurva += drom ? .065 : mard ? .045 : .025;
  f.bloom.styrka = Math.min(.13, f.bloom.styrka * (drom ? 1.28 : godis || mard ? 1.14 : 1));
  t.dromFarg = drom ? 1 : mard ? .65 : godis ? .35 : 0;
}
// Svamptrippen: behåll turkos/rosa kontrast även i fjärran i stället för att allt blir pastell.
TEMAN.svamptrippen.film.luft.styrka = .08;
TEMAN.svamptrippen.film.bak.farg = [.075, .19, .29];

// V3: färgsätt tre bildplan, inte bara varje enskilt objekt. Värdena är linjära.
// Fjärran har en egen luftfärg; förgrunden är kallare och spelplanet fångar den varma/kalla nyckeln.
const REGI = {
  vardag: [[.22, .39, .58], [.63, .80, 1.01], [1.35, 1.16, .86], .72],
  skog: [[.025, .24, .30], [.36, .69, .89], [1.21, 1.30, .95], .94],
  man: [[.065, .13, .39], [.34, .54, .96], [1.18, 1.21, 1.42], .96],
  guld: [[.12, .17, .39], [.58, .54, .92], [1.48, 1.22, .74], .90],
  svamp: [[.065, .16, .34], [.43, .58, .94], [1.39, 1.13, 1.24], .82],
  moln: [[.31, .19, .45], [.65, .67, 1.03], [1.42, 1.17, .87], .94],
  godis: [[.25, .31, .62], [.68, .69, 1.03], [1.36, 1.13, .91], .72],
  koppar: [[.30, .095, .04], [.83, .51, .38], [1.44, 1.12, .72], .79],
  mard: [[.12, .045, .28], [.48, .43, .91], [1.36, .98, 1.28], .89],
  rum: [[.17, .22, .34], [.69, .75, .91], [1.22, 1.10, .94], .46]
};
const REGI_ID = {
  skolgard: 'vardag', skatepark: 'vardag', planen: 'vardag', cykel: 'guld', emporia: 'vardag', xzone: 'rum',
  lysskog: 'skog', mansjo: 'man', mansjois: 'man', klockgrotta: 'guld', molnriket: 'moln', svamptrippen: 'svamp', dimdjungel: 'skog', ljustrad: 'skog', drom: 'moln',
  godis: 'godis', glass: 'godis', glassmalt: 'guld', sockervadd: 'moln', bakverk: 'godis', orkester: 'moln', godisbutik: 'mard', choklad: 'koppar',
  skuggstad: 'mard', nojesfaltet: 'mard', nattemporia: 'koppar', fallet: 'man', skuggslottet: 'mard', morkskogen: 'skog', hemresan: 'guld',
  djungel: 'skog', pirat: 'guld', sno: 'man', oken: 'koppar', klock: 'guld', konsert: 'mard'
};
// Nattregi i slutbilden, utan att färga om faror, kläder eller hela banans ljus.
const NATT = { lysskog: 1, mansjo: .85, mansjois: .55, klockgrotta: .90, morkskogen: 1, ljustrad: .80, svamptrippen: .72, dimdjungel: .38, molnriket: .30, drom: .75, skuggstad: .65, nojesfaltet: .55, nattemporia: .45, fallet: .90, skuggslottet: .80, klock: .65, konsert: .40 };
for (const [id, t] of Object.entries(TEMAN)) {
  const f = t.film;
  f.natt = NATT[id] ?? 0;
  const [djup, skugga, sol, styrka] = REGI[REGI_ID[id] || 'rum'];
  // Låt skogens blå fjärran vara mörkare än de närbelägna turkosa ljuskällorna.
  f.regi = { djup: id === 'lysskog' ? [.012, .075, .19] : djup, skugga, sol, styrka, svamp: id === 'svamptrippen' ? 1 : 0 };
  // Även utan filmbilden: mindre platt omgivningsljus och en tydligare huvudljuskälla.
  const key = .99 + .24 * styrka, fill = 1 - .25 * styrka, env = 1 - .20 * styrka;
  t.solI *= key; t.fyllI *= fill; t.env *= env;
  if (f.over) {
    if (f.over.solI !== undefined) f.over.solI *= key;
    if (f.over.fyllI !== undefined) f.over.fyllI *= fill;
    if (f.over.env !== undefined) f.over.env *= env;
  }
  // ACES ger redan en kontrastkurva. Bevara ljusa dräkter och undvik att svart hår blir kolsvart.
  f.grade.kurva = DAGVARLD.includes(id) ? .20 : .31;
  f.grade.exp *= DAGVARLD.includes(id) ? .99 : 1.06;
  f.grade.skugga = f.grade.skugga.map(v => .38 + .62 * v);
  f.grade.ljus = f.grade.ljus.map(v => .50 + .50 * v);
  f.grade.matning = Math.max(f.grade.matning, .20 + .25 * styrka);
  f.bloom.troskel = Math.max(.72, f.bloom.troskel);
  f.bloom.styrka = Math.min(.17, f.bloom.styrka * (MAGISKA.has(id) ? 1.45 : 1.15));
  f.stral.styrka *= MAGISKA.has(id) ? 1.45 : 1.10;
  // Behåll mån-/solstrålarna i filmen, men hälften så starka i drömmen.
  if (MAGISKA.has(id)) f.stral.styrka *= .5;
  if (f.luft) f.luft = { ...f.luft, styrka: f.luft.styrka * .55, mark: f.luft.mark * .65 };
  if (DAGVARLD.includes(id)) f.vinjett = { ...f.vinjett, styrka: .13 };
  else f.vinjett = { ...f.vinjett, styrka: Math.min(.48, f.vinjett.styrka + .04) };
  // En större, varm färgyta på den riktiga himlen: fungerar även utan film.
  t.sky = { ...t.sky, solstyrka: t.sky.solstyrka * (1 + .13 * styrka) };
}
// Chokladtest: 100 mättnad, 49 bakgrund, 0 ljushet/dimma/bloom, 30 glans.
Object.assign(TEMAN.choklad, { fogN: 1000, fogF: 2000, bildskala: 1.10 });
Object.assign(TEMAN.choklad.film, { foljDimma: 0, grade: { ...TEMAN.choklad.film.grade, matning: 1 }, bloom: { ...TEMAN.choklad.film.bloom, styrka: 0 }, dis: { ...TEMAN.choklad.film.dis, styrka: 0 }, luft: { ...TEMAN.choklad.film.luft, styrka: 0, mark: 0 } });
// Hela omgivningen får nya horisonter, men banornas egna målade bakgrunder ersätts inte.
Object.assign(TEMAN.skolgard.film.over, { sol: '#ffd0a0', sky: S('#ffdbb0', '#75a9d8', '#385e9a', '#ffe2b8', '#fff1c8', .75) });
Object.assign(TEMAN.emporia.film.over, { sol: '#ffd0a0', sky: S('#ffdbb0', '#75a9d8', '#385e9a', '#ffe2b8', '#fff1c8', .75) });
for (const id of ['skatepark', 'planen']) TEMAN[id].sky = S('#d6effb', '#4b98e2', '#1d508e', '#ffedca', '#fff2d6', .92);
// Den lysande skogen: inga synliga solar, månar eller strålar. Bara lokalt ljus.
const mystisk = TEMAN.lysskog;
Object.assign(mystisk, { fog: '#06142a', fogN: 10, fogF: 34, sol: '#b5d8ff', solI: mystisk.solI * .35, fyll: '#9ccfff', fyllI: mystisk.fyllI * .5, env: mystisk.env * .55, solRikt: [25, 72], sky: S('#06142a', '#081632', '#0a1a3a', '#06142a', '#a7caff', 0, 0, 0) });
Object.assign(mystisk.film, { foljDimma: 0, stral: { ...mystisk.film.stral, pa: 0, styrka: 0 }, vinjett: { styrka: .55, farg: [.02, .04, .10] }, bloom: { troskel: .50, styrka: .10 }, dis: { ...mystisk.film.dis, fjarr: [.004, .023, .068], sol: [.004, .023, .068], styrka: .25, start: 30, tathet: .02 }, regi: { ...mystisk.film.regi, djup: [.006, .024, .065], skugga: [.42, .57, .83], sol: [1., 1., 1.], styrka: .40 }, bak: { ...mystisk.film.bak, styrka: 0 }, luft: { ...mystisk.film.luft, styrka: 0, mark: 0 } });
TEMAN.mansjo.sky = S('#6cb8d8', '#304a9c', '#0a1039', '#ffd6aa', '#d2f3ff', 1.21, .85);
TEMAN.mansjois.sky = S('#79d8f6', '#3c509c', '#111843', '#a5faff', '#e7ffff', 1.2, .85, .55);
TEMAN.molnriket.sky = S('#fbb0a4', '#95649e', '#293673', '#ffd68a', '#fff1bb', 1.15, .16);
TEMAN.ljustrad.sky = S('#1a9d8b', '#154470', '#080f38', '#8affcb', '#fff5c8', 1.25, .9, .8);
TEMAN.dimdjungel.sky = S('#8cf5b4', '#278da0', '#153b67', '#fff0b0', '#fff5d0', 1.1);
TEMAN.godis.sky = S(godisPastell('#ffccb2','#ffe1bc'), godisPastell('#73bde8','#f2b9de'), godisPastell('#3962bf','#b3a5e2'), godisPastell('#ffe6ad','#ffd9c5'), '#fff4d9', 1.07);
TEMAN.sockervadd.sky = S('#ffc6d9', '#b08bdc', '#6253bf', '#ffd29e', '#fff4d2', 1.05);

// New color direction: locally illuminated, highly chromatic dream worlds.
if (NY_MILJO) for (const [id, t] of Object.entries(TEMAN)) {
  const f=t.film, m=miljoProfil(id), d=detaljProfil(id);
  t.detalj=f.detalj=d; t.yta=ytaProfil(id);
  f.natt=m.natt; f.grade.matning=Math.max(f.grade.matning,m.matning);
  f.stral={...f.stral,pa:0,styrka:0}; // no straight screen-space ray fans
  f.dis={...STANDARD.dis,...f.dis,styrka:(f.dis?.styrka ?? STANDARD.dis.styrka)*m.dis*(1-.12*d)};
  f.bak={...f.bak,styrka:(f.bak?.styrka||0)*.62};
  if(f.luft) f.luft={...f.luft,styrka:f.luft.styrka*.60};
  // Keep the glare around small sources instead of spreading it into every color.
  f.bloom={...STANDARD.bloom,...f.bloom,styrka:(f.bloom?.styrka ?? STANDARD.bloom.styrka)*.80*(1-.10*d),troskel:Math.max(.66,f.bloom?.troskel ?? STANDARD.bloom.troskel)};
}

// Månsjön: the frozen lake above water; its original underwater world with 80% ice palette.
if(MANATT){
  const t=TEMAN.mansjo, ice=TEMAN.mansjois, old=t.film, f=ice.film;
  const blend=(a,b)=>a.map((v,i)=>v+(b[i]-v)*.8);
  t.filmUnder={
    dis:{...old.dis,fjarr:blend([.012,.039,.084],f.dis.fjarr),sol:blend([.025,.070,.135],f.dis.sol),styrka:.075},
    regi:{...old.regi,djup:blend([.026,.080,.18],f.regi.djup),skugga:blend([.52,.72,1.04],f.regi.skugga),sol:blend([1.10,1.25,1.38],f.regi.sol),styrka:.68},
    grade:{...f.grade,matning:1.28},bloom:{troskel:.63,styrka:.115},foljDimma:0,natt:1
  };
  Object.assign(t,{fog:ice.fog,fogN:ice.fogN,fogF:ice.fogF,sky:ice.sky,solI:ice.solI,fyllI:ice.fyllI,exp:ice.exp,env:ice.env,film:{...f}});
}

// A little deeper in the candy valley, protecting the masked sisters and highlights.
if (GODIS_STRAND) {
  const f=TEMAN.godis.film;
  f.natt=GODIS_LJUS?.17:.39;
  f.grade={...f.grade, exp:(f.grade.exp ?? 1)*.96, matning:Math.max(f.grade.matning,GODIS_KULOR?1.00:.67), kurva:Math.max(f.grade.kurva,.42)};
  f.regi={...f.regi, djup:GODIS_LJUS?[.21,.26,.49]:[.09,.15,.34], skugga:GODIS_LJUS?[.90,.90,1.02]:[.76,.78,.99], sol:[1.19,1.10,.97], styrka:GODIS_LJUS?.43:.66};
  f.vinjett={...f.vinjett,styrka:GODIS_LJUS?.12:.20};
  if(GODIS_LJUS){ f.luft={...f.luft,styrka:f.luft.styrka*.68,mark:f.luft.mark*.76}; f.bak={...f.bak,styrka:f.bak.styrka*.8}; }
}
// Mer färg i miljön, utan att ändra figurmaterial eller global exponering.
if (GODIS_TROLL) {
  const f=TEMAN.godis.film;
  f.natt=.045;
  // A/B mot den godkända provpaletten; endast denna bana får mer exponering och kurva.
  const ljusare=typeof location === 'undefined' || new URLSearchParams(location.search).get('dalljus') !== 'previous';
  f.grade={...f.grade,matning:1.10,exp:f.grade.exp*(ljusare?1.20:1),kurva:.34*(ljusare?1.10:1)};
  f.regi={...f.regi,djup:[.13,.22,.49],skugga:[.94,.97,1.05],sol:[1.14,1.09,1.02],styrka:.23};
  f.luft={...f.luft,styrka:f.luft.styrka*.48,mark:f.luft.mark*.55};
  f.vinjett={...f.vinjett,styrka:.075};
}
// Pastelltryck i hela dalen: lokalt, utan den tidigare blå filmtonen.
if (GODIS_POP) {
  const t=TEMAN.godis, f=t.film;
  t.fog='#f396e1'; t.fyll='#ffe2ef';
  f.natt=0;
  f.grade={...f.grade,matning:1.16,skugga:[1.02,.99,1.0],ljus:[1.04,1.01,.98]};
  f.regi={...f.regi,djup:[.45,.17,.39],skugga:[1.02,.97,1.0],sol:[1.13,1.08,1.03],styrka:.10};
  f.luft={...f.luft,styrka:0,mark:0};
  f.bak={...f.bak,styrka:0};
  f.vinjett={...f.vinjett,styrka:.045};
  f.bloom={...f.bloom,styrka:.018};
}
// Richer local contrast, keeping the light pastel highlights and no blue night tint.
if (GODIS_POP_DJUP) {
  const f=TEMAN.godis.film;
  f.grade={...f.grade,kurva:.54,skugga:[.92,.84,.91],ljus:[1.045,1.015,.98]};
  f.regi={...f.regi,djup:[.38,.13,.35],skugga:[.78,.59,.78],sol:[1.15,1.08,1.02],styrka:.32};
  f.vinjett={...f.vinjett,styrka:.065,farg:[.35,.13,.30]};
}
if (GODIS_MAX) {
  const t=TEMAN.godis, f=t.film;
  t.fog='#ffdbea';
  f.grade={...f.grade,matning:1.50,kurva:.58,exp:f.grade.exp*1.04};
  f.regi={...f.regi,djup:[.40,.23,.33],skugga:[.90,.79,.87],styrka:.30};
}
if (DAL_LEK) {
  const t=TEMAN.godis, f=t.film;
  // Daylight and object pigments do the work, not a magenta or night grade.
  f.natt=0;
  f.grade={...f.grade,matning:1.26,kurva:.53,skugga:[.94,.93,.91],ljus:[1.04,1.02,1.0]};
  f.regi={...f.regi,djup:[.38,.33,.28],skugga:[.91,.92,.95],sol:[1.13,1.07,1.0],styrka:.18};
  f.vinjett={...f.vinjett,styrka:.035,farg:[.30,.24,.18]};
  f.bloom={...f.bloom,styrka:.012};
}
// Sockervadd: mörkare färgdjup i rummet, inte en ökad glöd på figurerna.
if (VADDKV) {
  const t=TEMAN.sockervadd, f=t.film;
  t.sky=S('#cc789e','#76518c','#29265d','#f7a58d','#ffe5be',.90);
  f.natt=.42;
  f.grade={...f.grade,matning:Math.max(f.grade.matning,.64),kurva:Math.max(f.grade.kurva,.38)};
  f.regi={...f.regi,djup:[.105,.075,.29],skugga:[.73,.69,.97],sol:[1.18,1.08,.93],styrka:.57};
  f.vinjett={...f.vinjett,styrka:.17};
}
const MALMO = ['skolgard', 'emporia', 'skatepark', 'planen', 'cykel', 'xzone'];

// Varifrån solen lyser, och var den syns på himlen.
const rikt = ([az, el]) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return [-Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; };
export const solen = tema => ({ ljus: tema.solRikt ? rikt(tema.solRikt) : MALMO.some(id => TEMAN[id] === tema) ? [-.60, .50, .70] : tema.ljus || [-.62, .60, .50], himmel: tema.film?.solHimmel || STANDARD.solHimmel });
