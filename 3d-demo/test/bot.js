// körs i sidan: B.* styr spelet steg för steg
window.BOT = (() => {
  const { P, V, K, steg } = SPEL, S = () => SPEL.S, dt = 1 / 60; let T = 0, logg = [];
  const st = (x, z, o = {}) => { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); if (d > .05) { S().kyaw = Math.atan2(-dx, -dz); } K.x = 0; K.y = o.stilla || d < (o.n || .15) ? 0 : -Math.min(1, o.f || 1, d < 1.2 && o.mjuk ? d / 1.2 : 1); steg(dt); K.klar(); T += dt; return d; };
  const B = { logg, get T() { return T; }, pos: () => [P.x, P.y, P.z].map(v => +v.toFixed(1)).join(','),
    ga(x, z, max = 12, tol = .5) { let t = 0; while (t < max) { const y = P.y; if (st(x, z) < tol && P.mark) return true; t += dt; if (S().faller) return false; } return false; },
    hopp(x, z, dub = true, fore = 0) { let t = 0; if (fore) while (Math.hypot(x - P.x, z - P.z) > fore && t < 5) { st(x, z); t += dt; } K.hopp = K.hoppNy = true; st(x, z); let d2 = false, i = 0; while (i++ < 260) { if (dub && !d2 && P.vy < -1) { d2 = true; K.hopp = K.hoppNy = true; } st(x, z, { n: .2, mjuk: 1 }); if (P.mark && i > 4) { K.hopp = false; return true; } if (S().faller || P.lage === 'klatt') { K.hopp = false; return P.lage === 'klatt'; } } K.hopp = false; return false; },
    sving(x, z, hx, hz, slapp = 3) { K.hopp = K.hoppNy = true; for (let i = 0; i < 16; i++) st(x, z); K.hopp = false; let i = 0; while (i++ < 60) { K.akt = K.aktNy = true; st(x, z); if (P.lage === 'sving') break; } if (P.lage !== 'sving') { K.akt = false; return false; } i = 0; while (i++ < 400) { st(x, z); const f = (P.x - hx) * (x - hx) + (P.z - hz) * (z - hz); if (f / Math.hypot(x - hx, z - hz) > slapp && P.vy > 0) break; } K.akt = false; st(x, z); return i < 400; },
    landa(x, z, dub = true) { let i = 0, d2 = false; while (i++ < 300) { if (dub && !d2 && P.vy < -2) { d2 = true; K.hoppNy = K.hopp = true; } st(x, z, { n: .2, mjuk: 1 }); if (P.mark) { K.hopp = false; return true; } if (S().faller) break; } K.hopp = false; return false; },
    sag(n, ok) { logg.push((ok ? 'OK  ' : 'FEL ') + n + '  ' + B.pos() + ' ' + P.lage + ' liv' + S().liv); return ok; }, stall(x, y, z) { P.nollstall([x, y, z]); S().faller = 0; S().liv = 3; S().spar.length = 0; S().bi = 0; for (let i = 0; i < 40; i++) st(x, z, { stilla: 1 }); } };
  return B;
})();
