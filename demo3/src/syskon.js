// Syskonen som väntar vid cyklarna på Cykelturen: två tvillingar och en lillebror, skulpterade som Alma och Luna (verktyg/syskon.js).
// De vinkar när storasystrarna kommer, hoppar av glädje när de möts och vinkar hejdå när cyklarna rullar. De står aldrig i vägen.
import * as T from 'three'; import { inflateSync } from 'three/examples/jsm/libs/fflate.module.js'; import bin from './syskon.bin'; import { Flicka } from './flicka.js'; import { pose, vila, jubel } from './poser.js';
const { sin, cos, PI, abs, max, min } = Math;
const packa = () => { const u8 = inflateSync(bin), buf = u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength), l = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, l))), o = 4 + l, ut = {}, hel = (C, [p, len], n) => { const d = new C(buf, o + p, len), N = len / n, u = new C(len); for (let k = 0; k < n; k++) { let f = 0; for (let i = 0; i < N; i++) { f += d[k * N + i]; u[i * n + k] = f; } } return u; };
  for (const k of ['lillebror', 'tvilling1', 'tvilling2']) { const h = head[k], g = new T.BufferGeometry(), p = hel(Int16Array, h.pos, 3); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(p, v => v / 16000), 3)); g.setAttribute('normal', new T.BufferAttribute(hel(Int8Array, h.nor, 3), 3, true)); g.setAttribute('fx', new T.BufferAttribute(hel(Uint8Array, h.fx, 4), 4)); g.setAttribute('skinIndex', new T.BufferAttribute(hel(Uint8Array, h.si, 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(hel(Uint8Array, h.sw, 4), 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(hel(Int16Array, h.idx, 3).buffer), 1)); ut[k] = { g, J: h.J, D: h.D, hy: h.hy, partX: h.partX, B: head.B }; } return ut; };
// vinkningen: en arm högt, handen svänger. hop är hur mycket de studsar på tårna
const vinka = (t, hop, sida) => { const w = sin(t * 9), h = hop * abs(sin(t * 5)), o = { hy: -.02 + .05 * h, hr: .03 * w, cp: -.05, hdp: -.08, hdr: .08 * sin(t * 4.5), fLp: .35 * h, fRp: .35 * h, fLx: .05, fRx: -.05, kL: .25, kR: -.25 }, a = sida > 0 ? 'L' : 'R'; return pose({ ...o, ['a' + a + 'x']: sida * (.46 + .16 * w), ['a' + a + 'y']: .80, ['a' + a + 'z']: .18, ['e' + a + 'x']: sida, ['e' + a + 'y']: -.3, ['e' + a + 'z']: -.2, ['cu' + a]: .02 }); };
/** plats: [vem, x, z, storlek, armen de vinkar med] */
export function syskon(scen, plats) {
  let data = null; const L = plats.map(([vem, x, z, skala, sida], i) => ({ vem, x, z, skala, sida, i, f: null, T: i * .37, lage: 'vantar', S: { mark: true, vx: 0, vy: 0, max: 5, dir: 1, skala, titta: 0, vind: 0 } })), mitt = plats.reduce((a, q) => a + q[1], 0) / plats.length;
  const bygg = () => { data = packa(); for (const q of L) { q.f = new Flicka(q.vem, data[q.vem], scen); q.f.g = null; q.f.pos.set(q.x, 0, q.z); } };
  let traffat = 0, glad = 0; const syns = v => { for (const q of L) if (q.f && q.f.mesh.visible !== v) q.f.mesh.visible = v; };
  bygg(); syns(false); /* packas upp när banan laddas, så att det inte rycker mitt i spelet */
  return { L, get traffat() { return traffat; }, nolla() { traffat = glad = 0; for (const q of L) q.lage = 'vantar'; }, nyttMaterial() { for (const q of L) q.f?.nyttMaterial(); },
    steg(dt, t, S, q0, cyklar) { const d = S.x - mitt, nara = abs(d) < 34; if (!nara) { syns(false); return; } syns(true);
      if (!traffat && q0?.spelar && abs(d) < 2.4 && S.dod <= 0) { traffat = 1; glad = 2.2; q0.ljud.heja?.(); for (const q of L) q0.P.gnistor(q.x, 1.5 * q.skala, 7, i_(q.i), 3); } glad = max(0, glad - dt);
      for (const q of L) { q.T += dt; const f = q.f, u = q.S, dx = S.x - q.x, bort = cyklar && dx > 2; q.lage = glad > 0 ? 'jubel' : bort && dx < 30 ? 'hejda' : abs(dx) < 17 ? 'vinkar' : 'vantar'; const pojke = q.vem === 'lillebror';
        u.pose = q.lage === 'jubel' ? jubel(q.i % 2 === 0, q.T) : q.lage === 'vantar' ? vila(q.i % 2 === 0, q.T) : vinka(q.T, pojke ? 1 : q.lage === 'hejda' ? .15 : .45, bort ? -q.sida : q.sida); u.snabb = q.lage === 'vantar' ? 6 : 13; u.vandMot = max(-.78, min(.78, dx * .16)); u.glad = q.lage !== 'vantar'; u.min = q.lage === 'jubel' || q.lage === 'vinkar' ? 'glad' : '';
        const h = q.lage === 'jubel' ? .20 : pojke && q.lage !== 'vantar' ? .09 : 0; f.pos.set(q.x, h * abs(sin(q.T * 6)), q.z); f.uppdatera(dt, u); } } };
}
const i_ = i => ['#8fd0ff', '#ffb8cc', '#ffd98a'][i % 3];
