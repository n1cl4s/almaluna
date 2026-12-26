// Det som rör sig på Jätteträdet: kanoner, kastblommor, fallande löv, skalbaggar, mynt och trygga platser.
import * as T from 'three'; import { Bygg, laga } from './bygge.js';
const { sin, cos, PI, abs, max, min, hypot, sign } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const MITT = 30;
// skalbaggen: går på marken eller flyger, och bär den som landar på den
export const bagge = (v, E, scen, r) => (x, y, o = {}) => {
    const B = new Bygg(13), f = o.f || '#e8443a', flyg = !o.gar, sv = '#221a30';
    B.lagg(new T.SphereGeometry(.5, 24, 14).scale(1.12, .8, .9), f, 4, laga(0, .06, 0)).lagg(new T.SphereGeometry(.42, 18, 10).scale(1.15, .5, .85), sv, 0, laga(0, -.2, 0)).klot(.27, sv, 0, laga(.52, -.04, 0), 2); B.lagg(new T.TorusGeometry(.5, .025, 6, 24, PI).rotateY(PI / 2).scale(1, .84, .94), sv, 0, laga(-.02, .06, 0));
    for (const [a, b, c] of [[-.25, .3, .32], [.2, .32, .3], [-.02, .12, .44], [-.42, .06, .28], [.3, .04, .36]]) B.klot(.1, '#ffe9a0', 0, laga(a, b, c), 1);
    for (const q of [.13, -.13]) { B.klot(.1, '#ffffff', 0, laga(.68, .06, q), 1).klot(.05, '#14101c', 0, laga(.765, .06, q), 1); B.mellan([.58, .18, q], [.8, .48, q * 1.8], .022, .016, sv, 0, 5).klot(.05, '#ffd84a', 0, laga(.8, .48, q * 1.8), 1); }
    if (!flyg) for (const a of [-.3, 0, .3]) for (const q of [.3, -.3]) B.mellan([a, -.2, q], [a * 1.2, -.46, q * 1.3], .04, .03, sv, 0, 5);
    const g = new T.Group(), k = new T.Mesh(B.geo(), v.sm), vi = []; k.castShadow = true; g.add(k); if (flyg) for (const q of [1, -1]) { const w = new T.Mesh(new T.SphereGeometry(.42, 14, 6).scale(.55, .06, 1).translate(0, 0, .42 * q), new T.MeshStandardMaterial({ color: '#dff6ff', transparent: true, opacity: .62, roughness: .2 })); w.position.set(-.1, .42, .12 * q); g.add(w); vi.push([w, q]); }
    scen.add(g); E.fi.push({ x, y, y0: y, g, vi, fas: r() * 6, borta: 0, dir: -1, ...o });
};
export function epik(E, scen, v) {
  const guld = (c, e) => new T.MeshStandardMaterial({ color: c, metalness: .7, roughness: .22, emissive: e, emissiveIntensity: .4 }), mG = new T.CylinderGeometry(.42, .42, .1, 30).rotateX(PI / 2), rG = new T.TorusGeometry(.42, .055, 10, 30), hS = new T.Shape(); hS.moveTo(0, -.2); hS.bezierCurveTo(-.3, .02, -.2, .24, 0, .1); hS.bezierCurveTo(.2, .24, .3, .02, 0, -.2);
  const hG = new T.ExtrudeGeometry(hS, { depth: .16, bevelEnabled: false }).translate(0, 0, -.08), M = [guld('#ffd24a', '#c87a00'), guld('#fff0a8', '#c88a10'), new T.MeshStandardMaterial({ color: '#ff4f7d', roughness: .35, emissive: '#a01040', emissiveIntensity: .35 })];
  for (const m of E.mynt) { const g = m.g = new T.Group(); [mG, rG, hG].forEach((q, i) => g.add(new T.Mesh(q, M[i]))); g.children[0].castShadow = true; scen.add(g); }
  const DIM = ['#1d5a60', '#e89a8c', '#ffc890'].map(q => new T.Color(q)); let c;
  const X = {
    E, koppla(ctx) { c = ctx; const S = c.S; S.tryggY = S.y; S.styr = (dt, inp) => X.styr(S, dt, inp); },
    ny() { E.luftK = E.tid = E.mynten = 0; for (const m of E.mynt) { m.t = 0; m.g.visible = true; } for (const k of E.kanoner) k.i = k.paus = 0; for (const f of E.fi) { f.borta = 0; f.g.visible = true; } Object.assign(c.S, { kanon: null, flyT: 0, las: 0, tryggP: null, tryggY: c.S.y }); },
    // luftkedjan: varje studs utan att röra marken är värd mer, från den tredje faller ett mynt
    kedja(x, y) { E.luftK++; const n = 50 * E.luftK; c.poang(n); if (E.luftK > 1 && !E.tyst) c.visa(`×${E.luftK}  +${n}`, true); c.ljud.stjarna(min(10, E.luftK * 2)); if (E.luftK >= 3) X.taMynt(x, y + .6); },
    taMynt(x, y) { E.mynten++; c.mynt(1); c.poang(25); c.ljud.hage(min(8, 3 + E.mynten % 6)); c.P.gnistor(x, y, 12, '#ffe27a', 5); c.P.ring(x, y, '#fff2b0', .4, 6); },
    // körs i styrningens småsteg. true = kanonen bestämmer
    styr(S, dt) {
      for (const k of E.kanoner) {
        k.paus = max(0, k.paus - dt); if (S.kanon || k.paus || hypot(S.x - k.x, S.y + .8 - k.y) > 1.12) continue;
        Object.assign(S, { kanon: k, flyT: 0, las: 0, glid: false, voltT: 0, volt: 0, mark: false, p: null, buf: 0 }); k.i = 0; k.sk = 1; c.ljud.land(1, true); c.P.ring(k.x, k.y, '#ffe0a0', .6, 5); X.kedja(k.x, k.y);
      }
      if (S.kanon) {
        const k = S.kanon; k.i += dt; S.x = k.x; S.y = k.y - .75; S.vx = S.vy = 0; S.mark = false; S.p = null; let eld = !k.sikta && k.i > .30;
        if (k.sikta) { k.a = k.rikt + k.sikta * sin(k.i * 2.5 + 1.2); const nara = abs(k.a - k.rikt) < .2; if ((S.buf > 0 && k.i > .15) || (k.i > 2.2 && nara)) { eld = true; if (nara) k.a = k.rikt; } }
        if (eld) { S.buf = 0; S.kanon = null; k.paus = .9; k.sk = 1; S.flyT = k.T; S.fly = k; S.fly0 = 0; S.vx = cos(k.a) * k.v; S.vy = sin(k.a) * k.v; S.dir = sign(S.vx) || 1; S.hoppat = false; S.kant = 0; c.ljud.pang(); c.ljud.hopp(true); c.skak(.4); c.P.gnistor(k.x + cos(k.a), k.y + sin(k.a), 16, '#ffd27a', 7); c.P.damm(k.x, k.y - .4, 8, 1.1, '#fff0d8'); }
        return true;
      }
      if (S.flyT > 0) {
        const k = S.fly; S.flyT -= dt;
        if (k.bage) { S.fly0 = min(1, S.fly0 + dt / k.T); const t = S.fly0, nx = mix(k.x, k.mal[0], t), ny = mix(k.y, k.mal[1], t) - .7 + 4 * k.bage * t * (1 - t); S.vx = (nx - S.x) / dt; S.vy = (ny - S.y) / dt; S.x = nx; S.y = ny; } else { S.x += S.vx * dt; S.y += S.vy * dt; }
        S.mark = false; S.p = null; if (Math.random() < dt * 60) c.P.ny({ x: S.x, y: S.y + .7, z: -.1, s: .34, vs: -.4, k: 1, T: .5, f: k.guld ? '#ffe27a' : '#ffb86a', vx: -S.vx * .1, vy: -S.vy * .1 });
        if (S.flyT <= 0) { S.vx = sign(S.vx) * min(4, abs(S.vx)); S.vy = clamp(S.vy, -4, 4); } return true;
      }
      return false;
    },
    steg(dt, t, spelar) {
      const S = c.S; if (spelar) E.tid += dt;
      if (S.mark && spelar) { E.luftK = 0; if (S.p && !S.p.stock && S.p.typ !== 'gunga' && !S.p.studs) { S.tryggP = S.p; S.tryggY = S.y; } else if (!S.p) { S.tryggP = null; S.tryggY = S.y; } }
      for (const k of E.kanoner) { k.sk = max(0, k.sk - dt * 4); if (S.kanon !== k) k.a += (k.rikt - k.a) * min(1, dt * 6); k.g.rotation.z = k.a - PI / 2; const s = 1 + .22 * sin(k.sk * PI); k.g.scale.set(s, 2 - s, s); }
      for (const b of E.blommor) { const p = b.p; p.dv += (-p.dip * 420 - p.dv * 10) * dt; p.dip += p.dv * dt; const s = clamp(p.dip, -.25, .4); b.g.scale.set(1 + s * .7, 1 - s, 1 + s * .7); b.g.rotation.z = p.lut + .05 * sin(t * 2 + b.x); if (spelar && S.mark && S.p !== p && abs(S.x - b.x) < .55 && abs(S.y - b.y) < .2) S.landa(p, b.y + .3); }
      for (const l of E.löv) {
        const p = l.p; if (l.t > 0) { l.t += dt; if (l.t > .95 && p.x0 < 1e8) { p.x0 = 1e9; p.x1 = -1e9; c.ljud.steg(true, 1); c.P.damm(l.x, l.y, 5, .7, '#a8e05a'); } if (l.t > 2.6) { l.t = 0; p.x0 = l.x - l.w; p.x1 = l.x + l.w; l.in = 0; } } else if (S.p === p) l.t = .001;
        l.in = min(1, (l.in ?? 1) + dt * 4); const fall = l.t > .95 ? 8 * (l.t - .95) ** 2 : 0, sk = l.t > 0 && l.t <= .95 ? .08 * sin(t * 60) * l.t : 0; p.dv += (-p.dip * 160 - p.dv * 9) * dt; p.dip += p.dv * dt; l.g.position.set(l.x + sk, l.y - p.dip - fall, -.1); l.g.rotation.z = .04 * sin(t * 1.7 + l.x) + (fall ? .5 * (l.t - .95) : 0); l.g.scale.setScalar(max(.001, l.t > 1.9 ? 0 : l.in));
      }
      for (const f of E.fi) {
        if (f.borta > 0) { f.borta -= dt; f.g.visible = f.borta <= 0; if (f.borta <= 0) f.in = 0; continue; } f.in = min(1, (f.in ?? 1) + dt * 5);
        if (f.gar) { f.x += f.dir * 1.25 * dt; if (f.x < f.gar[0]) f.dir = 1; if (f.x > f.gar[1]) f.dir = -1; } else { f.y = f.y0 + (f.dy || 0) * sin(t * 2.4 + f.fas); f.dir = S.x > f.x ? 1 : -1; }
        const mal = f.dir > 0 ? -.35 : -PI + .35; f.rv = (f.rv ?? mal) + (mal - (f.rv ?? mal)) * min(1, dt * 9); f.g.position.set(f.x, f.y + (f.gar ? .03 * abs(sin(t * 12)) : 0), 0); f.g.rotation.set(0, f.rv, .06 * sin(t * 5 + f.fas)); f.g.scale.setScalar(1.15 * f.in); for (const [w, q] of f.vi) w.rotation.x = q * (.35 + .7 * sin(t * 55));
        if (!spelar || S.dod > 0 || S.kanon || S.flyT > 0) continue; const dx = abs(S.x - f.x), dy = S.y - f.y; if (dx > 1.1 || dy > .72 || dy < -1.5) continue;
        if (!S.mark && S.vy < 1 && dy > (f.gar ? -.35 : -.8)) {
          Object.assign(S, { y: f.y + .5, vy: S.hall ? 13.2 : 11.6, mark: false, p: null, hoppat: false, kant: 0, voltT: S.vem === 'alma' ? .5 : 0, las: 0 }); f.borta = 2.2; f.g.visible = false; c.FL[S.vem].studs(); c.frys(.04); c.skak(.3); c.ljud.pang(); c.P.gnistor(f.x, f.y, 16, '#ffe2a0', 5.5); c.P.ring(f.x, f.y, '#ffffff', .5, 6); X.kedja(f.x, f.y);
        } else if (f.gar && dx < .8 && dy > -1.3 && dy < .4) c.skada(sign(f.x - S.x) || 1); // de flygande bär bara, de skadar aldrig
      }
      for (const m of E.mynt) { if (m.t) continue; m.g.position.set(m.x, m.y + .1 * sin(t * 2.2 + m.x), 0); m.g.rotation.y = t * 2.6; if (spelar && S.dod <= 0 && abs(S.x - m.x) < .8 && m.y > S.y - .5 && m.y < S.y + 2) { m.t = 1; m.g.visible = false; X.taMynt(m.x, m.y); if (!E.tyst) c.visa('+1 mynt', true); } }
      // faller man långt är man snabbt tillbaka på senaste hyllan
      if (spelar && S.dod <= 0 && !S.mark && !S.kanon && !(S.flyT > 0) && !S.fangad && !S.faller && S.y < S.tryggY - 5.5) X.miss(S, .45, true);
      // ljuset följer med upp: svalt dunkel vid rötterna, guld ovanför molnen
      if (E.utanLjus) return; const u = ss(6, 50, c.kam.y); c.scen.fog.color.copy(DIM[0]).lerp(DIM[1], ss(0, .55, u)).lerp(DIM[2], ss(.6, 1, u)); c.ljus.intensity = c.tema.solI * mix(.62, 1.12, u); c.R.toneMappingExposure = c.tema.exp * mix(.92, 1.02, u);
    },
    miss(S, t, fall) { S.dod = t * .55; S.vx = S.vy = 0; S.kanon = null; S.flyT = S.las = 0; E.luftK = 0; c.H.slag(S, fall); c.P.ring(S.x, S.y + .5, '#ffffff', .5, 6); c.skak(.35); },
    ater(S) { const p = S.tryggP; S.p = p; S.x = p ? p.x1 - p.x0 > 1 ? clamp(S.trygg, p.x0 + .5, p.x1 - .5) : (p.x0 + p.x1) / 2 : S.trygg; S.y = p ? p.yAt(S.x) : v.mark(S.x); S.vx = S.vy = 0; S.mark = true; S.dod = S.las = 0; },
    // i trädet står kameran nästan still i sidled, så att hela S-svängen syns
    kamera(S, x) { const ut = ss(40, 47, S.x), k = ss(18, 24, S.x) * ss(1, 5, S.y) * (1 - ut); return { x: mix(x, mix(MITT, S.x, .30), k), d: k * 3.6 + ut * ss(20, 40, S.y) * (S.flyT > 0 ? 6 : 1.5), upp: k * 1.1 }; },
  }; return X;
}
