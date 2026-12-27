// Grafikkortet gör klart shaders, bilder och former först när något ritas för första gången. Händer det mitt i spelet hackar det till.
// Därför görs allt klart i förväg: hela banan bakom startbilden, och nästa bana lite i taget medan resultatet visas.
import * as T from 'three';
// Skuggorna delar på ett enda material i three.js, och det får en egen shader för varje blandning av sida, bild och flera-av-samma.
// Vilken blandning som kommer beror på vad som råkar ritas efter vartannat. Därför ritas alla blandningar en gång här, som osynliga smulor.
const skuggSmulor = () => {
  const g = new T.Group(), M = [], G = new T.PlaneGeometry(.001, .001), bild = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); bild.needsUpdate = true;
  const flera = (m, farg) => { const o = new T.InstancedMesh(G, m, 1); o.setMatrixAt(0, new T.Matrix4()); if (farg) o.setColorAt(0, new T.Color()); return o; };
  for (const side of [T.FrontSide, T.BackSide, T.DoubleSide]) for (const map of [null, bild]) { const m = new T.MeshBasicMaterial({ side, map, colorWrite: false, depthWrite: false }); M.push(m); for (const o of [new T.Mesh(G, m), flera(m, false), flera(m, true), new T.Mesh(G, m)]) { o.castShadow = true; g.add(o); } }
  // de syns bara medan skuggan ritas: den första tänder resten och den sista släcker dem, så att inga vanliga shaders byggs för dem
  const C = g.children, tand = v => { for (let i = 1; i < C.length; i++) C[i].visible = v; }; tand(false); C[0].onBeforeShadow = () => tand(true); C.at(-1).onAfterShadow = () => tand(false); for (const o of C) o.frustumCulled = false;
  return { g, bort() { g.removeFromParent(); for (const o of g.children) o.dispose?.(); for (const q of [...M, G, bild]) q.dispose(); } };
};
/** Genomskinliga saker som syns från båda håll ritar three.js i två omgångar och bygger då om materialet varje bild. För platta nät och tyg räcker en. */
export const enOmgang = scen => scen.traverse(o => { for (const m of [o.material].flat()) if (m?.transparent && m.side === 2 && (m.alphaTest > 0 || /Plane|Circle|Shape|Ring/.test(o.geometry?.type || ''))) m.forceSinglePass = true; });
/** Ritar hela banan en gång, även det som är dolt eller utanför bilden. rita() är spelets vanliga bild. */
export const varmBanan = (R, scen, cam, film, rita) => {
  const om = [], smulor = skuggSmulor(); enOmgang(scen); film?.kompilera(scen) ?? R.compile(scen, cam);
  const ga = (o, syns) => { const s = syns && o.visible; if (o.isLight) { if (o.visible !== s) { om.push([o, 'visible', o.visible]); o.visible = s; } } /* antalet lampor styr shadern, så en släckt lampa ska förbli släckt */ else { if (!o.visible) { om.push([o, 'visible', false]); o.visible = true; } if (o.material && o.frustumCulled) { om.push([o, 'frustumCulled', true]); o.frustumCulled = false; } } for (const b of o.children) ga(b, s); };
  for (const o of scen.children) ga(o, true);
  scen.add(smulor.g); R.shadowMap.needsUpdate = true; try { rita(); } finally { for (const [o, k, v] of om) o[k] = v; smulor.bort(); R.shadowMap.needsUpdate = true; }
};
/** Skuggan av det som har hål i sig (löv, nät) får ett eget material per föremål, och det görs först när skuggan ritas. Här ritas de en gång som osynliga smulor med ett eget litet ljus, så att nästa bana är klar innan den syns. */
export const varmSkuggor = (R, rot) => {
  const s = new T.Scene(), G = new T.PlaneGeometry(.001, .001), sedda = new Set(), L = [], c = new T.PerspectiveCamera(), l = new T.DirectionalLight();
  rot.traverse(o => { if (!o.isMesh || !o.castShadow || o.isSkinnedMesh || o.customDepthMaterial) return; for (const m of [o.material].flat()) { const k = m.uuid + !!o.isInstancedMesh + !!o.instanceColor; if (!(m.alphaTest > 0) || sedda.has(k)) continue; sedda.add(k); const q = o.isInstancedMesh ? new T.InstancedMesh(G, m, 1) : new T.Mesh(G, m); if (o.isInstancedMesh) { q.setMatrixAt(0, new T.Matrix4()); if (o.instanceColor) q.setColorAt(0, new T.Color()); } q.castShadow = true; q.frustumCulled = false; L.push(q); } });
  if (!L.length) return; const forst = new T.Mesh(G, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })), sist = forst.clone(), tand = v => { for (const q of L) q.visible = v; };
  for (const q of [forst, sist]) { q.castShadow = true; q.frustumCulled = false; } tand(false); forst.onBeforeShadow = () => tand(true); sist.onAfterShadow = () => tand(false); s.add(forst, ...L, sist);
  l.castShadow = true; l.shadow.mapSize.setScalar(16); s.add(l); const yta = new T.WebGLRenderTarget(1, 1), fore = R.getRenderTarget(); R.shadowMap.needsUpdate = true;
  try { R.setRenderTarget(yta); R.render(s, c); } finally { R.setRenderTarget(fore); R.shadowMap.needsUpdate = true; for (const q of L) q.dispose?.(); l.shadow.map?.dispose(); l.dispose(); yta.dispose(); forst.material.dispose(); G.dispose(); }
};
/** Gör klart de lättare bilderna också. Räcker inte takten byter spelet till dem mitt i en bana, och då får inga nya shaders behöva byggas.
 *  byt(niva) byter bild. Shaders som bara den lättare bilden använder hålls kvar (usedTimes), annars slänger three.js dem när vi byter tillbaka. */
export const varmLattare = (R, nivaer, nu, byt, rita) => {
  if (!nivaer.length) return; const halls = new Set(), hall = () => { for (const p of R.info.programs) if (!halls.has(p)) { halls.add(p); p.usedTimes++; } };
  hall(); for (const n of nivaer) { byt(n); R.shadowMap.needsUpdate = true; rita(); hall(); } byt(nu); R.shadowMap.needsUpdate = true; rita();
  for (const p of halls) if (p.usedTimes > 1) p.usedTimes--;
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
