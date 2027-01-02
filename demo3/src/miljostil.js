// Independent atmosphere pass. Compare the approved natural character look with
// ?env=original; no changes to movement, level geometry or the girls' materials.
export const NY_MILJO = typeof location === 'undefined' || new URLSearchParams(location.search).get('env') !== 'original';
export const MANATT = NY_MILJO && (typeof location === 'undefined' || new URLSearchParams(location.search).get('mansjo') !== 'previous');
// A/B comparison preserves the approved palette and the older Månsjön look.
export const NY_DETALJ = NY_MILJO && (typeof location === 'undefined' || new URLSearchParams(location.search).get('detail') !== 'previous');
// Separate comparison with the previous detail pass.
export const NY_RELIEF = NY_DETALJ && (typeof location === 'undefined' || new URLSearchParams(location.search).get('relief') !== 'previous');
// The new painted-depth pass can be compared without losing the earlier lighting.
export const NY_DJUP = NY_RELIEF && (typeof location === 'undefined' || new URLSearchParams(location.search).get('depth') !== 'previous');
// Separate material pass; keep the approved hue and water.
export const NY_YTA = NY_DJUP && (typeof location === 'undefined' || new URLSearchParams(location.search).get('surface') !== 'previous');
// Godisdalens kust är en separat visuell variant; spelplanens kollisioner är samma.
export const GODIS_STRAND = typeof location === 'undefined' || new URLSearchParams(location.search).get('shore') !== 'previous';
// Varmare, färgstarkare dal; samma kustgeometri, fysik och karaktärsmaterial.
export const GODIS_LJUS = GODIS_STRAND && (typeof location === 'undefined' || new URLSearchParams(location.search).get('candy') !== 'previous');
// 70/30 mix of the approved valley colors and the pastel reference.
export const GODIS_PASTELL = GODIS_LJUS && (typeof location === 'undefined' || new URLSearchParams(location.search).get('pastel') !== 'previous');
export const GODIS_PASTELL_ANDEL = GODIS_PASTELL ? .30 : 0;
// Richer chroma on the 70/30 palette, independently switchable.
export const GODIS_KULOR = GODIS_PASTELL && (typeof location === 'undefined' || new URLSearchParams(location.search).get('color') !== 'previous');
// Lösgodisdalens egna färgpalett: klara juveltoner och varma sockerytor.
export const GODIS_TROLL = GODIS_KULOR && (typeof location === 'undefined' || new URLSearchParams(location.search).get('troll') !== 'previous');
// Varm, intensiv pastellpalett för just Lösgodisdalen. A/B: ?dalpop=previous.
export const GODIS_POP = GODIS_TROLL && (typeof location === 'undefined' || new URLSearchParams(location.search).get('dalpop') !== 'previous');
// More tonal separation, independent from the approved pop palette.
export const GODIS_POP_DJUP = GODIS_POP && (typeof location === 'undefined' || new URLSearchParams(location.search).get('daldjup') !== 'previous');
// Stronger candy candy colors; preserve the previous palette with ?dalstyrka=previous.
export const GODIS_MAX = GODIS_POP_DJUP && (typeof location === 'undefined' || new URLSearchParams(location.search).get('dalstyrka') !== 'previous');
// A distinct, sunlit candy landscape: varied materials and real midground relief.
export const DAL_LEK = GODIS_MAX && (typeof location === 'undefined' || new URLSearchParams(location.search).get('dalmaterial') !== 'previous');
// Object-specific pigment, distinct from the soft atmosphere and the bright pink sweets.
const DAL_GODIS_FARG=Object.freeze({
  '#f5486e':'#b81938','#a9d640':'#398e2b','#ff5a96':'#bd172d',
  '#e8203a':'#b7132b','#ff4a4a':'#c11930','#ff8aa8':'#d42142','#ff4a72':'#c21d35',
  '#ffd0dc':'#e45b6b','#f02850':'#a91136','#ff3a5a':'#ce1633','#ff5a86':'#c71d45',
  '#e02058':'#b9133b','#8ac81f':'#349b32','#8fd01f':'#42ad27','#8ae83a':'#35b738',
  '#7ac81f':'#258835','#8ad82a':'#39a52b','#6ab01a':'#1c792d','#3fce6a':'#139e4c',
  '#3ac87a':'#148f4d','#ffc21a':'#e3a500','#ffb01f':'#df9600','#ffd83a':'#eeb800',
  '#ffd23a':'#e3a500','#ffd81f':'#eeb600','#ffd22a':'#e3a000','#ffe14a':'#f3c21b',
  '#ffe04a':'#efb700','#ffc83a':'#e4a300','#ffb80f':'#eaa000','#ff9a2a':'#e66c12',
  '#ff8a1a':'#e8750f','#ff6a1f':'#e85b13','#ff8420':'#e47610','#ff8a2a':'#dc6815',
  '#2ad0c8':'#009d9b','#4ad8ff':'#168bd0','#d8ff4a':'#76b921'
});
export const dalGodisFarg=f=>GODIS_MAX?(DAL_GODIS_FARG[f]||f):f;
const DAL_MAX_KULOR=Object.freeze({
  '#567bc2':'#cf43f3','#9772cf':'#f650cf','#a070ca':'#8c32df','#65ba78':'#95ed24',
  '#da6ca3':'#f51a9b','#c77bd9':'#ab36e9','#f77fa9':'#ff439f','#ffb762':'#ffbc36',
  '#ffd6b9':'#ff739e','#205b97':'#067c9a','#1999bd':'#00d6ca','#528cc4':'#2ecae8',
  '#648ecb':'#f472d9','#ff6aa8':'#ff43c3','#ffd83a':'#ffe02c','#8ae83a':'#a3f51d',
  '#2ad0c8':'#00ead3','#f7b386':'#ffad6e','#fa4393':'#ff259b','#ffd13e':'#ffea28',
  '#29d3bb':'#00e4bd','#c4d6ff':'#d791ff','#f4bade':'#ff78da','#a17ce1':'#b953ff',
  '#47c6d9':'#00e1d6','#65ce86':'#5bed55','#ff4a7e':'#ff35ac','#3962bf':'#ab49f4'
});
const DAL_DJUP_KULOR=Object.freeze({
  '#567bc2':'#c27aee', '#9772cf':'#e47bd4', '#a070ca':'#9e42e2',
  '#65ba78':'#95e845', '#da6ca3':'#ec32a3', '#c77bd9':'#b953ea',
  '#f77fa9':'#f655ae', '#ffb762':'#ffc35b', '#ffd6b9':'#f57eac',
  '#205b97':'#087b9f', '#1999bd':'#10c4cc', '#528cc4':'#48badf'
});
const DAL_POP_KULOR = Object.freeze({
  '#567bc2':'#cf86f5', '#9772cf':'#f08bdc', '#a070ca':'#b96af3',
  '#65ba78':'#a9ee62', '#da6ca3':'#ff69be', '#648ecb':'#f49cde',
  '#e8203a':'#ff527f', '#ff6aa8':'#ff65c5', '#ff8a1a':'#ffad61',
  '#ffd83a':'#ffe755', '#8ae83a':'#adf35b', '#2ad0c8':'#42f2d5',
  '#f77fa9':'#ff79c6', '#ffb762':'#ffcf6d', '#c77bd9':'#cf83ff',
  '#f7b386':'#ffb999', '#ffddb0':'#ffe3bd', '#fa4393':'#ff42ab',
  '#ffd13e':'#fff056', '#29d3bb':'#34ebd4', '#ffd6b9':'#ffa9b7',
  '#205b97':'#179ece', '#1999bd':'#35d9df', '#30d8d0':'#67f5d6',
  '#70c7f5':'#79e6ff', '#c4d6ff':'#dca7ff', '#f4bade':'#ff9bdf', '#528cc4':'#58c7e9',
  '#fa578f':'#ff59b3', '#ffb43a':'#ffd05c', '#65ce86':'#72f3aa',
  '#a17ce1':'#c180ff', '#47c6d9':'#37e9e2', '#f38b59':'#ff9f70',
  '#f59dc7':'#ff9bdc', '#edda50':'#fff066',
  '#ffccb2':'#ffc0bb', '#73bde8':'#f180d9', '#3962bf':'#af73f2', '#ffe6ad':'#ffe1a0',
  '#ff4a7e':'#ff58b5', '#ffc21a':'#ffe34d', '#8ac81f':'#a9f24e',
  '#ff8420':'#ffad63', '#ff9ab8':'#ff92d9', '#ff4a7a':'#ff5db9',
  '#ff9a2a':'#ffb759', '#ff5a9a':'#ff62ca', '#ffb01f':'#ffe357',
  '#ff4a4a':'#ff648b', '#ff8a2a':'#ffba70', '#e8283c':'#bd82ff',
  '#ffb80f':'#fff064', '#ff5a30':'#ff906e'
});
const DAL_KULOR = Object.freeze({
  // Himmel och parallax: blå/turkos längst bak, lila/rosa i mellandistans, lime som kontrast.
  '#648ecb':'#478cc9', '#567bc2':'#365dc8', '#9772cf':'#985de5',
  '#a070ca':'#af50dc', '#65ba78':'#61d54b', '#da6ca3':'#ec489d',
  '#e8203a':'#fa385b', '#ff6aa8':'#ff55b5', '#ff8a1a':'#ff8b29',
  '#ffd83a':'#ffdc35', '#8ae83a':'#89e738', '#2ad0c8':'#16dacc',
  // Spelplan: tydlig varm matt gångbana, färg åt sidorna, blått vatten.
  '#f77fa9':'#f25fa8', '#ffb762':'#ffae46', '#c77bd9':'#c35ce7',
  '#f7b386':'#ffc17b', '#ffddb0':'#ffe6b7', '#fa4393':'#ff329b',
  '#ffd13e':'#ffdb25', '#29d3bb':'#15e1c4', '#ffd6b9':'#ffbd91',
  '#205b97':'#155cae', '#1999bd':'#0ba9cf', '#30d8d0':'#19e5d7',
  '#70c7f5':'#58caff', '#c4d6ff':'#a2bfff', '#f4bade':'#ff95d8', '#528cc4':'#3b8ad7',
  '#fa578f':'#fc3c96', '#ffb43a':'#ffb329', '#65ce86':'#69df54',
  '#a17ce1':'#b462f0', '#47c6d9':'#1eddea', '#f38b59':'#ff8443',
  '#f59dc7':'#ff7acb', '#edda50':'#f8e942',
  '#ffccb2':'#ffc28f', '#73bde8':'#47c7ee', '#3962bf':'#2547d4', '#ffe6ad':'#ffdf89',
  // Befintliga godisobjekt. Mörklila/röda faror och neutrala detaljer ändras inte.
  '#ff4a7e':'#ff3199', '#ffc21a':'#ffd51c', '#8ac81f':'#81da27',
  '#ff8420':'#ff8521', '#ff9ab8':'#ff65b6', '#ff4a7a':'#ff3e9f',
  '#ff9a2a':'#ffa220', '#ff5a9a':'#ff45b1', '#ffb01f':'#ffc328'
});
export const dalKulor = f => GODIS_TROLL ? (GODIS_MAX && DAL_MAX_KULOR[f]) || (GODIS_POP_DJUP && DAL_DJUP_KULOR[f]) || (GODIS_POP && DAL_POP_KULOR[f]) || DAL_KULOR[f] || f : f;
export const godisPastell = (bas, ref) => {
  if (GODIS_MAX && DAL_MAX_KULOR[bas]) return DAL_MAX_KULOR[bas];
  if (GODIS_POP_DJUP && DAL_DJUP_KULOR[bas]) return DAL_DJUP_KULOR[bas];
  if (GODIS_POP && DAL_POP_KULOR[bas]) return DAL_POP_KULOR[bas];
  if (GODIS_TROLL && DAL_KULOR[bas]) return DAL_KULOR[bas];
  const a=GODIS_PASTELL_ANDEL;
  if (!a) return bas;
  const n=(f,i)=>parseInt(f.slice(i,i+2),16);
  const c=[1,3,5].map(i=>n(bas,i)*(1-a)+n(ref,i)*a);
  const l=.2126*c[0]+.7152*c[1]+.0722*c[2];
  return '#'+c.map(v=>Math.max(0,Math.min(255,Math.round(GODIS_KULOR?l+(v-l)*1.17:v))).toString(16).padStart(2,'0')).join('');
};
// Sockervaddsmolnens visuella skymning, separat från spelreglerna.
export const VADDKV = NY_MILJO && (typeof location === "undefined" || new URLSearchParams(location.search).get("vadd") !== "previous");
const YTA = { skolgard:.46, skatepark:.38, planen:.38, emporia:.32, cykel:.46,
  djungel:.66, pirat:.52, sno:.35, oken:.42, klock:.36, xzone:.38,
  lysskog:.84, svamptrippen:.90, klockgrotta:.85, dimdjungel:.72, ljustrad:.65, molnriket:.38, morkskogen:.60,
  godis:.44, glass:.38, glassmalt:.34, sockervadd:.38, bakverk:.42, orkester:.36,
  skuggstad:.38, skuggstaden:.38, nojesfaltet:.40, nattemporia:.38, fallet:.35, skuggslottet:.38 };
export const ytaProfil = id => NY_YTA ? YTA[id] || 0 : 0;
const DETALJ = { lysskog:.84, svamptrippen:.90, klockgrotta:.85, dimdjungel:.72, ljustrad:.65, molnriket:.38, morkskogen:.60 };
export const detaljProfil = id => NY_DETALJ ? DETALJ[id] || 0 : 0;
const DROM = new Set(['lysskog','mansjo','mansjois','klockgrotta','molnriket','svamptrippen','dimdjungel','ljustrad','drom','morkskogen']);
const NATT = new Set(['skuggstad','skuggstaden','nojesfaltet','nattemporia','fallet','skuggslottet','konsert','klock','hemresan']);
const LJUSA = new Set(['skolgard','emporia','skatepark','planen','cykel','godis','choklad','glass','glassmalt','sockervadd','bakverk','orkester','godisbutik']);
export function miljoProfil(id) {
  if (MANATT && id === 'mansjo') return { natt: 1, matning: 1.28, dis: .36, markLjus: .43, sma: 1.10 };
  // Bright worlds remain recognizable; the dream worlds are the strongest.
  if (DROM.has(id)) return { natt: id === 'molnriket' ? .72 : .96, matning: .90, dis: .60, markLjus: .36, sma: .90 };
  if (NATT.has(id)) return { natt: .82, matning: .72, dis: .72, markLjus: .34, sma: .65 };
  if (LJUSA.has(id)) return { natt: .25, matning: .50, dis: .80, markLjus: .17, sma: .34 };
  return { natt: .45, matning: .62, dis: .72, markLjus: .25, sma: .55 };
}
// The final film pass uses the actual camera-space position and depth for each
// pixel. The brightness field follows both sisters, never a screen-space halo.
export const LOKALT_LJUS_GLSL = `
  uniform float uManN; uniform vec4 uManL[8], uManF[8];
  vec3 nedtoning(vec2 q, float z, vec3 o){
    vec4 r = iP * vec4(q * 2. - 1., .5, 1.);
    vec3 p = vec3(r.xy / -r.z * z, -z);
    float na = 0., kropp = 0.;
    for (int i = 0; i < 2; i++) {
      if (uG[i].z > -.51) continue;
      vec3 d = p - uG[i];
      float l = length(d / vec3(5.2, 4.1, 4.4));
      na = max(na, 1. - smoothstep(.16, 1., l));
      vec2 a = abs(r.xy / -r.z * (-uG[i].z) - uG[i].xy);
      float f = (1. - smoothstep(.60, .95, a.x)) * (1. - smoothstep(1.05, 1.35, a.y));
      kropp = max(kropp, f * (1. - smoothstep(.65, 1.25, abs(d.z))));
    }
    float lum = dot(o, vec3(.2126, .7152, .0722));
    float glod = smoothstep(.55, .96, max(o.r, max(o.g, o.b)));
    float bak = smoothstep(fokL + 2.0, fokL + 16., z);
    float fram = 1. - smoothstep(fok - 5., fok - 1.6, z);
    float djup = max(bak, fram);
    float golv = mix(.77, .43, uNatt) * mix(1., .74, djup);
    float man = uManN * (1.-smoothstep(-1.5,.35,(iV*vec4(p*min(1.,fok/max(z,1.)),1.)).y));
    golv *= mix(1.,mix(.64,.74,djup),man);
    // Keep fine midtones, bright objects, hazards and the contrast of silhouettes.
    golv = mix(golv, .85, glod * .72);
    float narljus = mix(golv, .99, na * (1. - .15 * djup));
    narljus = max(narljus, mix(mix(.30,.19,man), mix(.40,.29,man), smoothstep(.05, .40, lum)));
    vec3 varld=vec3(narljus);
    if(man > .001){
      vec3 spill=vec3(0.); float ljus=0.;
      for(int i=0;i<8;i++){
        if(uManL[i].w<=0.)continue;
        vec3 d=(p-uManL[i].xyz)/vec3(1.,.86,.80);
        float k=(1.-smoothstep(.12,1.,length(d)/uManL[i].w))*uManF[i].w;
        ljus=max(ljus,k); spill=max(spill,mix(vec3(.32),uManF[i].rgb,.82)*k);
      }
      // Colored pools reveal the actual depth surface; highlights and silhouettes remain crisp.
      varld=mix(varld,vec3(max(narljus,.91)),ljus*.88*man);
      varld+=spill*.46*(1.-glod*.65)*man;
      varld=mix(varld,vec3(max(narljus,.84)),glod*.60*man);
    }
    return mix(varld,vec3(.90),kropp);
  }`;
