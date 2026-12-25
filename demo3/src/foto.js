// Fotoläget: bilden fryses, man väljer min och pose, drar runt kameran och sparar eller delar bilden.
import * as T from 'three';
const { sin, cos, min, max, hypot, PI } = Math, clamp = (v, a, b) => max(a, min(b, v));
// [knapp, leende, öppen mun, bredd, ögon, bryn]
const MINER = [['😊', 1.25, 0, 1.12, 0, .1], ['😄', 1.35, .85, 1.15, .72, .2], ['😌', 1.1, 0, 1.05, .04, .1], ['😮', .1, .95, .62, 1, .75], ['😐', .55, 0, .95, 0, -.15]];
const POSER = [['⏸', null], ['🙌', { jubel: true }], ['💃', { akt: 'dans' }], ['🦘', { mark: false, vy: 3 }], ['🏃', { vx: 6.6 }], ['🧍', {}]];
export function foto({ $, cam, R, FL, KAN, borta, skugga, S, golv, rita, slut, ljud, lada }) {
  let pa = false, min_ = 0, pose = 0, yaw = 0, pitch = .06, d = 5, t = 0, X = 0, Y = 0, px = 0, py = 0, tagen = 0; const F = new Map(), hem = {}, C = new T.Vector3();
  const e = $('foto'), rad = (id, L, valj) => { const r = $(id); L.forEach((q, i) => { const b = document.createElement('button'); b.textContent = q[0]; b.onclick = () => { valj(i); marka(); ljud.tick?.(); }; r.append(b); }); }, marka = () => { [...$('fmin').children].forEach((b, i) => b.classList.toggle('vald', i === min_)); [...$('fpos').children].forEach((b, i) => b.classList.toggle('vald', i === pose)); };
  rad('fmin', MINER, i => { min_ = i; }); rad('fpos', POSER, i => { pose = i; });
  const yta = $('fyta'); yta.addEventListener('pointerdown', v => { v.preventDefault(); try { yta.setPointerCapture(v.pointerId); } catch { /* släppt */ } F.set(v.pointerId, [v.clientX, v.clientY]); });
  yta.addEventListener('pointermove', v => { const q = F.get(v.pointerId); if (!q) return; const dx = v.clientX - q[0], dy = v.clientY - q[1]; if (F.size === 1) { yaw = clamp(yaw - dx * .006, -.95, .95); pitch = clamp(pitch + dy * .004, -.08, .7); } else { const a = [...F.entries()].find(k => k[0] !== v.pointerId)[1], l0 = hypot(q[0] - a[0], q[1] - a[1]), l1 = hypot(v.clientX - a[0], v.clientY - a[1]); d = clamp(d * l0 / max(20, l1), 2.2, 15); px = clamp(px - dx * .0016 * d * .5, -5, 5); py = clamp(py + dy * .0016 * d * .5, -1.2, 4); } q[0] = v.clientX; q[1] = v.clientY; });
  for (const n of ['pointerup', 'pointercancel']) yta.addEventListener(n, v => F.delete(v.pointerId)); yta.addEventListener('wheel', v => { d = clamp(d * (1 + v.deltaY * .001), 2.2, 15); }, { passive: true });
  const stang = () => { if (!pa) return; pa = false; F.clear(); document.body.classList.remove('fotar'); e.classList.remove('pa'); for (const q of ['alma', 'luna']) if (hem[q]) { FL[q].pos.copy(hem[q].p); FL[q].nyHar = true; } slut(); };
  const ta = async () => {
    if (tagen > 0) return; tagen = .35; ljud.apple(); const G = R.domElement; bild(0); // samma ögonblick som bilden ritas går den att läsa
    const c = document.createElement('canvas'), k = min(1, 2400 / G.width); c.width = G.width * k | 0; c.height = G.height * k | 0; const x = c.getContext('2d'); x.drawImage(G, 0, 0, c.width, c.height); const l = $('logga'); if (l?.naturalWidth) { const b = c.width * .22, h = b * l.naturalHeight / l.naturalWidth; x.drawImage(l, c.width - b * 1.08, c.height - h * 1.12, b, h); }
    e.classList.add('blixt'); setTimeout(() => e.classList.remove('blixt'), 260);
    const u = await new Promise(r => c.toBlob(r, 'image/jpeg', .92)), f = new File([u], 'Alma-och-Luna.jpg', { type: 'image/jpeg' }); if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (q) { if (q.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(u); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  $('fstang').onclick = stang; $('fta').onclick = ta;
  const bild = dt => {
    t += dt; tagen = max(0, tagen - dt); const M = MINER[min_], q = POSER[pose][1];
    for (const [i, vem] of ['alma', 'luna'].entries()) { if (borta[vem]) continue; const f = FL[vem], h = hem[vem]; if (q) { f.pos.x += (h.x - f.pos.x) * min(1, dt * 9); f.pos.y = h.y + (q.mark === false ? .55 : 0); f.pos.z += (.1 - f.pos.z) * min(1, dt * 9); f.uppdatera(dt, { mark: true, vx: 0, vy: 0, max: KAN[vem].max, dir: 1, skala: 1.2, blick: [clamp(yaw * .4, -.4, .4), 0], ...(q.vx ? {} : { vandMot: yaw * .6 + (i ? -.18 : .18) }), ...(q.akt ? { dT: t + i * .37, sn: 1 } : {}), ...q }); f.syns(true); }
      const O = f.uOga.value, W = f.uMun.value; W.set(M[1], M[2], M[3], 0); if (M[4]) O.z = M[4]; else O.z = max(O.z, .85); O.w = M[5]; const s = skugga[vem], sy = golv(f.pos.x, f.pos.y); s.position.set(f.pos.x, sy + .03, f.pos.z); }
    C.set(X + px, Y + py, .1); cam.position.set(C.x + sin(yaw) * cos(pitch) * d, max(golv(C.x, Y) + .25, C.y + sin(pitch) * d), C.z + cos(yaw) * cos(pitch) * d); cam.lookAt(C); cam.updateMatrixWorld(); rita();
  };
  return {
    get pa() { return pa; }, bild, stang, ta, stall(a, b, c = 0) { pose = a; min_ = b; yaw = c; marka(); },
    oppna() {
      if (pa) return; pa = true; yaw = pitch = 0; pitch = .06; px = py = 0; d = 4.6; t = 0; min_ = 0; pose = 0; lada?.(); const vf = S.vem, va = vf === 'alma' ? 'luna' : 'alma';
      for (const q of ['alma', 'luna']) { const p = FL[q].pos; hem[q] = { p: p.clone(), x: p.x, y: p.y }; } const sida = hem[va].x > hem[vf].x ? 1 : -1; if (!borta[va]) { const L = hem[vf], x = [sida, -sida].map(k => L.x + k * 1.05).find(x => Math.abs(golv(x, L.y + .3) - golv(L.x, L.y + .3)) < .3); if (x !== undefined) { hem[va].x = x; hem[va].y = L.y; } }
      X = borta[va] ? hem[vf].x : (hem[vf].x + hem[va].x) / 2; Y = hem[vf].y + 1.0; marka(); document.body.classList.add('fotar'); e.classList.add('pa');
    },
  };
}
