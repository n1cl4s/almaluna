// Livet mellan systrarna: Alma kickar boll och Luna sjunger när de stannar, de håller varandra i handen i lugna partier,
// pekar på hemligheter, vinglar vid kanter, visar miner och dansar när banan är klar. main.js frågar av[vem] när figurerna ritas.
import * as T from 'three'; import { handkontakt, slowEnough } from './handkontakt.js'; import { fotboll } from './fotboll.js'; import { skjuter } from './poser.js';
const { sin, cos, PI, abs, max, min, hypot, sign, floor, exp, random } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, mjuk = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
export const VANTA = 3.6; // så länge står de stilla innan de hittar på något
// Lunas visa: steg i skalan och längd i åttondelar. Tonarten hämtas ur banans egen musik
const VISA = [[2, 2], [3, 1], [4, 3], [3, 1], [2, 1], [1, 2], [0, 4], [-9, 2], [1, 2], [2, 1], [3, 3], [2, 1], [4, 1], [5, 2], [4, 4], [-9, 2], [5, 2], [4, 1], [3, 3], [4, 1], [3, 1], [1, 2], [2, 4], [-9, 2], [3, 2], [2, 1], [1, 3], [2, 1], [1, 1], [0, 6], [-9, 6]];
const NOTF = ['#ffb0e0', '#a8f0ff', '#ffe58a', '#c8b0ff'];

/** så länge håller Alma sina peace-tecken efter målet, i sekunder */
export const FRED = 2.9;
// Three physical bounces (or three timing hits) earn one stationary celebration.
export const KOMBO_FIVE = 3;
export const FEMMA_TID = 1.04;
export const LUFTFEMMA_TID = .60;
export function systrar({ scen, P, FL, ljud }) {
  // ---- bollen ----
  const boll = fotboll(.15); boll.visible = false; scen.add(boll); const B = { lage: 0, s: 0, T: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ph: 0 };
  // ---- noterna som stiger ur sången ----
  const notT = typ => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); q.lineCap = 'round'; for (const [f, w] of [['#2a1a4a', 10], ['#ffffff', 0]]) { q.fillStyle = q.strokeStyle = f; const hv = (x, y) => { q.beginPath(); q.ellipse(x, y, 19 + w / 2, 14 + w / 2, -.4, 0, 6.3); q.fill(); }, st = (a, b, x, y, l) => { q.lineWidth = l + w; q.beginPath(); q.moveTo(a, b); q.lineTo(x, y); q.stroke(); }; if (typ) { hv(36, 98); hv(88, 88); st(52, 94, 52, 34, 8); st(104, 84, 104, 24, 8); st(52, 36, 104, 26, 15); } else { hv(48, 96); st(64, 92, 64, 24, 8); q.lineWidth = 9 + w; q.beginPath(); q.moveTo(64, 26); q.quadraticCurveTo(72, 48, 96, 58); q.stroke(); } } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }, NT = [notT(0), notT(1)];
  const noter = Array.from({ length: 9 }, (_, i) => { const o = new T.Sprite(new T.SpriteMaterial({ map: NT[i % 2], transparent: true, depthWrite: false, fog: false })); o.visible = false; o.renderOrder = 6; scen.add(o); return { o, t: 9, x: 0, y: 0, d: 1 }; }); let ni = 0;
  const not = (x, y, z, d) => { const n = noter[ni++ % noter.length]; Object.assign(n, { t: 0, x, y, z, d, s: .26 + random() * .10 }); n.o.material.color.set(NOTF[ni % 4]); };

  const av = { alma: {}, luna: {} }, A = { T: 0, akt: 0, hand: 0, kast: 0, kastare: null, peka: 0, mal: null, sett: null, V: 0, Vi: 0, Vn: 0, mun: 0, munM: 0, slut: 0, five: 0, fiveT: 0, komboFirat: false, komboVantar: 0, komboAntal: 0, komboAnim: false, hjalp: 0, hjalpT: 0, puff: 0, puffT: 0, puffad: 0, putt: 0, vaggT: 0 }; const mote = new T.Vector3(), gras = { alma: new T.Vector3(), luna: new T.Vector3() }, grK = { alma: 0, luna: 0 }, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }; const vin = { alma: new T.Vector3(), luna: new T.Vector3() }; let nar = 0, sang = 0, grip = 0; const handMote = new T.Vector3(), shoulders = [new T.Vector3(), new T.Vector3()];
  const plats = (q, x, y, z, ut) => { const f = FL[q], c = cos(f.yaw), s = sin(f.yaw); return ut.set(f.pos.x + c * x + s * z, f.pos.y + y, f.pos.z - s * x + c * z); }, v1 = new T.Vector3(), v2 = new T.Vector3();
  const HOJD = [.36, .36, .86, 1.80], FRAM = [.42, .42, .36, .13], typ = k => [0, 1, 0, 2, 1, 0, 3, 1][((k % 8) + 8) % 8];
  // bollen: en båge mellan varje tillslag, sedan fri när hon springer iväg
  const bollSteg = (dt, t, pa, S, golv) => {
    if (pa && FL.alma.mesh.visible) { if (B.lage !== 1) { B.lage = 1; B.ph = .35; B.s = 0; } const T0 = .60, f = floor(B.ph); B.ph += dt / T0; const k = floor(B.ph), u = B.ph - k, a = typ(k), b = typ(k + 1), sx = q => q === 0 ? -.10 : q === 1 ? .10 : q === 2 ? -.09 : 0; if (k !== f) { ljud.boll(a); if (a === 3) P.ring(boll.position.x, boll.position.y, '#ffffff', .12, 1.6); }
      const y = mix(HOJD[a], HOJD[b], u) + (HOJD[a] > 1.5 || HOJD[b] > 1.5 ? 1.9 : 2.6) * u * (1 - u); plats('alma', mix(sx(a), sx(b), u), y, mix(FRAM[a], FRAM[b], u), v1); B.s = min(1, B.s + dt * 5); B.vx = (v1.x - B.x) / max(dt, .004); B.x = v1.x; B.y = v1.y; B.z = v1.z; boll.rotation.x += dt * 3.2; }
    else if (B.lage === 1) { B.lage = 2; B.T = 0; B.vx = (S.dir || 1) * (6 + random() * 2) + S.vx * .4; B.vy = 4.6; B.vz = -.6; ljud.boll(9); P.ring(B.x, B.y, '#ffffff', .2, 3); }
    else if (B.lage === 2) { B.T += dt; B.vy -= 19 * dt; B.x += B.vx * dt; B.y += B.vy * dt; B.z = mix(B.z, -.5, dt); const m = golv(B.x, B.y + .3) + .15; if (B.y < m && B.vy < 0 && B.y > m - 1) { B.y = m; if (B.vy < -2) ljud.boll(8); B.vy *= -.62; B.vx *= .85; } boll.rotation.z -= B.vx * dt * 5; if (B.T > 1.7) B.s = max(0, B.s - dt * 5); if (B.T > 1.9 && B.s <= 0) { B.lage = 0; P.gnistor(B.x, B.y, 6, '#ffffff', 2); } }
    boll.visible = B.lage > 0 && B.s > .01; boll.position.set(B.x, B.y, B.z); boll.scale.setScalar(max(.001, B.s)); };
  // sången: följer musikens åttondelar när ljudet är på, annars en egen klocka
  const sangSteg = (dt, t, pa, bana) => { sang = pa ? sang + dt : 0; if (!pa) { A.V = 0; A.Vi = 0; A.munM = 0; A.sl = undefined; } else { const S8 = ljud.attondel(); A.V -= dt / S8; if (A.V <= 0) { const [n, l] = VISA[A.Vi++ % VISA.length]; A.V += l; A.munM = n < -5 ? 0 : 1; A.munT = l * S8; if (n > -5) { ljud.sjung(n, l * S8); const f = FL.luna; plats('luna', .10, 1.52, .30, v2); not(v2.x, v2.y, v2.z, f.yaw > 0 ? 1 : -1); } } A.munT -= dt; if (A.munT < .12) A.munM = 0; bana.sjunger?.(FL.luna.pos.x, FL.luna.pos.y, sang); } A.mun = mjuk(A.mun, A.munM, 16, dt);
    for (const n of noter) { if (n.t > 2.2) { n.o.visible = false; continue; } n.t += dt; const u = n.t / 2.2; n.o.visible = true; n.o.position.set(n.x + n.d * u * .9 + .12 * sin(n.t * 5 + n.s * 40), n.y + u * 1.7, n.z + .1); n.o.material.rotation = .25 * sin(n.t * 4 + n.s * 30); n.o.material.opacity = min(1, n.t * 7) * clamp((1 - u) * 2.4); n.o.scale.setScalar(n.s * (.5 + min(1, n.t * 5) * .5) * (1 + u * .5)); } };

  // Celebration is independent of the scoring and never slows the controller.
  let studsAntal=0, lyckade=0, vantetid=0, femmaTyp='', femmaTid=0, femmaSida=null;
  const femmaMal=new T.Vector3(), femmaBak=new T.Vector3(), handleder=[new T.Vector3(),new T.Vector3()], riktningar=[new T.Vector3(),new T.Vector3()], femmaAxel=new T.Vector3(), femmaArmar=['L','R'];
  const stoppaFemma=()=>{ A.komboAnim=false; femmaTyp=''; femmaTid=0; femmaSida=null; };
  const komboAvbryt=()=>{ studsAntal=lyckade=vantetid=0; A.komboVantar=A.komboAntal=0; stoppaFemma(); };
  const landningsKvitto=()=>{
    if(max(studsAntal,lyckade)>=KOMBO_FIVE) { A.komboVantar=1; vantetid=.72; }
    studsAntal=lyckade=0;
  };
  const startFemma=(typ='land')=>{ if(typ==='land'){ A.komboVantar=A.komboAntal=0; vantetid=0; } femmaTyp=typ; femmaTid=0; femmaSida=null; A.komboAnim=true; A.smack=0;
    A.fiveT=A.five=A.hjalpT=A.puffT=A.kast=0; A.T=A.akt=0; };
  return { av, get nar() { return nar; }, get hinder() { return A.akt; },
    // Follower simulation remains entirely original. Only its rendered pose is blended.
    get komboSamling() { return !!(A.komboVantar || femmaTyp==='land'); },
    get komboNara() { return 0; },
    get komboX() { return 0; },
    get femmaLandningar() { return studsAntal; },
    get femmaTyp() { return femmaTyp; }, get femmaTid() { return femmaTid; },
    femmaHopp() { if(A.komboVantar || femmaTyp==='land') komboAvbryt(); },
    femmaStuds() { if(A.komboVantar || femmaTyp==='land') komboAvbryt(); studsAntal++; },
    femmaLand() { landningsKvitto(); },
    // A normal swap keeps its original animation; only a completed bounce chain
    // earns the shared gesture. Spend the receipt once, just as on landing.
    femmaByte() {
      if(A.komboAnim || max(studsAntal,lyckade)<KOMBO_FIVE) return false;
      studsAntal=lyckade=0;
      startFemma('byte'); return true;
    },
    femmaBild(vem,S,st,golv) {
      if(!A.komboAnim)return;
      const luft=femmaTyp==='byte';
      const led=S.vem,fv=led==='alma'?'luna':'alma',l=FL[led],f=FL[vem],u=femmaTid,i=vem===led?0:1;
      const gather=luft?ss(0,.14,u)*(1-ss(.40,LUFTFEMMA_TID,u)):ss(0,.27,u)*(1-ss(.76,FEMMA_TID,u)),
        handK=luft?ss(.02,.19,u)*(1-ss(.36,.53,u)):ss(.07,.34,u)*(1-ss(.61,.91,u));
      if(i===0){
        if(femmaSida===null){ const d=FL[fv].pos.x<l.pos.x? -1:1, ok=x=>abs(golv(x,l.pos.y+.15)-l.pos.y)<.26; femmaSida=luft?d:ok(l.pos.x+d*.60)?d:ok(l.pos.x-d*.60)?-d:0; }
        femmaBak.set(l.pos.x+femmaSida*.60,l.pos.y+(luft?.03:femmaSida?clamp(golv(l.pos.x+femmaSida*.60,l.pos.y+.15)-l.pos.y,-.20,.20):0),l.pos.z-(femmaSida?.16:.66));
        const a=l.pos,b=femmaBak; femmaMal.copy(a).lerp(b,.5);
        // Wrists meet near the shorter sister's upper forehead; fingers extend above them.
        femmaMal.y=(led==='alma'?a.y:b.y)+1.68; femmaMal.z+=.13;
        riktningar[0].copy(b).sub(a).setY(0).normalize(); riktningar[1].copy(riktningar[0]).negate();
        for(let j=0;j<2;j++){
          const person=FL[j===0?led:fv], pos=j===0?a:b, fr=riktningar[j], v=clamp(Math.atan2(fr.x,fr.z),-1.22,1.22);
          femmaArmar[j]=(femmaMal.x-pos.x)*cos(v)-(femmaMal.z-pos.z)*sin(v)>0?'L':'R';
          handleder[j].copy(femmaMal).addScaledVector(fr,-.012);
          // Once both have gathered, use their actual animated shoulder heights
          // instead of asking the shorter sister to reach beyond her arm length.
          const ax=person.bones?.[person.B['arm'+femmaArmar[j]]];
          if(u>(luft?.15:.28)&&ax&&person.arm>0){
            femmaAxel.setFromMatrixPosition(ax.matrixWorld);
            const h=hypot(handleder[j].x-femmaAxel.x,handleder[j].z-femmaAxel.z), r=person.arm*person.storlek*.985;
            if(h<r)femmaMal.y=min(femmaMal.y,femmaAxel.y+Math.sqrt(r*r-h*h));
          }
        }
        for(const v of handleder)v.y=femmaMal.y;
      } else f.pos.lerp(femmaBak,gather);
      const forward=riktningar[i], face=clamp(Math.atan2(forward.x,forward.z),-1.22,1.22), toward=handleder[i], side=femmaArmar[i];
      // A planted stance, facing the other sister, and opposite palm normals.
      Object.assign(st,{akt:null,pose:null,hander:null,kant:null,rygg:false,jubel:false,heja:0,glad:1,min:'glad',
        mark:gather>.5?(luft?S.mark:true):st.mark,vx:gather>.5?(luft?abs(S.vx):0):st.vx,vy:gather>.5?(luft?S.vy:0):st.vy,volt:0,
        ...(gather>.5?{simma:false,hang:null,skate:null,glid:false,rutsch:false,kryp:false,tryckt:0}:null),vandMot:mix((S.dir||1)*.62,face,gather),
        blick:[clamp(forward.x*.85,-.85,.85),-.22], hand:{p:toward,k:handK,sida:side,highfive:true,normal:forward}});
      if(i===1&&!A.smack&&u>=(luft?.23:.37)){ A.smack=1; ljud.klapp(); P.gnistor(femmaMal.x,femmaMal.y+.06,10,'#ffe9a0',2.4); P.ring(femmaMal.x,femmaMal.y+.06,'#ffffff',.12,2.5); }
    },
    A, B, boll, noter,
    // den ena kastar den andra: kastaren slänger upp armarna
    kast(fran, till) { A.kast = .42; A.kastare = fran; A.kastad = till; },
    /** något svårt gick bra: high five så fort de är bredvid varandra. Den ena landade illa: systern sträcker ut handen */
    five() { A.five = 3; },
    // Physical bounces and timing events are independent, never added together.
    komboPerfekt() { lyckade++; },
    komboBra() { lyckade++; },
    komboInk() {}, // banking score must not undo the actual bounce receipt
    komboAvbryt,
    hjalp() { komboAvbryt(); A.hjalp = 3; A.five = 0; },
    nolla() { komboAvbryt(); A.five = A.fiveT = A.hjalp = A.hjalpT = A.puff = A.puffT = A.vaggT = 0; A.T = A.akt = A.kast = A.slut = 0; nar = grip = 0; if (B.lage) { B.lage = 0; B.s = 0; } },
    // c: { S, spelar, klar (sekunder sedan målet, eller -1), foljare, borta, folj, golv, inp, lugn, oro, hemlig, bana }
    steg(dt, t, c) {
      const { S, foljare: fv, folj: F } = c, led = S.vem, ens = c.borta; for (const q of ['alma', 'luna']) av[q] = {}; const par = !ens && F.mark && abs(F.y - S.y) < .5;
      const stilla = c.spelar && S.mark && !c.inp && abs(S.vx) < .2 && S.dod <= 0 && !S.fast && !S.simma && !S.kryp && !S.rutsch && !S.vatten && !S.hang && !(S.p && S.p.typ === 'gunga'), oro = c.spelar ? c.oro : 0;
      // vingla på kanten
      let kant = 0; if (stilla && S.p) { const h = S.x - S.p.x0, v = S.p.x1 - S.x; if (v < .22 && c.golv(S.p.x1 + .5, S.y) < S.y - .9) kant = 1; else if (h < .22 && c.golv(S.p.x0 - .5, S.y) < S.y - .9) kant = -1; }
      if (stilla && !kant && oro < .3) A.T = max(FL.alma.puls, FL.luna.puls) > .38 && A.T < VANTA ? min(A.T + dt, .5) : A.T + dt; /* de hämtar andan innan de börjar leka */ else A.T = stilla ? min(A.T, .3) : 0; const akt = A.T > VANTA; if (akt && !A.akt) A.start = t; A.akt = akt ? 1 : 0; const V = (A.T - VANTA) % 17, paus = akt && V > 10.5; /* efter en stund med boll och sång dansar de en vers tillsammans */
      // glädjedansen när banan är klar
      const dans = c.klar > .55 && S.mark && !c.fall;
      // handen i handen i lugna partier
      const hd = (c.spelar || c.bana.skjuts) && c.lugn && par && S.mark &&
        !S.rutsch && !S.kryp && !S.simma && !S.vatten && !S.skate && !S.hang && !S.vagn &&
        !S.kedja && !akt && !kant && !A.komboAnim && !A.komboVantar && !A.kast &&
        !A.fiveT && !A.hjalpT && !A.puffT && A.peka < .03 && oro < .3 && S.dod <= 0 &&
        slowEnough(S,F,nar>.5) && (abs(S.vx)<.4 || !F.dir || F.dir===S.dir);
      nar = mjuk(nar, hd ? 1 : 0, hd ? 3.2 : 10, dt); if (nar < .01) nar = 0;
      // ---- systrarna tillsammans: high five, en hjälpande hand och en knuff på skoj ----
      const na = par && S.mark && S.dod <= 0 && c.spelar && !akt && !S.rutsch && !S.kryp && !S.simma && !S.skate && oro < .3 && FL[led].mesh.visible && hypot(FL.alma.pos.x - FL.luna.pos.x, FL.alma.pos.y - FL.luna.pos.y) < 1.75; A.five = max(0, A.five - dt); A.hjalp = max(0, A.hjalp - dt);
      const osaker=ens || !c.spelar || S.dod>0 || S.fast || S.fangad || S.faller || c.klar>=0 || S.simma || S.vatten || S.hang || S.vagn || S.kanon || S.skate || S.styrd || S.rutsch || S.kryp || S.p?.typ==='gunga';
      if(osaker)komboAvbryt();
      else {
        // Also recognize special level landings that do not call Spelare.landa.
        if(S.mark && (studsAntal || lyckade))landningsKvitto();
        if(A.komboVantar){
          vantetid-=dt;
          if(c.inp || S.buf>0 || !S.mark || vantetid<=0){ A.komboVantar=A.komboAntal=0; vantetid=0; }
          else if(abs(S.vx)<.65 && femmaTyp!=='byte')startFemma();
        }
        if(A.komboAnim){
          if(femmaTyp==='land' && (c.inp || S.buf>0 || !S.mark || abs(S.vx)>.9))stoppaFemma();
          else { femmaTid+=dt; if(femmaTid>=(femmaTyp==='byte'?LUFTFEMMA_TID:FEMMA_TID))stoppaFemma(); }
        }
      }
      // Checkpoint gestures retain their original quiet-ground behaviour.
      if (!A.komboAnim && na && A.hjalp > 0 && abs(S.vx) < 4 && !A.fiveT) { A.hjalp = 0; A.hjalpT = .95; }
      else if (!A.komboAnim && !A.fiveT && !A.hjalpT && !A.kast && !A.puffT && na && A.five > 0) { A.five = 0; A.fiveT = .72; A.smack = 0; }
      const tvas = (y, z, k) => { const a = FL[led], b = FL[fv]; mote.set((a.pos.x + b.pos.x) / 2, (a.pos.y + b.pos.y) / 2 + y, (a.pos.z + b.pos.z) / 2 + z); for (const [q, o] of [[led, b], [fv, a]]) { const f = FL[q]; av[q].hand = { p: mote, k, sida: (o.pos.x - f.pos.x) * cos(f.yaw) - (o.pos.z - f.pos.z) * sin(f.yaw) > 0 ? 'L' : 'R' }; av[q].min = 'glad'; av[q].blick = [clamp((o.pos.x - f.pos.x) * S.dir, -.8, .8), -.1]; } };
      if (A.fiveT > 0 && !A.komboAnim) {
        A.fiveT = na ? max(0, A.fiveT - dt) : 0; const u = .72 - A.fiveT;
        if (A.fiveT > 0) tvas(1.62 + .10 * sin(u * 9), .20, ss(.02, .22, u) * (1 - ss(.44, .70, u)));
        if (u > .24 && !A.smack && A.fiveT > 0) { A.smack = 1; ljud.klapp(); P.gnistor(mote.x, mote.y, 9, '#ffe9a0', 3); P.ring(mote.x, mote.y, '#ffffff', .15, 3); }
      }
      if (A.hjalpT > 0) { A.hjalpT = na ? max(0, A.hjalpT - dt) : 0; const u = .95 - A.hjalpT; if (A.hjalpT > 0) tvas(1.02 + .16 * ss(.2, .7, u), .22, ss(0, .20, u) * (1 - ss(.66, .93, u))); }
      { // knuffen: en gång då och då när de just har stannat
        if (!stilla) { A.puff = 0; A.puffT = 0; } else if (na && !kant && A.T > 1.7 && !A.puff && !A.komboAnim) { A.puff = 1; A.putt++; if (A.putt % 3 === 1) { A.puffT = .8; A.puffad = 0; A.vem = A.putt % 2 ? 'alma' : 'luna'; } }
        if (A.puffT > 0) { A.puffT = na ? A.puffT - dt : 0; const u = .8 - A.puffT, a = A.vem, b = a === 'alma' ? 'luna' : 'alma', fa = FL[a], fb = FL[b]; mote.set(fb.pos.x + sign(fa.pos.x - fb.pos.x) * .16, fb.pos.y + (b === 'luna' ? 1.28 : 1.08), fb.pos.z + .10); if (A.puffT > 0) { av[a].hand = { p: mote, k: ss(0, .22, u) * (1 - ss(.38, .62, u)), sida: (fb.pos.x - fa.pos.x) * cos(fa.yaw) > 0 ? 'L' : 'R' }; av[a].min = 'glad'; av[a].blick = [(fb.pos.x - fa.pos.x) * S.dir > 0 ? .8 : -.8, 0]; av[b].min = u < .24 ? null : u < .5 ? 'oj' : 'glad'; if (u > .24 && !A.puffad) { A.puffad = 1; fb.lutv += 6.5; fb.sqv -= .8; ljud.boll(0); } } } }
      // ---- händer som tar i saker: de skjuter på det som är i vägen, och drar handen genom växterna när de springer på gräs och mossa ----
      { const fast = c.spelar && S.mark && S.dod <= 0 && c.inp && abs(S.vx) < .3 && !S.fast && !S.kryp && !S.simma && !S.hang && !S.rutsch && !S.vagn && !S.skate && !S.styrd; A.vaggT = fast ? A.vaggT + dt : 0; if (A.vaggT > .16 && !A.komboAnim) Object.assign(av[led], { pose: skjuter(t, led === 'alma'), vandMot: sign(c.inp) * 1.38, snabb: 13, min: 'fokus', hand: null }); }
      for (const q of ['alma', 'luna']) { const f = FL[q], v = f.vel.x, d = sign(v) || 1, m = q === led ? S.mark : F.mark, vill = c.gras && m && c.spelar && abs(v) > 2 && abs(v) < 4.5 && !hd && oro < .3 && !av[q].hand && !S.kedja && ((f.pos.x + (q === 'alma' ? 0 : 8)) / 21 % 1 + 1) % 1 < .26; grK[q] = mjuk(grK[q], vill ? 1 : 0, vill ? 6 : 9, dt); if (grK[q] > .04 && abs(v)<4.5 && !hd && !av[q].hand && f.mesh.visible) { gras[q].set(f.pos.x - d * (.22 + .07 * sin(t * 7)), f.pos.y + (q === 'alma' ? .74 : .86) + .05 * sin(t * 11 + (q === 'alma' ? 0 : 2)), f.pos.z + .50); av[q].hand = { p: gras[q], k: grK[q] * .85, sida: d > 0 ? 'R' : 'L' }; if (random() < dt * 9 * grK[q]) P.ny({ x: gras[q].x, y: gras[q].y - .1, z: gras[q].z, vx: v * .25, vy: .5 + random() * .6, g: 2.6, dr: 2, s: .07 + .05 * random(), k: 2, rot: random() * 6, vr: 4, a: .9, T: .9, f: ['#8fae5a', '#b8c86a', '#7fd09a'][random() * 3 | 0] }); } }
      // peka på något gömt i närheten
      const m = c.spelar ? c.hemlig : null, pv = ens ? led : fv, kan = m && S.dod <= 0 && FL[pv].pos && (ens ? stilla : F.mark && slowEnough(S,F,false)) && oro < .6; if (m && m !== A.sett && kan) { A.sett = m; ljud.oj(); } if (!m) A.sett = null; A.peka = mjuk(A.peka, kan ? 1 : 0, 9, dt); if (m) A.mal = m;
      if (A.peka > .03 && A.mal && !A.komboAnim && slowEnough(S,F,true)) { const f = FL[pv], dx = A.mal.x - f.pos.x; av[pv].hand = { p: vin[pv].set(A.mal.x, A.mal.y, f.pos.z + .6), k: A.peka, peka: 1, sida: dx * cos(f.yaw) > 0 ? 'L' : 'R' }; av[pv].blick = [clamp(dx * .3, -1, 1), clamp((A.mal.y - f.pos.y - 1.4) * -.25, -1, .6)]; av[pv].min = 'oj'; }
      if (paus && !A.komboAnim) { for (const q of ['alma', 'luna']) if (!ens || led === q) { const v = q === 'alma', hv = FL[q].pos.x < FL[v ? 'luna' : 'alma'].pos.x || ens; Object.assign(av[q], { akt: 'dans', dT: V - 10.5, sn: 0, min: 'glad', hand: null, vandMot: (hv ? 1 : -1) * .22 }); } }
      else if (akt && !A.komboAnim) { if (!ens || led === 'alma') Object.assign(av.alma, { akt: 'boll', bk: B.ph, typ, hand: null, min: 'fokus', vandMot: (FL.alma.pos.x < FL.luna.pos.x || ens ? 1 : -1) * .5 }); if (!ens || led === 'luna') Object.assign(av.luna, { akt: 'sang', hand: null, min: 'sjung', munK: A.mun, vandMot: (FL.luna.pos.x < FL.alma.pos.x || ens ? 1 : -1) * .35 }); }
      else if (kant) { av[led].akt = 'vingla'; av[led].kant = kant * S.dir; av[led].min = 'radd'; }
      if (dans) { A.slut += dt; const d = A.slut; for (const q of ['alma', 'luna']) { const v = q === 'alma', p = (d + (v ? 0 : 1.1)) % 5.2, sn = p > 4.2 && p < 5.1 ? (p - 4.2) / .9 : 0, e = sn * sn * (3 - 2 * sn); Object.assign(av[q], { akt: 'dans', dT: d, sn: sn > 0 ? sin(sn * PI) : 0, min: 'glad', hand: null, vandMot: (v ? .3 : -.2) + e * PI * 2 }); } } else A.slut = 0;
      // Almas segergest kommer först, sedan dansar hon med
      if (c.klar > .2 && c.klar < FRED && !c.fall && !(c.borta && led !== 'alma')) Object.assign(av.alma, { akt: 'fred', min: 'glad', hand: null, vandMot: .10, blick: [0, 0] });
      if (A.kast > 0) { A.kast -= dt; if (!A.komboAnim) Object.assign(av[A.kastare], { akt: 'kast', min: 'glad', hand: null }); av[A.kastad].min = 'glad'; }
      // Contact is atomic: settle alongside one another before either reaches.
      // Other gestures (especially the combo high-five) take priority.
      const sides = hd && nar > .70 && !av[led].hand && !av[fv].hand && !av[led].akt && !av[fv].akt
        ? handkontakt(FL[led],FL[fv],handMote,shoulders,dt) : null;
      grip = sides ? min(1,grip + dt*7) : 0;
      if (sides) {
        av[led].hand = {p:handMote,k:grip,sida:sides[0],systerhand:true};
        av[fv].hand = {p:handMote,k:grip,sida:sides[1],systerhand:true};
      }
      for (const q of ['alma', 'luna']) { const a = av[q]; if (!a.min) a.min = oro > .3 ? 'radd' : c.spelar && S.kedja >= 5 ? 'glad' : c.lugn && c.spelar ? 'forundran' : null; }
      bollSteg(dt, t, av.alma.akt === 'boll' && !(ens && led !== 'alma'), S, c.golv); sangSteg(dt, t, av.luna.akt === 'sang' && !(ens && led !== 'luna'), c.bana);
      // eldflugor i lugna partier
      if (c.lugn && c.spelar && random() < dt * 7) P.ny({ x: S.x + (random() - .5) * 13, y: S.y + random() * 4.5, z: -1.5 + random() * 2.5, vx: (random() - .5) * .6, vy: .15 + random() * .35, dr: .1, s: .10 + random() * .10, k: 1, a: .9, T: 2.6, f: random() < .6 ? '#fff0a8' : '#a8fff0' });
    } };
}
