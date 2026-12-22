// Skolgårdens fyra sekvenser (egen regel, kamera, musik och märke), de gömda guldstjärnorna och spöket från det snabbaste varvet.
import * as T from 'three';
const { abs, max, min, floor, sin } = Math, las = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } }, spar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const MARKEN = { topp: ['🌳', 'Trädtoppen'], tak: ['🏫', 'Takloppet'], boll: ['⚽', 'Bollkungen'], jakt: ['🚜', 'Undan klipparen'], guld: ['⭐', 'Alla gömmor'] };
export function sekvenser(c) {
  const { bana, S, scen, ljud, P } = c, M = bana.mark, har = las('alma3d-marken', {}), nya = new Set();
  // x0–x1 = var sekvensen gäller · d/upp = kameran · ton/lager = musiken
  const Z = [
    { id: 'topp', x0: 72, x1: 96, d: 2.2, upp: .9, ton: 5, lager: 2, mal: 1, rakna: (z, dt) => { if (S.y - M(S.x) > 7.6) z.n = 1; }, visa: z => z.n ? '🌳 ✓' : `🌳 ${max(0, floor(S.y - M(S.x)))} / 8 m` },
    { id: 'tak', x0: 99, x1: 157, d: 1.4, upp: .2, ton: 2, lager: 1, mal: 1, start: z => { z.uppe = false; }, rakna: z => { const h = S.y - M(S.x); if (h > 3) z.uppe = true; if (z.uppe && h < 1) z.miss = true; if (z.uppe && !z.miss && S.x > 153) z.n = 1; }, visa: z => z.miss ? '🏫 ✗' : z.n ? '🏫 ✓' : '🏫 ♥' },
    { id: 'boll', x0: 303, x1: 358, d: -.9, upp: -.35, ton: -2, lager: 1, mal: 3, rakna: () => {}, visa: z => `⚽ ${min(z.n, 3)} / 3` },
    { id: 'jakt', x0: 929, x1: 1002, d: .6, upp: .3, ton: 3, lager: 2, mal: 1, rakna: z => { if (S.x > 999 && !z.miss) z.n = 1; }, visa: z => z.miss ? '🚜 ✗' : z.n ? '🚜 ✓' : '🚜 ♥' },
  ];
  const el = document.getElementById('sek'); let nu = null, text = '';
  const belona = (id, x, y) => { c.poang(500); c.visa(`${MARKEN[id][0]} ${MARKEN[id][1]}!  +500`); ljud.apple(); P.konfetti(x, y + 1, 50); nya.add(id); har[id] = 1; spar('alma3d-marken', har); };
  // gömda guldstjärnor
  const gm = new T.MeshStandardMaterial({ color: '#ffd23f', emissive: '#c98a00', emissiveIntensity: .7, metalness: .6, roughness: .3 }), form = new T.Shape(); for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, R = i % 2 ? .24 : .55; form[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); }
  const sg = new T.ExtrudeGeometry(form, { depth: .14, bevelThickness: .04, bevelSize: .04, bevelSegments: 2 }).center(), guld = (bana.hemliga || []).map(([x, y]) => { const o = new T.Mesh(sg, gm); o.position.set(x, y, -.1); scen.add(o); return { x, y, o, tagen: false }; });
  // spöket: en ljus skugga som springer det snabbaste varvet
  const sm = new T.MeshBasicMaterial({ color: '#bfeaff', transparent: true, opacity: .32, depthWrite: false }), spoke = new T.Group(); { const k = new T.Mesh(new T.CapsuleGeometry(.24, .6, 4, 10), sm), h = new T.Mesh(new T.SphereGeometry(.24, 14, 10), sm); k.position.y = .56; h.position.y = 1.32; spoke.add(k, h); } spoke.visible = false; scen.add(spoke);
  let bast = las('alma3d-spoke', null), tid = 0, bana_ = [];
  const api = {
    kam: { d: 0, upp: 0 }, lager: 0,
    ny() { tid = 0; bana_ = []; nya.clear(); for (const z of Z) Object.assign(z, { n: 0, miss: false, klar: false }); for (const g of guld) { g.tagen = false; g.o.visible = true; } nu = null; },
    traff() { if (nu && nu.id === 'jakt') nu.miss = true; },
    stamp(h) { if (nu && nu.id === 'boll' && h.x > nu.x0 && h.x < nu.x1 && !nu.tagna?.has(h)) { (nu.tagna ||= new Set()).add(h); nu.n++; } },
    steg(dt, t, spelar) {
      for (const g of guld) { if (g.tagen) continue; g.o.rotation.y = t * 2; g.o.position.y = g.y + .12 * sin(t * 3 + g.x); if (spelar && abs(S.x - g.x) < .8 && g.y > S.y - .4 && g.y < S.y + 2.1) { g.tagen = true; g.o.visible = false; c.poang(300); c.visa('Gömma hittad!  +300'); ljud.apple(); P.gnistor(g.x, g.y, 26, '#ffe27a', 6); if (guld.every(q => q.tagen)) belona('guld', g.x, g.y); } }
      const z = spelar && S.y < 30 ? Z.find(q => S.x > q.x0 && S.x < q.x1) || null : null;
      if (z !== nu) { nu = z; if (z) { z.tagna = null; if (!z.klar) { z.n = 0; z.miss = false; z.start?.(z); c.visa(`${MARKEN[z.id][1]}!`); } } ljud.zon(z ? z.ton : 0); }
      api.kam = nu ? { d: nu.d, upp: nu.upp } : { d: 0, upp: 0 }; api.lager = nu ? nu.lager : 0;
      let s = '';
      if (nu) { if (!nu.klar) { nu.rakna(nu, dt); if (nu.n >= nu.mal) { nu.klar = true; belona(nu.id, S.x, S.y); } } s = nu.klar ? `${MARKEN[nu.id][0]} ✓` : nu.visa(nu); }
      if (s !== text) { text = s; el.textContent = s; el.classList.toggle('pa', !!s); }
      if (!spelar) return; tid += dt;
      const i = floor(tid * 10); while (bana_.length <= i) bana_.push([+S.x.toFixed(2), +S.y.toFixed(2)]);
      const a = bast?.p[i], b = bast?.p[i + 1] || a; spoke.visible = !!a; if (a) { const u = tid * 10 - i; spoke.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, -.6); }
    },
    // slutrutan: tiden, bästa tiden och märkena
    slut() {
      const f = v => `${floor(v / 60)}:${(v % 60).toFixed(1).padStart(4, '0')}`, gammal = bast?.t; if (!gammal || tid < gammal) { bast = { t: +tid.toFixed(1), p: bana_ }; spar('alma3d-spoke', bast); }
      return `<i class="tider">⏱ ${f(tid)}${gammal ? (tid < gammal ? ' · nytt rekord!' : ` · bäst ${f(gammal)}`) : ''}</i><span class="marken">${Object.entries(MARKEN).map(([id, [ik, namn]]) => `<em class="${har[id] ? 'har' : ''}${nya.has(id) ? ' ny' : ''}" title="${namn}">${ik}</em>`).join('')}</span>`;
    },
    get lage() { return { nu: nu?.id, tid, guld: guld.filter(g => g.tagen).length, marken: { ...har } }; },
  };
  api.ny(); return api;
}
