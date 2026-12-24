// Grafikkortet gör klart shaders, bilder och former först när något ritas för första gången. Händer det mitt i spelet hackar det till.
// Därför görs allt klart i förväg: hela banan bakom startbilden, och nästa bana lite i taget medan resultatet visas.
/** Ritar hela banan en gång, även det som är dolt eller utanför bilden. rita() är spelets vanliga bild. */
export const varmBanan = (R, scen, cam, film, rita) => {
  const om = []; film?.kompilera(scen) ?? R.compile(scen, cam);
  const ga = (o, syns) => { const s = syns && o.visible; if (o.isLight) { if (o.visible !== s) { om.push([o, 'visible', o.visible]); o.visible = s; } } /* antalet lampor styr shadern, så en släckt lampa ska förbli släckt */ else { if (!o.visible) { om.push([o, 'visible', false]); o.visible = true; } if (o.material && o.frustumCulled) { om.push([o, 'frustumCulled', true]); o.frustumCulled = false; } } for (const b of o.children) ga(b, s); };
  for (const o of scen.children) ga(o, true);
  R.shadowMap.needsUpdate = true; try { rita(); } finally { for (const [o, k, v] of om) o[k] = v; R.shadowMap.needsUpdate = true; }
};
/** Bilderna i en grupp som inte syns än, en i taget: anropa det som returneras en gång per bild. */
export const varmBilder = (R, rot) => {
  const k = new Set(); rot.traverse(o => { for (const m of [o.material].flat()) if (m) { for (const v of Object.values(m)) if (v?.isTexture) k.add(v); for (const u of Object.values(m.uniforms || {})) if (u?.value?.isTexture) k.add(u.value); } });
  const L = [...k].filter(t => t.image && !t.isRenderTargetTexture); return () => { const t = L.pop(); if (t) R.initTexture(t); return L.length; };
};
/** Telefonen kan ta tillbaka grafiken, till exempel när man byter app. Oftast får man den strax igen, och då fortsätter spelet där det var. Annars laddas banan om i stället för att skärmen förblir svart. */
export const vaktaGrafik = (R, laddaOm) => {
  let t = 0; const d = R.domElement, sen = () => { try { return Date.now() - (+sessionStorage.getItem('alma3d-omladdad') || 0) > 20000; } catch { return true; } };
  const prova = () => { clearTimeout(t); t = 0; if (!R.getContext().isContextLost() || document.hidden) return; t = setTimeout(() => { if (!R.getContext().isContextLost() || document.hidden || !sen()) return; try { sessionStorage.setItem('alma3d-omladdad', String(Date.now())); } catch { /* låst lagring */ } laddaOm(); }, 2500); };
  d.addEventListener('webglcontextlost', prova); d.addEventListener('webglcontextrestored', prova); document.addEventListener('visibilitychange', prova);
  return () => R.getContext().isContextLost();
};
