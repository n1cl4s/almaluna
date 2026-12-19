// Ljus, dis och material: en gemensam målad sagostil för hela världen.
import * as THREE from 'three';
export const SOL = new THREE.Vector3(-.66, .56, .42).normalize();
export const U = { tid: { value: 0 }, spelare: { value: new THREE.Vector3() }, brus: { value: null } };
const v3 = v => `vec3(${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)})`;
// Dis: blålila långt bort, guld mot solen, och allt löses upp i molnhavet nedåt
const C = THREE.ShaderChunk;
C.fog_pars_vertex = `#ifdef USE_FOG\n varying vec3 vFogW;\n#endif`;
C.fog_vertex = `#ifdef USE_FOG\n vFogW = cameraPosition + mvPosition.xyz * mat3(viewMatrix);\n#endif`;
C.fog_pars_fragment = `#ifdef USE_FOG\n uniform vec3 fogColor; varying vec3 vFogW;\n #ifdef FOG_EXP2\n uniform float fogDensity;\n #else\n uniform float fogNear; uniform float fogFar;\n #endif
 vec3 disfarg(vec3 d) { float s = max(dot(d, ${v3(SOL)}), 0.0); return mix(fogColor, vec3(1.0, 0.78, 0.5), pow(s, 5.0) * 0.75); }\n#endif`;
C.fog_fragment = `#ifdef USE_FOG\n { vec3 fd = vFogW - cameraPosition; float fl = length(fd); float ff = 1.0 - exp(-fogDensity * fogDensity * fl * fl); ff = max(ff, smoothstep(-12.0, -44.0, vFogW.y) * 0.85); gl_FragColor.rgb = mix(gl_FragColor.rgb, disfarg(fd / fl), min(ff, 0.94)); if (!(dot(gl_FragColor.rgb, vec3(1.0)) < 60.0)) gl_FragColor.rgb = vec3(FELF); gl_FragColor.a = clamp(gl_FragColor.a, 0.0, 1.0); }\n#endif`.replace("vec3(FELF)", "fogColor * 0.5");

// Kantljus, mossa, vind, brus i färgen. o: {kant, mossa, vind, brus, vag, blad}
export function ljusa(m, o = {}) {
  const key = JSON.stringify({ ...o, vag: !!o.vag }); m.customProgramCacheKey = () => key;
  m.onBeforeCompile = s => {
    s.uniforms.tid = U.tid; s.uniforms.spelare = U.spelare; s.uniforms.brusT = U.brus; if (o.vag) s.uniforms.vag = o.vag;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float tid; uniform vec3 spelare; ${o.vag ? 'attribute float har; uniform vec3 vag;' : ''} ${o.gras ? 'varying float vGh;' : ''}`);
    if (o.vag) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += vag * har * har;`);
    if (o.vind) s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `vec4 wp0 = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n wp0 = instanceMatrix * wp0;\n#endif\n wp0 = modelMatrix * wp0;
      { float a = ${o.vind.toFixed(3)} * ${o.gras ? 'position.y * position.y' : 'uv2v()'}; float w = sin(tid * 1.7 + wp0.x * 0.22 + wp0.z * 0.17) + 0.5 * sin(tid * 3.9 + wp0.x * 0.9 - wp0.z * 0.7); wp0.x += w * a; wp0.z += w * a * 0.5;
      ${o.gras ? `vGh = position.y; vec2 d = wp0.xz - spelare.xz; float l = length(d); float tr = smoothstep(1.15, 0.2, l) * step(abs(wp0.y - spelare.y), 1.4) * position.y; wp0.xz += d / max(l, 0.05) * tr * 0.5; wp0.y -= tr * 0.22;
        float ld = distance(wp0.xz, cameraPosition.xz); wp0.y -= position.y * smoothstep(${o.gras.toFixed(1)}, ${(o.gras * 1.35).toFixed(1)}, ld) * 0.6;` : ''} }
      vec4 mvPosition = viewMatrix * wp0; gl_Position = projectionMatrix * mvPosition;`).replace('uv2v()', 'smoothstep(0.0, 1.0, position.y * 0.16) * (0.6 + 0.4 * sin(tid * 5.0 + position.x * 3.0 + position.z * 4.0))');
    let f = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D brusT; uniform float tid; uniform vec3 spelare; ${o.gras ? 'varying float vGh;' : ''}`);
    if (o.blad || o.titta) f = f.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n { vec3 a = vFogW - cameraPosition, b = spelare + vec3(0.0, 1.1, 0.0) - cameraPosition; float t = dot(a, b) / dot(b, b); float r = length(a - b * t); float s = step(t, 0.93) * smoothstep(2.6, 1.2, r) + smoothstep(2.6, 1.2, length(a)); if (s > fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 0.98 + 0.02) discard; }`);
    if (o.blad) f = f.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);');
    if (o.gras) f = f.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= 0.62 + 0.62 * min(vGh * 1.5, 1.0);');
    if (o.brus) f = f.replace('#include <color_fragment>', `#include <color_fragment>\n { float b1 = texture2D(brusT, vFogW.xz * 0.045 + vFogW.y * 0.03).r, b2 = texture2D(brusT, vFogW.zx * 0.21 + vFogW.y * 0.17).g; diffuseColor.rgb *= 1.0 + (b1 - 0.5) * ${(o.brus * .9).toFixed(2)} + (b2 - 0.5) * ${o.brus.toFixed(2)}; }`);
    if (o.mossa) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n { vec3 wn = normalize((vec4(normal, 0.0) * viewMatrix).xyz); float b = texture2D(brusT, vFogW.xz * 0.12).r; float ms = smoothstep(0.45, 0.8, wn.y + (b - 0.5) * 0.7); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.13, 0.27, 0.05), vec3(0.30, 0.46, 0.09), b), ms * ${o.mossa.toFixed(2)}); }`);
    if (o.kant) f = f.replace('#include <opaque_fragment>', `{ vec3 vd = normalize(vViewPosition); float r = pow(1.0 - clamp(dot(normal, vd), 0.0, 1.0), 2.6); vec3 wn = normalize((vec4(normal, 0.0) * viewMatrix).xyz); float so = clamp(dot(wn, ${v3(SOL)}) * 0.6 + 0.5, 0.0, 1.0); outgoingLight += mix(vec3(0.42, 0.55, 1.0), vec3(1.0, 0.8, 0.5), so) * r * so * ${o.kant.toFixed(2)} * (0.25 + diffuseColor.rgb); }\n#include <opaque_fragment>`);
    if (o.genom) f = f.replace('#include <opaque_fragment>', `{ vec3 vd = normalize(vFogW - cameraPosition); float g = pow(max(dot(vd, ${v3(SOL)}), 0.0), 3.0); outgoingLight += diffuseColor.rgb * vec3(1.1, 0.95, 0.4) * g * ${o.genom.toFixed(2)}; }\n#include <opaque_fragment>`);
    s.fragmentShader = f;
  };
  return m;
}
export const lam = (o = {}, p = {}) => ljusa(new THREE.MeshLambertMaterial({ vertexColors: true, ...p }), o);
// målade mönster
export const duk = (w, h, rita, rep = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; rita(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
export const slump = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const brus = (x, y, per = 0) => { const X = Math.floor(x), Y = Math.floor(y), s = t => t * t * (3 - 2 * t), u = s(x - X), v = s(y - Y), w = q => per ? ((q % per) + per) % per : q, a = h2(w(X), w(Y)), b = h2(w(X + 1), w(Y)), c = h2(w(X), w(Y + 1)), d = h2(w(X + 1), w(Y + 1)); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; };
export const fbm = (x, y, n = 4, per = 0) => { let a = .5, s = 0, t = 0; for (let i = 0; i < n; i++) { s += a * brus(x, y, per); t += a; x *= 2; y *= 2; per *= 2; a *= .5; } return s / t; };
export function brusTextur() {
  const N = 128, d = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = (y * N + x) * 4; d[k] = fbm(x / 16, y / 16, 4, 8) * 255; d[k + 1] = fbm(x / 8 + 9, y / 8, 4, 16) * 255; d[k + 2] = fbm(x / 32, y / 32 + 5, 3, 4) * 255; d[k + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; U.brus.value = t; return t;
}
