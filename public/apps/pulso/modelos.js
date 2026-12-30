// Geometría: fichas con relieve, dados de hueso con hoyuelos, mesa de nogal con
// moldura tallada, cubo de cobre martillado y el claustro alrededor.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MAT, rep, fbm, ruido, semilla, texLienzo } from './texturas.js';
import { cara, dorso, GR, TONO, tonoDe, figura, FT } from './fichas.js';
import P from './motor.js';

const V3 = THREE.Vector3, PI = Math.PI;
export const reloj = { value: 0 }, pulsoU = { value: 0 }; // uniformes compartidos
export const v3 = (x, y, z) => new V3(x, y, z);
export function malla(g, m, x = 0, y = 0, z = 0, sombra = 3) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = !!(sombra & 1); o.receiveShadow = !!(sombra & 2); return o; }
// Normales suaves aunque la malla tenga vértices repetidos en las costuras.
export function suavizar(g) {
  const p = g.attributes.position, ix = g.index, m = new Map(), key = i => `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`, ks = [], a = new V3(), b = new V3(), c = new V3();
  for (let i = 0; i < p.count; i++) { ks[i] = key(i); if (!m.has(ks[i])) m.set(ks[i], new V3()); }
  const n = ix ? ix.count : p.count, I = i => ix ? ix.getX(i) : i;
  for (let i = 0; i < n; i += 3) { const x = I(i), y = I(i + 1), z = I(i + 2); a.fromBufferAttribute(p, x); b.fromBufferAttribute(p, y).sub(a); c.fromBufferAttribute(p, z).sub(a); b.cross(c); m.get(ks[x]).add(b); m.get(ks[y]).add(b); m.get(ks[z]).add(b); }
  const N = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { a.copy(m.get(ks[i])).normalize(); N[i * 3] = a.x; N[i * 3 + 1] = a.y; N[i * 3 + 2] = a.z; }
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g;
}
export function deformar(g, fn) { const p = g.attributes.position, v = new V3(), uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v, uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0); p.setXYZ(i, v.x, v.y, v.z); } return suavizar(g); }
function uvEscala(g, x, y) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * x, u.getY(i) * y); return g; }
const torno = (pts, seg = 48, fn) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg); return fn ? deformar(g, fn) : suavizar(g); };
// Perfil suave a partir de puntos de control.
const curva = (pts, n = 40) => new THREE.SplineCurve(pts.map(p => new THREE.Vector2(p[0], p[1]))).getPoints(n).map(p => [Math.max(0, p.x), p.y]);

// Barrido de un perfil por un rectángulo redondeado. perfil: [[fuera, alto], ...]
export function barrido(hw, hd, r, perfil, porU, talla, uvu = 1, uvv = 1) {
  const L = 4 * (hw + hd - 2 * r) + 2 * PI * r, n = Math.round(L * porU), m = perfil.length, pos = [], uv = [], ix = [];
  const seg = [[hw - r, -hd, -1, 0, 2 * (hw - r)], 0]; void seg;
  const pt = s => { // punto y normal a lo largo del borde
    const w = 2 * (hw - r), d = 2 * (hd - r), q = PI * r / 2; let t = s;
    const lados = [[-(hw - r), -hd, 1, 0, 0, -1, w], [hw, -(hd - r), 0, 1, 1, 0, d], [hw - r, hd, -1, 0, 0, 1, w], [-hw, hd - r, 0, -1, -1, 0, d]], es = [[hw - r, -(hd - r), -PI / 2], [hw - r, hd - r, 0], [-(hw - r), hd - r, PI / 2], [-(hw - r), -(hd - r), PI]];
    for (let i = 0; i < 4; i++) { const l = lados[i]; if (t <= l[6]) return [l[0] + l[2] * t, l[1] + l[3] * t, l[4], l[5]]; t -= l[6]; if (t <= q) { const a = es[i][2] + t / r, c = Math.cos(a), z = Math.sin(a); return [es[i][0] + c * r, es[i][1] + z * r, c, z]; } t -= q; }
    return [-(hw - r), -hd, 0, -1];
  };
  let larg = 0; const lv = perfil.map((p, i) => i ? (larg += Math.hypot(p[0] - perfil[i - 1][0], p[1] - perfil[i - 1][1])) : 0);
  for (let i = 0; i <= n; i++) { const s = i / n * L, [x, z, nx, nz] = pt(Math.min(s, L - 1e-6)); for (let j = 0; j < m; j++) { const e = talla ? talla(s, j / (m - 1), L) : 0, a = perfil[Math.max(0, j - 1)], b = perfil[Math.min(m - 1, j + 1)], dx = b[0] - a[0], dy = b[1] - a[1], k = Math.hypot(dx, dy) || 1; const o = perfil[j][0] - dy / k * e, y = perfil[j][1] + dx / k * e; pos.push(x + nx * o, y, z + nz * o); uv.push(s * uvu, lv[j] * uvv); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return suavizar(g);
}
const tubo = (cx, cy, r, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = PI - i / n * PI * 2 * 0.999; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const cordon = (hw, hd, r, o, y, rad) => { const lob = 0.42 / rad; return barrido(hw, hd, r, tubo(o, y, rad, 16), Math.min(44, lob * 9), (s, t, L) => { const k = Math.round(L * lob) * PI / L; return Math.sqrt(Math.abs(Math.sin(s * k + t * PI))) * rad * 0.34 - rad * 0.14; }, 0.12, 0.3); };

// ---------------------------------------------------------------- fichas
export const Q = { n: 512, relieve: 56 };
let geoCuerpo, geoMarco, geoGema, dorsoTex;
function cuadrado(s, r, hueco) {
  const c = hueco ? new THREE.Path() : new THREE.Shape(); c.moveTo(-s + r, -s); c.lineTo(s - r, -s); c.absarc(s - r, -s + r, r, -PI / 2, 0); c.lineTo(s, s - r); c.absarc(s - r, s - r, r, 0, PI / 2); c.lineTo(-s + r, s); c.absarc(-s + r, s - r, r, PI / 2, PI); c.lineTo(-s, -s + r); c.absarc(-s + r, -s + r, r, PI, PI * 1.5); return c;
}
function prepFichas() {
  const a = new THREE.ExtrudeGeometry(cuadrado(0.93, 0.15), { depth: 0.12, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 5, curveSegments: 10 }); a.rotateX(-PI / 2); a.translate(0, -0.06, 0); geoCuerpo = a;
  const s = cuadrado(0.955, 0.17); s.holes.push(cuadrado(0.865, 0.1, 1));
  const f = y => { const b = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.032, bevelSegments: 6, curveSegments: 12 }); b.rotateX(-PI / 2); b.translate(0, y, 0); return b; };
  geoMarco = mergeGeometries([f(0.105), f(-0.14)]);
  geoGema = new THREE.OctahedronGeometry(0.085, 1);
}
function inyectar(m, u) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vL;uniform float uDis,uGlow,uT,uFoil;uniform vec3 uCol,uEdge;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <map_fragment>', `
#ifdef USE_MAP
diffuseColor*=texture2D(map,vMapUv,-.7);
#endif
float dn=0.;if(uDis>0.){dn=n3(vL*4.5)*.65+n3(vL*13.)*.35;if(dn<uDis*1.15-.05)discard;}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if(uDis>0.){float e=1.-smoothstep(0.,.11,dn-(uDis*1.15-.05));totalEmissiveRadiance+=uEdge*e*5.;}
float rr=max(abs(vL.x),abs(vL.z));
totalEmissiveRadiance+=uCol*uGlow*(.35*smoothstep(.72,1.,rr)+.9*pow(max(0.,1.-abs(fract(uT*.7)*1.5-length(vL.xz))*7.),2.));
if(uFoil>0.){float b=pow(max(0.,1.-abs(fract(uT*.13+vL.x*.12+vL.z*.2)-.5)*9.),3.);totalEmissiveRadiance+=uFoil*b*.22*(.6+.4*cos(6.28*(vec3(0.,.33,.67)+vL.x*.7+uT*.2)));}`);
  }; m.customProgramCacheKey = () => 'ficha'; return m;
}
export function crearFicha(cid) {
  if (!geoCuerpo) prepFichas(); dorsoTex ??= dorso(Q.n);
  const c = P.card(cid), gr = GR[c.g], t = cara(cid, Q.n), col = new THREE.Color(TONO[tonoDe(c)]), g = new THREE.Group();
  const u = { uDis: { value: 0 }, uGlow: { value: 0 }, uT: reloj, uCol: { value: col }, uEdge: { value: new THREE.Color('#ff7a20') }, uFoil: { value: c.g === 'tormenta' || c.g === 'Canto' ? 1 : c.g === 'torre' ? 0.6 : c.sil ? 0.5 : 0 } };
  const PM = o => inyectar(new THREE.MeshPhysicalMaterial(o), u), b = k => { const { map, normalMap, aoMap, roughnessMap, metalnessMap } = MAT[k]; return { map, normalMap, aoMap, roughnessMap, metalnessMap, roughness: 1, metalness: 1 }; };
  const metal = MAT[gr.m]._c && { barro: 0, hueso: 0, vidrio: 0.1, cristal: 0.15, canto: 0.65, oscuro: 0.25 }[gr.m], ru = { barro: 0.85, hueso: 0.42, vidrio: 0.14, cristal: 0.16, canto: 0.24, oscuro: 0.12 }[gr.m];
  const mc = PM({ map: t.map, normalMap: t.normalMap, emissiveMap: t.emissiveMap, emissive: '#fff', emissiveIntensity: t.arte ? 0.3 : c.g === 'lámpara' || c.g === 'taller' ? 0.08 : 0.26, metalness: metal, ...gr.phys, roughness: ru, ...(t.arte ? { metalness: 0, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4, iridescence: 0, envMapIntensity: 0.7 } : {}) });
  const N = Q.relieve, gf = new THREE.PlaneGeometry(1.76, 1.76, N, N); gf.rotateX(-PI / 2);
  { const p = gf.attributes.position, uv = gf.attributes.uv, h = t.hs, n = t.n; for (let i = 0; i < p.count; i++) { const v = 1 - uv.getY(i); uv.setY(i, v); const x = Math.min(n - 2, Math.max(1, uv.getX(i) * n | 0)), y = Math.min(n - 2, Math.max(1, v * n | 0)); p.setY(i, 0.15 + (h[y * n + x] - 0.62) * 0.06); } }
  const fc = malla(gf, mc);
  const gd = new THREE.PlaneGeometry(1.76, 1.76); gd.rotateX(PI / 2); { const uv = gd.attributes.uv; void uv; }
  const fd = malla(gd, PM({ ...dorsoTex, emissive: '#ffcf80', emissiveIntensity: 0.25, roughness: 0.5, metalness: 0.15, clearcoat: 0.4 }), 0, -0.118, 0, 0);
  const cu = malla(geoCuerpo, PM({ ...b(gr.m), ...gr.phys })), ma = malla(geoMarco, PM({ ...b(gr.borde), ...(gr.borde === 'laton' ? {} : gr.phys), ...(gr.borde === 'barro' ? { color: '#cfb49c' } : {}) }));
  g.add(cu, ma, fc, fd);
  const peso = P.GRADOS[c.g].peso, esq = peso < 2 ? [] : peso === 2 ? [[1, -1], [-1, 1]] : [[1, 1], [-1, 1], [1, -1], [-1, -1]];
  if (esq.length) { const gg = mergeGeometries(esq.flatMap(([x, z]) => { const q = geoGema.clone(); q.scale(1, 0.75, 1); q.translate(x * 0.86, 0.165, z * 0.86); return [q]; })); g.add(malla(gg, PM({ color: col, emissive: col, emissiveIntensity: 0.12, roughness: 0.2, metalness: 0, clearcoat: 1 }), 0, 0, 0, 1)); }
  g.userData = { u, cid, caraMat: mc, cristal: peso >= 3 };
  return g;
}
// Boca abajo todas las fichas del rival son iguales: ni borde ni gemas delatan el grado.
let tapaCuerpo, tapaMarco;
export function tapar(g, si) {
  const U = g.userData; if (!!U.tapada === si) return; U.tapada = si; tapaCuerpo ??= rep('nogal', 1, 1); tapaMarco ??= rep('laton', 1, 1); const [cu, ma, , , ge] = g.children;
  if (si) { U.orig = [cu.material, ma.material]; cu.material = tapaCuerpo; ma.material = tapaMarco; } else [cu.material, ma.material] = U.orig; if (ge) ge.visible = !si;
}
export function soltarFicha(g) { tapar(g, false); g.children.forEach(m => { m.material.dispose(); if (m.geometry !== geoCuerpo && m.geometry !== geoMarco) m.geometry.dispose(); }); }

// ---------------------------------------------------------------- dados
const HOYOS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
export const CARAS = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] };
export function crearDado(turbio, seg = 34) {
  const g = new THREE.BoxGeometry(1, 1, 1, seg, seg, seg), p = g.attributes.position, v = new V3(), q = new V3(), R = 0.17, I = 0.5 - R, C = new Float32Array(p.count * 3), cT = turbio ? [0.05, 0.03, 0.09] : [0.1, 0.05, 0.03];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const cara_ = Object.keys(CARAS).find(k => { const c = CARAS[k]; return v.x * c[0] + v.y * c[1] + v.z * c[2] > 0.4999; }), n = CARAS[cara_], [a, b] = n[0] ? [v.y, v.z] : n[1] ? [v.x, v.z] : [v.x, v.y];
    q.set(Math.min(I, Math.max(-I, v.x)), Math.min(I, Math.max(-I, v.y)), Math.min(I, Math.max(-I, v.z))); v.sub(q).normalize().multiplyScalar(R).add(q);
    let hondo = 0; for (const [x, y] of HOYOS[cara_]) { const d = Math.hypot(a - x * 0.23, b - y * 0.23) / 0.088; if (d < 1) hondo = Math.sqrt(1 - d * d); }
    const de = (fbm(v.x * 3 + 5, v.y * 3 + v.z * 3 + 5, 64, 3, 7) - 0.5) * 0.012; v.x -= n[0] * (hondo * 0.062 + de); v.y -= n[1] * (hondo * 0.062 + de); v.z -= n[2] * (hondo * 0.062 + de);
    p.setXYZ(i, v.x, v.y, v.z); const k = hondo > 0.12 ? 1 : 0; for (let j = 0; j < 3; j++) C[i * 3 + j] = k ? cT[j] : 1;
  }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); suavizar(g);
  const h = MAT.hueso, m = new THREE.MeshPhysicalMaterial({ map: h.map, normalMap: h.normalMap, normalScale: new THREE.Vector2(0.6, 0.6), roughness: turbio ? 0.28 : 0.4, clearcoat: turbio ? 0.8 : 0.45, clearcoatRoughness: 0.25, vertexColors: true, color: turbio ? '#7d7a8c' : '#fff3dc', emissive: turbio ? '#6a4cff' : '#ffb45c', emissiveIntensity: 0 });
  const d = malla(g, m); d.scale.setScalar(0.98); return d;
}

// ---------------------------------------------------------------- mesa
function trenza(s, v, L) { // relieve de lacería para la moldura
  const k = Math.round(L / 1.5) * 2 * PI / L, c = (v - 0.5) * 2.7, g = (a, w) => Math.sqrt(Math.max(0, 1 - ((c - Math.sin(s * k + a) * 0.62) / w) ** 2)), w = 0.3; let h = 0;
  for (const a of [0, PI]) { const sobre = Math.cos(s * k * 1 + a) > 0 ? 1 : 0.62; h = Math.max(h, g(a, w) * sobre); }
  const f = (s * k / PI + 0.5) % 1 - 0.5; h = Math.max(h, Math.sqrt(Math.max(0, 1 - (f * 5) ** 2 - (c * 3.4) ** 2)) * 0.8); return h;
}
export function anilloRect(hw, hd, r, y, m) { const g = barrido(hw, hd, r, curva([[-0.09, 0], [-0.08, 0.05], [0, 0.085], [0.08, 0.05], [0.09, 0]], 14), 12, null, 0.12, 0.3); return malla(g, m, 0, y, 0); }
function bordado(L, W, D) { // dibujo del tapete: nervaduras del Templo y huecos
  const pxu = Math.min(120, 2048 / Math.max(W, D)), w = Math.round(W * pxu), h = Math.round(D * pxu), cv = document.createElement('canvas'), em = document.createElement('canvas'); cv.width = em.width = w; cv.height = em.height = h;
  const g = cv.getContext('2d'), e = em.getContext('2d'), f = document.createElement('canvas'), b = MAT.fieltro; f.width = f.height = b._n; f.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b._c), b._n, b._n), 0, 0);
  g.scale(pxu, pxu); e.scale(pxu, pxu); g.translate(W / 2, D / 2); e.translate(W / 2, D / 2);
  for (let x = -W / 2; x < W / 2; x += 3) for (let z = -D / 2; z < D / 2; z += 3) g.drawImage(f, x, z, 3.01, 3.01);
  let r = g.createRadialGradient(0, L.regla[1], 1, 0, L.regla[1], Math.max(W, D) * 0.62); r.addColorStop(0, 'rgba(255,240,190,.1)'); r.addColorStop(0.5, 'rgba(0,20,12,.12)'); r.addColorStop(1, 'rgba(0,8,6,.62)'); g.fillStyle = r; g.fillRect(-W / 2, -D / 2, W, D);
  const hilo = (fn, a = 1, w0 = 0.055) => { for (const [q, c, lw] of [[g, 'rgba(0,10,6,.5)', w0 * 2.4], [g, '#8d6a30', w0 * 1.25], [g, '#e3bd74', w0 * 0.6], [e, '#ffd691', w0 * 0.8]]) { q.globalAlpha = a; q.strokeStyle = c; q.lineWidth = lw; q.lineCap = 'round'; q.beginPath(); fn(q); q.stroke(); q.globalAlpha = 1; } };
  const cz = L.regla[1];
  // abanicos de nervadura en las esquinas y filete interior
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * (W / 2 - 0.32), z = sz * (D / 2 - 0.32), a0 = Math.atan2(-sz, -sx) - PI / 4; for (const R of [1.5, 1.72, 2.5]) hilo(q => q.arc(x, z, R, a0, a0 + PI / 2), 0.75, 0.045); hilo(q => { for (let i = 1; i < 6; i++) { const a = a0 + i * PI / 12; q.moveTo(x + Math.cos(a) * 1.72, z + Math.sin(a) * 1.72); q.lineTo(x + Math.cos(a) * 2.5, z + Math.sin(a) * 2.5); } }, 0.6, 0.04); }
  hilo(q => q.roundRect(-W / 2 + 0.52, -D / 2 + 0.52, W - 1.04, D - 1.04, 0.55), 0.45, 0.03);
  // hornacinas de las dos fichas
  for (const [x, z] of [L.ficha0, L.ficha1]) { hilo(q => q.roundRect(x - 1.42, z - 1.42, 2.84, 2.84, 0.3), 0.9, 0.05); hilo(q => { for (const a of [0, 1, 2, 3]) { const c = Math.cos(a * PI / 2 + PI / 4), s = Math.sin(a * PI / 2 + PI / 4); q.moveTo(x + c * 1.94, z + s * 1.94); q.arc(x + c * 1.78, z + s * 1.78, 0.16, 0, 7); } }, 1, 0.045); g.fillStyle = 'rgba(0,14,9,.45)'; g.beginPath(); g.roundRect(x - 1.16, z - 1.16, 2.32, 2.32, 0.2); g.fill(); }
  // círculos de montones, bote y dados
  for (const [k, R] of [['monton0', 1], ['monton1', 1], ['bote', 1.6], ['cuna', 1.55]]) { const [x, z] = L[k]; for (const q of [R, R + 0.14]) hilo(c => c.arc(x, z, q, 0, 7), 0.8, 0.04); hilo(c => { for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; c.moveTo(x + Math.cos(a) * (R + 0.14), z + Math.sin(a) * (R + 0.14)); c.lineTo(x + Math.cos(a) * (R + 0.28), z + Math.sin(a) * (R + 0.28)); } }, 0.7, 0.05); }
  hilo(q => q.roundRect(-W / 2 + 0.32, -D / 2 + 0.32, W - 0.64, D - 0.64, 0.7), 0.9, 0.05);
  // oclusión horneada junto al borde y bajo los objetos
  const som = (x, z, R, a) => { const q = g.createRadialGradient(x, z, R * 0.55, x, z, R * 1.35); q.addColorStop(0, `rgba(0,6,4,${a})`); q.addColorStop(1, 'rgba(0,6,4,0)'); g.fillStyle = q; g.fillRect(x - R * 1.4, z - R * 1.4, R * 2.8, R * 2.8); };
  som(...L.bote, 1.5, 0.75); for (const j of L.adornos) som(j[1], j[2], 1.25 * j[3], 0.7);
  for (const [x0, y0, x1, y1] of [[-W / 2, 0, -W / 2 + 1, 0], [W / 2, 0, W / 2 - 1, 0], [0, -D / 2, 0, -D / 2 + 1], [0, D / 2, 0, D / 2 - 1]]) { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, 'rgba(0,5,3,.8)'); q.addColorStop(0.4, 'rgba(0,5,3,.25)'); q.addColorStop(1, 'rgba(0,5,3,0)'); g.fillStyle = q; g.fillRect(-W / 2, -D / 2, W, D); }
  const mt = texLienzo(cv), et = texLienzo(em); return { mt, et };
}
export function crearMesa(L) {
  const G = new THREE.Group(), { W, D } = L, hw = W / 2, hd = D / 2, { mt, et } = bordado(L, W, D), nog = rep('nogal', 1, 1), lat = rep('laton', 1, 1), nrm = MAT.fieltro.normalMap.clone(); nrm.repeat.set(W / 3, D / 3); nrm.needsUpdate = true;
  const mf = new THREE.MeshPhysicalMaterial({ map: mt, normalMap: nrm, emissiveMap: et, emissive: '#ffcf8a', emissiveIntensity: 1, roughness: 0.96, sheen: 0.7, sheenColor: new THREE.Color('#5fa884'), sheenRoughness: 0.6 });
  mf.onBeforeCompile = s => { s.uniforms.uT = reloj; s.uniforms.uP = pulsoU; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position.xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;uniform float uT,uP;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nfloat dd=length(vQ-vec2(0.,${L.regla[1].toFixed(2)}));totalEmissiveRadiance*=.1+.35*pow(.5+.5*sin(dd*.9-uT*1.3),6.)+uP*1.6*pow(max(0.,1.-abs(dd-fract(1.-uP)*14.)*.22),2.)+uP*.25;`); };
  const f = new THREE.PlaneGeometry(W, D, Math.round(W * 9), Math.round(D * 9)); f.rotateX(-PI / 2); deformar(f, v => { v.y = (fbm(v.x * 0.5 + 40, v.z * 0.5 + 40, 256, 3, 3) - 0.5) * 0.05 + (ruido(v.x * 4 + 90, v.z * 4 + 90, 256, 5) - 0.5) * 0.008; }); G.add(malla(f, mf, 0, 0, 0, 2));
  // cordón de latón, moldura tallada, segundo cordón y faldón
  G.add(malla(cordon(hw, hd, 0.7, 0.06, 0.16, 0.13), lat));
  const pr = [...curva([[0.16, 0.05], [0.2, 0.3], [0.34, 0.42], [0.5, 0.4]], 8), ...Array.from({ length: 22 }, (_, i) => [0.52 + i * 0.047, 0.4 + Math.sin(i / 21 * PI) * 0.05]), ...curva([[1.55, 0.4], [1.72, 0.44], [1.86, 0.3], [1.84, 0.05], [1.62, -0.12], [1.66, -0.5], [1.5, -0.7]], 18)];
  const tj = i => i > 0.19 && i < 0.545; G.add(malla(barrido(hw, hd, 0.7, pr, 18, (s, t, l) => tj(t) ? trenza(s, (t - 0.19) / 0.355, l) * 0.1 : 0, 0.16, 0.35), nog));
  G.add(malla(cordon(hw, hd, 0.7, 1.68, 0.42, 0.075), lat));
  // cantoneras de latón con cabujón de cristal
  const pet = torno(curva([[0, 0.3], [0.3, 0.32], [0.42, 0.2], [0.7, 0.26], [0.98, 0.2], [1.08, 0.02], [1.02, -0.2]], 40), 96, v => { const a = Math.atan2(v.z, v.x), r = Math.hypot(v.x, v.z); if (r > 0.42) { const k = 1 + Math.abs(Math.sin(a * 4)) * 0.14 - 0.07; v.x *= k; v.z *= k; v.y += Math.cos(a * 16) * 0.018 * Math.min(1, (r - 0.42) * 6); } });
  const gem = deformar(new THREE.IcosahedronGeometry(0.36, 3), v => { v.y *= 0.62; }), mg = new THREE.MeshPhysicalMaterial({ color: '#2f8a80', emissive: '#8fe0d2', emissiveIntensity: 0.9, roughness: 0.05, clearcoat: 1 }); G.userData.gemas = mg;
  for (const x of [-1, 1]) for (const z of [-1, 1]) { G.add(malla(pet, lat, x * (hw + 0.72), 0.42, z * (hd + 0.72)), malla(gem, mg, x * (hw + 0.72), 0.72, z * (hd + 0.72))); }
  // marcos de las fichas
  for (const k of ['ficha0', 'ficha1']) { const a = anilloRect(1.2, 1.2, 0.24, 0.0, lat); a.position.x = L[k][0]; a.position.z = L[k][1]; G.add(a); }
  // tablero macizo y patas torneadas
  G.add(malla(new THREE.BoxGeometry(W + 2.6, 0.5, D + 2.6), nog, 0, -0.42, 0));
  const pata = torno(curva([[0.1, -7.6], [0.75, -7.5], [0.8, -7], [0.35, -6.5], [0.5, -5.2], [0.72, -4.2], [0.4, -3.4], [0.62, -3.1], [0.4, -2.7], [0.7, -1.6], [0.85, -0.6]], 70), 40, v => { if (v.y > -5.8 && v.y < -3.6) { const a = Math.atan2(v.z, v.x) + v.y * 1.4, k = 1 + Math.sin(a * 6) * 0.07; v.x *= k; v.z *= k; } });
  for (const x of [-1, 1]) for (const z of [-1, 1]) G.add(malla(pata, nog, x * (hw + 0.4), 0, z * (hd + 0.4)));
  return G;
}
// Regla de sumas: chapa de latón con once ventanas esmaltadas.
export function crearRegla(w = 8.7) {
  const G = new THREE.Group(), lat = rep('laton', 1, 1), cv = document.createElement('canvas'), em = document.createElement('canvas'); cv.width = em.width = 1408; cv.height = em.height = 176;
  const map = texLienzo(cv), emi = texLienzo(em), d = w / 8.0;
  const pl = new THREE.PlaneGeometry(w, d); pl.rotateX(-PI / 2); G.add(malla(pl, new THREE.MeshPhysicalMaterial({ map, emissiveMap: emi, emissive: '#fff', emissiveIntensity: 1.15, roughness: 0.3, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.15 }), 0, 0.1, 0, 2));
  G.add(malla(new THREE.BoxGeometry(w, 0.1, d), lat, 0, 0.045, 0)); G.add(malla(barrido(w / 2, d / 2, 0.12, curva([[-0.04, 0.09], [0.02, 0.17], [0.12, 0.17], [0.17, 0.08], [0.2, 0]], 14), 12, null, 0.12, 0.3), lat));
  for (let i = 1; i < 11; i++) G.add(malla(new THREE.CylinderGeometry(0.022, 0.022, d, 8).rotateX(PI / 2), lat, -w / 2 + i * w / 11, 0.105, 0));
  const pi = torno(curva([[0, 0.34], [0.12, 0.3], [0.1, 0.2], [0.26, 0.14], [0.3, 0]], 20), 32); for (const s of [-1, 1]) G.add(malla(pi, lat, s * (w / 2 + 0.3), 0, 0));
  G.userData.pinta = e => {
    const g = cv.getContext('2d'), q = em.getContext('2d'); g.fillStyle = '#120c0a'; g.fillRect(0, 0, 1408, 176); q.fillStyle = '#000'; q.fillRect(0, 0, 1408, 176);
    for (let s = 2; s <= 12; s++) {
      const x = (s - 2) * 128, pos = e.claro == null || (s > e.claro && s <= e.claro + 6), act = e.suma === s; let r = g.createRadialGradient(x + 64, 88, 5, x + 64, 88, 90);
      r.addColorStop(0, act ? '#fff2c4' : pos ? '#4a3420' : '#1d1613'); r.addColorStop(1, act ? '#d08a2c' : pos ? '#22160e' : '#0f0b0a'); g.fillStyle = r; g.fillRect(x, 0, 128, 176); if (act) { q.fillStyle = 'rgba(255,170,60,.42)'; q.fillRect(x, 0, 128, 176); }
      for (const c of [g, q]) { c.font = `700 ${act ? 124 : 104}px ${FT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = act ? (c === q ? '#000' : '#2a1206') : pos ? (c === q ? '#8a6330' : '#ffdf9e') : (c === q ? '#000' : '#5d4c3e'); c.fillText(s, x + 64, 92); }
      const barra = (y, col) => { for (const c of [g, q]) { c.fillStyle = col; c.beginPath(); c.roundRect(x + 8, y, 112, 15, 6); c.fill(); } }; if (e.yo && e.yo(s)) barra(155, '#ffb938'); if (e.el && e.el(s)) barra(6, '#a88bff');
      if (e.claro != null && s === e.claro * 2) for (const c of [g, q]) { c.save(); c.translate(x + 108, 40); c.rotate(PI / 4); c.fillStyle = '#d8ccff'; c.fillRect(-7, -7, 14, 14); c.restore(); }
    }
    map.needsUpdate = emi.needsUpdate = true;
  }; return G;
}
// Bote: cubo de cobre martillado.
export function crearCubo() {
  const G = new THREE.Group(), m = rep('cobre', 4, 1, { side: THREE.DoubleSide }), l = rep('laton', 3, 1), gol = v => { const a = Math.atan2(v.z, v.x), k = 1 + (fbm(a * 5 + 30, v.y * 5 + 30, 256, 2, 9) - 0.5) * 0.035; v.x *= k; v.z *= k; };
  G.add(malla(torno([...curva([[0, 0.05], [0.9, 0.05], [1.08, 0.12], [1.2, 0.5], [1.34, 1.05]], 40), ...curva([[1.36, 1.1], [1.43, 1.12], [1.42, 1.04], [1.36, 1.02]], 10)], 72, gol), m));
  for (const [r, y] of [[1.19, 0.3], [1.33, 0.86]]) { const t = new THREE.TorusGeometry(r + 0.02, 0.045, 10, 72); t.rotateX(PI / 2); G.add(malla(t, l, 0, y, 0)); }
  { const f = new THREE.CircleGeometry(1.0, 48); f.rotateX(-PI / 2); G.add(malla(f, rep('fieltro', 0.8, 0.8, { color: '#b8a08c' }), 0, 0.13, 0, 2)); }
  const asa = new THREE.TorusGeometry(1.34, 0.055, 12, 48, PI); asa.rotateX(-PI * 0.4); G.add(malla(asa, l, 0, 0.98, 0)); for (const s of [-1, 1]) G.add(malla(new THREE.SphereGeometry(0.13, 20, 14), l, s * 1.37, 0.98, 0)); return G;
}
// ---------------------------------------------------------------- adornos que responden al toque
export function lampara() { // lámpara de mercado con cristal
  const G = new THREE.Group(), l = rep('laton', 2, 2); G.add(malla(torno(curva([[0, 0.02], [0.8, 0], [0.84, 0.14], [0.5, 0.24], [0.4, 0.42], [0.56, 0.52], [0, 0.56]], 36), 56, v => { const a = Math.atan2(v.z, v.x), r = Math.hypot(v.x, v.z); if (r > 0.5) { const k = 1 + Math.cos(a * 12) * 0.02; v.x *= k; v.z *= k; } }), l));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI, c = new THREE.CatmullRomCurve3([v3(0.5, 0.5, 0), v3(0.62, 0.9, 0), v3(0.52, 1.4, 0), v3(0.12, 1.66, 0)]), t = new THREE.TubeGeometry(c, 24, 0.035, 8); t.rotateY(a); G.add(malla(t, l)); }
  G.add(malla(torno(curva([[0.3, 1.58], [0.22, 1.7], [0.08, 1.76], [0.12, 1.88], [0, 1.94]], 20), 32), l));
  const x = new THREE.MeshPhysicalMaterial({ color: '#fff3d6', emissive: '#ffd998', emissiveIntensity: 2.6, roughness: 0.1, flatShading: true }), g = new THREE.IcosahedronGeometry(0.34, 1); g.scale(0.85, 1.35, 0.85); const c = malla(g, x, 0, 1.02, 0, 0); G.add(c); G.userData = { tipo: 'lampara', luz: x, cristal: c, on: true }; return G;
}
export function brasero() {
  const G = new THREE.Group(), s = rep('piedra', 3, 1, { color: '#a59c90' }), r = semilla(5); G.add(malla(torno(curva([[0, 0], [0.7, 0], [0.76, 0.16], [0.45, 0.34], [0.5, 0.5], [1, 0.76], [1.08, 0.98], [0.94, 1.02], [0.8, 0.8], [0, 0.66]], 50), 64, v => { const k = 1 + (fbm(Math.atan2(v.z, v.x) * 3 + 20, v.y * 4 + 20, 256, 3, 8) - 0.5) * 0.06, a = Math.atan2(v.z, v.x); const e = v.y > 0.5 && v.y < 0.92 && Math.hypot(v.x, v.z) > 0.6 ? 1 + Math.abs(Math.sin(a * 7)) * 0.04 : 1; v.x *= k * e; v.z *= k * e; }), s));
  const m = new THREE.MeshStandardMaterial({ color: '#1b1412', emissive: '#ffffff', emissiveIntensity: 2.2, roughness: 0.95, emissiveMap: MAT.ascua.map, normalMap: MAT.ascua.normalMap });
  for (let i = 0; i < 9; i++) { const g = deformar(new THREE.IcosahedronGeometry(0.2 + r() * 0.1, 3), v => v.multiplyScalar(1 + (fbm(v.x * 5 + 30 + i, v.y * 5 + v.z * 5 + 30, 256, 3, 2) - 0.5) * 0.7)), a = i * 2.4, d = i ? 0.28 + r() * 0.26 : 0; G.add(malla(g, m, Math.cos(a) * d, 0.86 + (i ? 0 : 0.12), Math.sin(a) * d, 1)); }
  G.userData = { tipo: 'brasero', luz: m }; return G;
}
export function naranjo(k = 1, n = 420) {
  const G = new THREE.Group(), r = semilla(9); if (k === 1) G.add(malla(torno(curva([[0, 0], [0.46, 0], [0.5, 0.08], [0.72, 0.7], [0.82, 0.74], [0.82, 0.9], [0.7, 0.9], [0.66, 0.76], [0, 0.74]], 44), 48, v => { const a = Math.atan2(v.z, v.x); if (v.y > 0.25 && v.y < 0.6) { const q = 1 + Math.sin(a * 10 + v.y * 14) * 0.018; v.x *= q; v.z *= q; } }), rep('barro', 2, 1)));
  const tr = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(0, 0.7, 0), v3(0.06, 1.1, 0.03), v3(-0.04, 1.5, 0), v3(0, 1.9, 0)]), 20, 0.08, 12); G.add(malla(tr, rep('nogal', 1, 1)));
  const h = new THREE.PlaneGeometry(0.17, 0.32, 2, 4); { const p = h.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 0.16; p.setX(i, p.getX(i) * Math.sqrt(Math.max(0.02, 1 - y * y))); p.setZ(i, -y * y * 0.04 + Math.abs(p.getX(i)) * 0.4); } h.computeVertexNormals(); }
  const hm = new THREE.InstancedMesh(h, new THREE.MeshStandardMaterial({ map: MAT.hoja.map, normalMap: MAT.hoja.normalMap, side: THREE.DoubleSide, roughness: 0.55, color: '#dff0c0' }), n), o = new THREE.Object3D(); hm.castShadow = hm.receiveShadow = true;
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * 2 * PI, q = 0.52 + Math.cbrt(r()) * 0.4, s = Math.sqrt(1 - u * u); o.position.set(Math.cos(a) * s * q, 2.15 + u * q * 0.85, Math.sin(a) * s * q); o.lookAt(o.position.x * 2.5, 2.4 + u * 2.5, o.position.z * 2.5); o.rotateX((r() - 0.5) * 1.3); o.rotateZ(r() * 6); o.scale.setScalar(0.8 + r() * 0.6); o.updateMatrix(); hm.setMatrixAt(i, o.matrix); hm.setColorAt(i, new THREE.Color().setHSL(0.24 + r() * 0.05, 0.5, 0.42 + r() * 0.3)); } G.add(hm);
  const ng = deformar(new THREE.SphereGeometry(0.13, 20, 14), v => v.multiplyScalar(1 + (ruido(v.x * 60 + 50, v.y * 60 + v.z * 60 + 50, 256, 3) - 0.5) * 0.03)), nm = new THREE.MeshPhysicalMaterial({ color: '#ff8a1f', roughness: 0.4, clearcoat: 0.4, emissive: '#5a2000', emissiveIntensity: 0.4 }), frutas = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, u = -0.3 + r() * 0.9, s = Math.sqrt(1 - u * u) * 0.9; const f = malla(ng, nm, Math.cos(a) * s, 2.12 + u * 0.72, Math.sin(a) * s, 1); frutas.push(f); G.add(f); }
  G.userData = { tipo: 'naranjo', frutas }; return G;
}
export function torre(escala = 1) { // torre de Esencia
  const G = new THREE.Group(), s = rep('piedra', 3, 1, { color: '#e6dcc8' }), l = rep('laton', 1, 1), oct = pts => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 8); return g.toNonIndexed(); };
  const c = oct([[0, 0], [0.86, 0], [0.86, 0.12], [0.7, 0.2], [0.62, 0.24], [0.5, 1.5], [0.6, 1.58], [0.6, 1.7], [0.48, 1.74], [0.36, 1.74], [0.3, 1.6], [0, 1.6]]); c.computeVertexNormals(); G.add(malla(c, s));
  const em = new THREE.MeshStandardMaterial({ color: '#224', emissive: '#8fe6d8', emissiveIntensity: 1.6 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI, t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(0.74, 0.18, 0), v3(0.63, 0.35, 0), v3(0.51, 1.45, 0), v3(0.61, 1.62, 0), v3(0.42, 1.8, 0), v3(0.16, 2.02, 0)]), 30, 0.024, 6); t.rotateY(a); G.add(malla(t, i % 2 ? em : l)); }
  const g = new THREE.OctahedronGeometry(0.3, 0); g.scale(0.8, 1.5, 0.8); const m = new THREE.MeshPhysicalMaterial({ color: '#dffaf4', emissive: '#8fe6d8', emissiveIntensity: 2, roughness: 0.05, flatShading: true }), x = malla(g, m, 0, 2.42, 0, 0); G.add(x); G.scale.setScalar(escala); G.userData = { tipo: 'torre', luz: m, nerv: em, cristal: x }; return G;
}

// ---------------------------------------------------------------- suelo del claustro
const VAR = '#c4c0b6';
function losa(x0, z0, w, d, r, seg) { // una losa: canto matado, desgaste, tono e inclinación propios
  const nx = Math.max(5, Math.round(w * seg)), nz = Math.max(5, Math.round(d * seg)), g = new THREE.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position, uv = g.attributes.uv, C = new Float32Array(p.count * 3), alto = (r() - 0.5) * 0.1, ix = (r() - 0.5) * 0.03, iz = (r() - 0.5) * 0.03, ou = r(), ov = r(), giro = r() < 0.5, t = 0.5 + r() * 0.26, cal = (r() - 0.5) * 0.1, j = 0.07;
  g.rotateX(-PI / 2);
  for (let i = 0; i < p.count; i++) {
    // los vértices se aprietan hacia el borde para que el canto salga limpio
    const q = a => { const s = a * 2; return Math.sign(s) * (1 - (1 - Math.abs(s)) ** 1.5) / 2; }, u = q(p.getX(i)), v = q(p.getZ(i)), X = x0 + w / 2 + u * (w - j), Z = z0 + d / 2 + v * (d - j), b = Math.min((0.5 - Math.abs(u)) * (w - j), (0.5 - Math.abs(v)) * (d - j)), mella = fbm(X * 1.7 + 70, Z * 1.7 + 70, 256, 3, 5), canto = Math.min(1, b / (0.1 + Math.max(0, mella - 0.55) * 0.9));
    p.setXYZ(i, X, alto + (X - x0) * ix + (Z - z0) * iz + (fbm(X * 0.8 + 50, Z * 0.8 + 50, 256, 3, 8) - 0.5) * 0.12 - (1 - Math.sqrt(1 - (1 - canto) ** 2)) * 0.26, Z);
    uv.setXY(i, (giro ? Z : X) / 5 + ou, (giro ? X : Z) / 5 + ov); const k = t * (0.42 + 0.58 * Math.min(1, b / 0.3)); C[i * 3] = k * (1 + cal); C[i * 3 + 1] = k; C[i * 3 + 2] = k * (1 - cal);
  }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
const caja = (w, h, d, m, x, y, z, ry = 0) => { const s = new THREE.Shape(), b = Math.min(w, d) * 0.06; s.moveTo(-w / 2 + b, -d / 2 + b); s.lineTo(w / 2 - b, -d / 2 + b); s.lineTo(w / 2 - b, d / 2 - b); s.lineTo(-w / 2 + b, d / 2 - b); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.01, h - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3 }); g.rotateX(-PI / 2); g.translate(0, b, 0); const o = malla(g, m, x, y, z); o.rotation.y = ry; return o; };
function banco(l = 9) {
  const G = new THREE.Group(), n = rep('nogal', 0.35, 0.35), t = caja(2.3, 0.34, l, n, 0, 2.1, 0); G.add(t);
  const pie = torno(curva([[0, 0], [0.34, 0], [0.36, 0.16], [0.2, 0.34], [0.3, 0.9], [0.18, 1.3], [0.3, 1.7], [0.34, 2.1]], 30), 24); for (const x of [-0.75, 0.75]) for (const z of [-l / 2 + 0.8, l / 2 - 0.8]) G.add(malla(pie, n, x, 0, z)); G.add(caja(0.22, 0.24, l - 1.6, n, 0, 0.6, 0)); return G;
}
function libro(w, d, h, col, m) { const G = new THREE.Group(), c = new THREE.MeshStandardMaterial({ color: col, roughness: 0.62, normalMap: MAT.barro.normalMap }); G.add(caja(w, 0.09, d, c, 0, 0, 0), caja(w, 0.09, d, c, 0, h - 0.09, 0), caja(0.1, h, d, c, -w / 2 + 0.03, 0, 0), malla(new THREE.BoxGeometry(w - 0.14, h - 0.16, d - 0.14), m, 0.02, h / 2, 0)); const l = rep('laton', 1, 1); for (const s of [-1, 1]) G.add(malla(new THREE.BoxGeometry(0.12, h + 0.02, 0.09), l, -w / 2 + 0.04, h / 2, s * d * 0.3)); return G; }
function cojin(w, col) {
  const g = new THREE.SphereGeometry(1, 64, 40), se = (a, e) => Math.sign(a) * Math.abs(a) ** e; deformar(g, v => { const k = Math.max(Math.abs(v.x), Math.abs(v.z)); v.x = se(v.x, 0.42) * w; v.z = se(v.z, 0.42) * w; v.y = v.y * 0.5 * (1 - 0.35 * k * k) + 0.45 + (fbm(v.x * 1.3 + 40, v.z * 1.3 + 40, 256, 3, 4) - 0.5) * 0.2; });
  const G = new THREE.Group(); G.add(malla(g, new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.9, sheen: 1, sheenColor: new THREE.Color(col).multiplyScalar(1.8), normalMap: MAT.fieltro.normalMap }))); const b = torno(curva([[0, 0], [0.13, 0.04], [0.1, 0.14], [0, 0.17]], 12), 20); G.add(malla(b, rep('laton', 1, 1), 0, 0.88, 0));
  const bl = torno(curva([[0, 0.3], [0.1, 0.26], [0.09, 0.1], [0.17, -0.3], [0.14, -0.36], [0, -0.34]], 16), 16, v => { const a = Math.atan2(v.z, v.x); if (v.y < 0.1) { const k = 1 + Math.sin(a * 8) * 0.12; v.x *= k; v.z *= k; } }); for (const x of [-1, 1]) for (const z of [-1, 1]) { const o = malla(bl, new THREE.MeshStandardMaterial({ color: '#d9ab58', roughness: 0.6 }), x * w * 0.98, 0.32, z * w * 0.98); o.rotation.set(z * 1.1, 0, -x * 1.1); G.add(o); } return G;
}
const anfora = () => torno(curva([[0, 0], [0.42, 0], [0.5, 0.12], [0.95, 1.1], [1.02, 1.7], [0.7, 2.35], [0.36, 2.62], [0.36, 2.9], [0.56, 3.06], [0.5, 3.12], [0.26, 2.9], [0.22, 2.4]], 60), 56, v => { const a = Math.atan2(v.z, v.x); if (v.y > 1.45 && v.y < 1.95) { const k = 1 + Math.sin(a * 14 + Math.sign(Math.sin(v.y * 25)) * 0.8) * 0.02; v.x *= k; v.z *= k; } });
function crearSuelo(y0, calidad) {
  const G = new THREE.Group(), r = semilla(31), gs = [], seg = calidad > 1 ? 3.2 : 2.2; G.position.y = y0;
  for (let z = -27, f = 0; z < 27; f++) { const d = 2.3 + r() * 1.3; for (let x = -31 - r() * 2; x < 31;) { const w = 2.5 + r() * 2.9, lej = Math.max(Math.abs(x + w / 2), Math.abs(z + d / 2) * 1.2) > 26; if (w > 4.4 && r() < 0.5) { gs.push(losa(x, z, w, d / 2, r, seg), losa(x, z + d / 2, w * 0.55, d / 2, r, seg), losa(x + w * 0.55, z + d / 2, w * 0.45, d / 2, r, seg)); } else gs.push(losa(x, z, w, d, r, lej ? 1.4 : seg)); x += w; } z += d; }
  G.add(malla(mergeGeometries(gs), rep('piedra', 1, 1, { vertexColors: true, color: VAR }), 0, 0, 0, 2)); const tierra = new THREE.PlaneGeometry(130, 130); tierra.rotateX(-PI / 2); G.add(malla(tierra, rep('piedra', 20, 20, { color: '#3b3a2a' }), 0, -0.17, 0, 2));
  // musgo y briznas en las juntas
  const o = new THREE.Object3D(), nb = calidad > 1 ? 900 : 420, bz = new THREE.PlaneGeometry(0.1, 0.5, 1, 3); { const p = bz.attributes.position; for (let i = 0; i < p.count; i++) { const h = (p.getY(i) + 0.25) / 0.5; p.setXYZ(i, p.getX(i) * (1 - h * 0.85), h * 0.42, h * h * 0.2); } bz.computeVertexNormals(); }
  const br = new THREE.InstancedMesh(bz, new THREE.MeshStandardMaterial({ color: '#8fa653', side: THREE.DoubleSide, roughness: 0.8 }), nb); br.receiveShadow = true; for (let i = 0; i < nb; i += 6) { const s = gs[r() * gs.length | 0].attributes.position, k = r() * s.count | 0, bx = s.getX(0) + (s.getX(s.count - 1) - s.getX(0)) * r(), z = s.getZ(0) - 0.03; void k; for (let j = 0; j < 6 && i + j < nb; j++) { o.position.set(bx + (r() - 0.5) * 0.4, -0.14, z + (r() - 0.5) * 0.08); o.rotation.set((r() - 0.5) * 0.5, r() * 6.3, 0); o.scale.setScalar(0.6 + r() * 0.9); o.updateMatrix(); br.setMatrixAt(i + j, o.matrix); br.setColorAt(i + j, new THREE.Color().setHSL(0.2 + r() * 0.07, 0.4, 0.5 + r() * 0.3)); } } G.add(br);
  // hojas caídas de los naranjos
  const nh = 64, hg = new THREE.PlaneGeometry(0.42, 0.78, 4, 6); { const p = hg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 0.39; p.setX(i, p.getX(i) * Math.sqrt(Math.max(0, 1 - y * y)) * (1 - y * 0.2)); p.setZ(i, Math.abs(p.getX(i)) * 0.45 + y * y * 0.09); } hg.computeVertexNormals(); hg.rotateX(-PI / 2); }
  const hj = new THREE.InstancedMesh(hg, new THREE.MeshStandardMaterial({ map: MAT.hoja.map, normalMap: MAT.hoja.normalMap, side: THREE.DoubleSide, roughness: 0.6 }), nh); hj.castShadow = hj.receiveShadow = true; for (let i = 0; i < nh; i++) { const s = i % 2 ? 1 : -1, x = s * (17 + r() * 11), z = (r() - 0.5) * 34; o.position.set(x, 0.14, z); o.rotation.set((r() - 0.5) * 0.4, r() * 6.3, (r() - 0.5) * 0.4); o.scale.setScalar(0.55 + r() * 0.5); o.updateMatrix(); hj.setMatrixAt(i, o.matrix); hj.setColorAt(i, new THREE.Color().setHSL(r() < 0.4 ? 0.2 : 0.08 + r() * 0.05, 0.6, 0.5 + r() * 0.3)); } G.add(hj);
  // enseres del Templo a los lados de la mesa
  const pag = new THREE.MeshStandardMaterial({ color: '#e9dcbc', roughness: 0.9, normalMap: MAT.nogal.normalMap }), pon = (q, x, y, z, k = 1, ry = 0) => { q.scale.setScalar(k); q.position.set(x, y, z); q.rotation.y = ry; G.add(q); return q; };
  const b = pon(brasero(), -23.6, 0.05, -2.4, 2.3); G.userData.brasa = b.userData.luz;
  pon(cojin(1.7, '#7a2233'), -23, 0.1, 5.2, 1, 0.35); pon(cojin(1.45, '#2c4a6e'), -26, 0.1, 7, 1, -0.4);
  pon(libro(1.7, 2.3, 0.46, '#5a2a1c', pag), -22, 0.1, 9, 1, 0.5); pon(libro(1.5, 2, 0.36, '#294a3c', pag), -21.9, 0.56, 8.95, 1, 0.9);
  pon(banco(9.5), 24, 0.05, 1.6, 1, 0.05); pon(libro(1.6, 2.2, 0.5, '#33415f', pag), 24, 2.5, -1.4, 1, 0.25); pon(libro(1.4, 2, 0.34, '#6b2f22', pag), 24.05, 3, -1.45, 1, -0.2); pon(libro(1.3, 1.8, 0.3, '#7a6330', pag), 23.95, 3.34, -1.4, 1, 0.5);
  pon(malla(anfora(), rep('barro', 2, 1, { color: '#d9b697' })), 26.6, 0.05, -5.4, 1.05); pon(malla(anfora(), rep('barro', 2, 1, { color: '#a98a78' })), -27, 0.05, 1.6, 0.9); const lm = pon(lampara(), 23, 0.1, -6.8, 1.9); G.userData.lampara = lm.userData.luz;
  const ng = new THREE.SphereGeometry(0.42, 28, 20), nm = new THREE.MeshPhysicalMaterial({ color: '#d95a08', roughness: 0.55, clearcoat: 0.12, envMapIntensity: 0.5, normalMap: MAT.barro.normalMap, normalScale: new THREE.Vector2(0.5, 0.5) }); for (const [x, y, z] of [[23.7, 2.86, 2.6], [24.5, 2.86, 3.1], [23.8, 2.86, 3.6], [22.4, 0.5, 7.6], [-22.3, 0.5, -7.2]]) G.add(malla(ng, nm, x, y, z));
  return G;
}
function lucesSuelo(y0) { // charcos de sol que entran por los arcos, y el resplandor de brasero y lámpara
  const c = document.createElement('canvas'); c.width = 1024; c.height = 768; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 768); g.filter = 'blur(7px)';
  g.save(); g.transform(1, 0.2, -0.42, 1, 170, -70); for (let i = 0; i < 6; i++) { const q = g.createLinearGradient(0, 0, 780, 0); q.addColorStop(0, 'rgba(255,170,96,.62)'); q.addColorStop(1, 'rgba(255,140,70,0)'); g.fillStyle = q; const z = i * 150; g.beginPath(); g.moveTo(-40, z); g.lineTo(560, z); g.arc(560, z + 46, 46, -PI / 2, PI / 2); g.lineTo(-40, z + 92); g.fill(); } g.restore(); g.filter = 'none';
  g.globalCompositeOperation = 'lighter'; const X = x => (x + 31) / 62 * 1024, Z = z => (z + 23.25) / 46.5 * 768; for (const [x, z, R, k] of [[-23.6, -2.4, 180, 'rgba(255,96,24,.6)'], [23, -6.8, 180, 'rgba(255,196,110,.62)']]) { const q = g.createRadialGradient(X(x), Z(z), 8, X(x), Z(z), R); q.addColorStop(0, k); q.addColorStop(0.35, k.replace(/[.]6\d?\)/, '.26)')); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 1024, 768); }
  const p = new THREE.PlaneGeometry(62, 46.5); p.rotateX(-PI / 2); const m = malla(p, new THREE.MeshBasicMaterial({ map: texLienzo(c), blending: THREE.MultiplyBlending, transparent: true, depthWrite: false, premultipliedAlpha: true }), 0, y0 + 0.3, 0, 0);
  // suma proporcional a lo que hay debajo: ilumina la piedra en vez de velarla
  m.material.blending = THREE.CustomBlending; m.material.blendSrc = THREE.DstColorFactor; m.material.blendDst = THREE.OneFactor; m.material.color.setScalar(2.6); m.userData.noAO = true; m.renderOrder = 2; return m;
}
export function crearAlfombra(L) { // tejida, con cenefa de lacería y flecos; alrededor, la nervadura del pavimento
  const G = new THREE.Group(), A = L.W + (L.W > L.D ? 20 : 12), B = L.D + 12, u = Math.min(52, 2048 / Math.max(A, B)), c = document.createElement('canvas'); c.width = Math.round(A * u); c.height = Math.round(B * u); const g = c.getContext('2d'); g.scale(u, u); g.translate(A / 2, B / 2);
  const azul = '#1d2b4d', vino = '#5b1a2a', oro = '#c9994a', crema = '#e2cfa2', marco = (d, col) => { g.fillStyle = col; g.fillRect(-A / 2 + d, -B / 2 + d, A - 2 * d, B - 2 * d); };
  marco(0, oro); marco(0.16, vino); marco(0.75, oro); marco(0.86, azul); marco(3.1, crema); marco(3.2, vino); marco(3.62, oro); marco(3.74, '#223459');
  const flor = (x, y, R, k1, k2) => { g.save(); g.translate(x, y); for (let i = 0; i < 8; i++) { g.rotate(PI / 4); g.fillStyle = i % 2 ? k1 : k2; g.beginPath(); g.moveTo(0, -R * 0.2); g.bezierCurveTo(R * 0.42, -R * 0.45, R * 0.3, -R * 0.85, 0, -R); g.bezierCurveTo(-R * 0.3, -R * 0.85, -R * 0.42, -R * 0.45, 0, -R * 0.2); g.fill(); } g.fillStyle = crema; g.beginPath(); g.arc(0, 0, R * 0.17, 0, 7); g.fill(); g.restore(); };
  const lado = (l, f) => { const n = Math.round(l / 2.24), p = l / n; for (let i = 0; i < n; i++) f((i + 0.5) * p - l / 2, p, i); }, d0 = 1.98;
  const cen = (x, y, p, i, v) => { g.save(); g.translate(x, y); if (v) g.rotate(PI / 2); g.lineWidth = 0.13; for (const [k, s] of [[oro, 1], [crema, -1]]) { g.strokeStyle = k; g.beginPath(); for (let t = 0; t <= 20; t++) { const a = t / 20, yy = Math.sin(a * 2 * PI) * 0.84 * s; t ? g.lineTo((a - 0.5) * p, yy) : g.moveTo((a - 0.5) * p, yy); } g.stroke(); } flor(-p / 4, 0, 0.52, oro, vino); flor(p / 4, 0, 0.52, crema, oro); g.restore(); };
  for (const s of [-1, 1]) { lado(A - 4 * d0 + 1.6, (t, p, i) => cen(t, s * (B / 2 - d0), p, i, 0)); lado(B - 4 * d0 + 1.6, (t, p, i) => cen(s * (A / 2 - d0), t, p, i, 1)); for (const z of [-1, 1]) flor(s * (A / 2 - d0), z * (B / 2 - d0), 1, oro, crema); }
  g.save(); g.beginPath(); g.rect(-A / 2 + 3.8, -B / 2 + 3.8, A - 7.6, B - 7.6); g.clip(); for (let i = -20; i <= 20; i++) for (let j = -20; j <= 20; j++) { const x = i * 1.5, y = j * 1.5; if (Math.abs(x) > A / 2 || Math.abs(y) > B / 2) continue; if ((i + j) & 1) flor(x, y, 0.42, '#8a6a3c', '#3d5486'); else { g.strokeStyle = '#3a4f80'; g.lineWidth = 0.06; g.strokeRect(x - 0.34, y - 0.34, 0.68, 0.68); } } g.restore();
  // trama: hebras y desgaste
  const im = g.getImageData(0, 0, c.width, c.height), D = im.data; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4, h = 0.8 + 0.2 * Math.sin(y * 2.1) * (x & 1 ? 1 : 0.6) , w = fbm(x / 60 + 9, y / 60 + 9, 256, 3, 6), k = h * (0.72 + w * 0.5) * (0.94 + ruido(x / 2, y / 2, 512, 4) * 0.12), q = Math.max(0, w - 0.6) * 0.8; D[i] = D[i] * k * (1 - q) + 120 * q; D[i + 1] = D[i + 1] * k * (1 - q) + 104 * q; D[i + 2] = D[i + 2] * k * (1 - q) + 84 * q; } g.putImageData(im, 0, 0);
  const n = MAT.fieltro.normalMap.clone(); n.repeat.set(A / 2.4, B / 2.4); n.needsUpdate = true; const pl = new THREE.PlaneGeometry(A, B, 110, 80); pl.rotateX(-PI / 2); deformar(pl, v => { const b = Math.min(A / 2 - Math.abs(v.x), B / 2 - Math.abs(v.z)); v.y = 0.16 + fbm(v.x * 0.35 + 60, v.z * 0.35 + 60, 256, 2, 9) * 0.16 * Math.min(1, b / 2) - (b < 0.05 ? 0.12 : 0); });
  G.add(malla(pl, new THREE.MeshPhysicalMaterial({ map: texLienzo(c), normalMap: n, normalScale: new THREE.Vector2(1.6, 1.6), roughness: 0.95, sheen: 0.5, sheenColor: new THREE.Color('#7f8fc0'), sheenRoughness: 0.7 }), 0, 0, 0, 2));
  const nf = Math.round(B / 0.17), fl = new THREE.PlaneGeometry(1, 0.1, 6, 1); fl.rotateX(-PI / 2); { const p = fl.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 0.5; p.setXYZ(i, x * 0.95, 0.14 - x * 0.08 + Math.sin(x * 5) * 0.02, p.getZ(i) * (1 - x * 0.3) + Math.sin(x * 4) * 0.05); } fl.computeVertexNormals(); }
  const im2 = new THREE.InstancedMesh(fl, new THREE.MeshStandardMaterial({ color: '#d8c193', roughness: 0.9, side: THREE.DoubleSide }), nf * 2), o = new THREE.Object3D(), r = semilla(3); im2.receiveShadow = true; for (let i = 0; i < nf * 2; i++) { const s = i < nf ? 1 : -1; o.position.set(s * (A / 2 - 0.04), 0, ((i % nf) + 0.5) / nf * B - B / 2); o.rotation.y = (s > 0 ? 0 : PI) + (r() - 0.5) * 0.4; o.scale.set(0.85 + r() * 0.35, 1, 1); o.updateMatrix(); im2.setMatrixAt(i, o.matrix); } G.add(im2);
  // nervadura de Esencia embutida en el suelo, con pletina de latón
  const em = new THREE.MeshStandardMaterial({ color: '#0c1f1e', emissive: '#8fe6d8', emissiveIntensity: 1.2 }), l = rep('laton', 1, 1), hw = A / 2 + 1.7, hd = B / 2 + 1.7; G.userData.nerv = em;
  G.add(malla(barrido(hw, hd, 1.4, curva([[-0.26, 0], [-0.22, 0.16], [-0.1, 0.17], [-0.08, 0.1]], 8), 3, null, 0.2, 0.3), l, 0, 0.06, 0), malla(barrido(hw, hd, 1.4, curva([[0.08, 0.1], [0.1, 0.17], [0.22, 0.16], [0.26, 0]], 8), 3, null, 0.2, 0.3), l, 0, 0.06, 0), malla(barrido(hw, hd, 1.4, [[-0.09, 0.12], [0, 0.13], [0.09, 0.12]], 3), em, 0, 0.06, 0, 0));
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const q = torno(curva([[0, 0.3], [0.3, 0.28], [0.42, 0.18], [0.8, 0.22], [1, 0.1], [1.02, 0]], 26), 64, v => { const a = Math.atan2(v.z, v.x), R = Math.hypot(v.x, v.z); if (R > 0.44) { const k = 1 + Math.cos(a * 8) * 0.07; v.x *= k; v.z *= k; } }); G.add(malla(q, l, x * (hw - 0.4), 0.05, z * (hd - 0.4))); const y = new THREE.SphereGeometry(0.3, 24, 12); y.scale(1, 0.6, 1); G.add(malla(y, em, x * (hw - 0.4), 0.34, z * (hd - 0.4), 0)); }
  G.position.y = -8.4; return G;
}

// ---------------------------------------------------------------- claustro
export function crearClaustro(calidad) {
  const G = new THREE.Group(), y0 = -8.4, sil = rep('sillar', 0.16, 0.16), H = 24, paso = 7.6, vanos = 6;
  // Los dos primeros hijos (suelo y luces del suelo) se ven también durante la partida.
  G.add(crearSuelo(y0, calidad), lucesSuelo(y0));
  // un vano: paño con arco de medio punto moldurado
  const sh = new THREE.Shape(); sh.moveTo(-paso / 2, 0); sh.lineTo(-paso / 2, 4.5); sh.lineTo(paso / 2, 4.5); sh.lineTo(paso / 2, 0); sh.lineTo(paso / 2 - 0.9, 0); sh.absarc(0, 0, paso / 2 - 0.9, 0, PI, false); sh.lineTo(-paso / 2, 0);
  const pan = new THREE.ExtrudeGeometry(sh, { depth: 1.3, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 2, curveSegments: 28 }); pan.translate(0, 0, -0.65);
  const arq = r => { const g = new THREE.TorusGeometry(r, 0.17, 10, 48, PI); return g; }, mold = mergeGeometries([arq(3.05).translate(0, 0, 0.72), arq(3.45).translate(0, 0, 0.62), arq(3.05).translate(0, 0, -0.72)].map(g => g));
  const nervG = new THREE.TorusGeometry(3.25, 0.055, 6, 48, PI); nervG.translate(0, 0, 0.8);
  const col = torno([...curva([[1.02, 0], [1.02, 0.35], [0.86, 0.42], [0.94, 0.62], [0.7, 0.78], [0.62, 1]], 20), ...curva([[0.6, 1.1], [0.62, 3], [0.55, 6.2]], 14), ...curva([[0.66, 6.3], [0.6, 6.45], [0.7, 6.9], [1, 7.35], [1.04, 7.5], [1.04, 7.8]], 22)], 40, v => { const a = Math.atan2(v.z, v.x); if (v.y > 6.45 && v.y < 7.35) { const k = 1 + Math.abs(Math.sin(a * 4)) * 0.13 * Math.sin((v.y - 6.45) / 0.9 * PI); v.x *= k; v.z *= k; } if (v.y > 1.1 && v.y < 6.2) { const k = 1 - Math.pow(Math.abs(Math.sin(a * 8)), 3) * 0.05; v.x *= k; v.z *= k; } });
  const n = 4 * vanos, mk = (g, m, c) => { const i = new THREE.InstancedMesh(g, m, c); i.castShadow = i.receiveShadow = true; i.frustumCulled = false; G.add(i); return i; };
  const nm = new THREE.MeshStandardMaterial({ color: '#111', emissive: '#8fe0d2', emissiveIntensity: 1.1 }), mm = rep('sillar', 3, 0.3), iP = mk(pan, sil, n), iM = mk(mold, mm, n), iN = mk(nervG, nm, n), iC = mk(col, rep('sillar', 1.2, 1.4), n), o = new THREE.Object3D();
  const cr = new THREE.MeshStandardMaterial({ color: '#fff0cc', emissive: '#ffce7e', emissiveIntensity: 4 }), iL = mk(new THREE.OctahedronGeometry(0.34, 1).scale(0.85, 1.3, 0.85), cr, n), iJ = mk(mergeGeometries([new THREE.TorusGeometry(0.5, 0.04, 8, 24).rotateX(PI / 2), new THREE.TorusGeometry(0.5, 0.03, 8, 24), new THREE.TorusGeometry(0.5, 0.03, 8, 24).rotateY(PI / 2), new THREE.CylinderGeometry(0.03, 0.03, 2.1, 6).translate(0, 1.5, 0), new THREE.ConeGeometry(0.42, 0.4, 24).translate(0, 0.62, 0)].map(g => g.index ? g : g)), rep('laton', 1, 1), n);
  let k = 0; for (let l = 0; l < 4; l++) for (let i = 0; i < vanos; i++) { const a = l * PI / 2, x = (i - (vanos - 1) / 2) * paso, p = (px, py) => { o.position.set(px, py, -H).applyAxisAngle(v3(0, 1, 0), a); o.rotation.set(0, a, 0); o.updateMatrix(); return o.matrix; }; iP.setMatrixAt(k, p(x, y0 + 7.8)); iM.setMatrixAt(k, p(x, y0 + 7.8)); iN.setMatrixAt(k, p(x, y0 + 7.8)); iC.setMatrixAt(k, p(x - paso / 2, y0)); iL.setMatrixAt(k, p(x, y0 + 7.9)); iJ.setMatrixAt(k, p(x, y0 + 7.9)); k++; }
  // cornisa, tejadillo y muro del fondo de la galería
  const m2 = rep('sillar', 6, 1.2), osc = rep('sillar', 6, 2, { color: '#8a7a6c' }), tej = rep('barro', 12, 2);
  for (let l = 0; l < 4; l++) { const g = new THREE.Group(); g.add(malla(new THREE.BoxGeometry(H * 2 + 2, 0.7, 2), m2, 0, y0 + 12.5, -H), malla(new THREE.BoxGeometry(H * 2 + 14, 13, 0.6), osc, 0, y0 + 6, -H - 6.5)); const t = malla(new THREE.PlaneGeometry(H * 2 + 14, 8, 90, 1), tej, 0, y0 + 13.4, -H - 2.6); { const p = t.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(Math.sin(i % 91 * PI / 2)) * 0.2); t.geometry.computeVertexNormals(); } t.rotation.x = -PI * 0.42; g.add(t); g.rotation.y = l * PI / 2; G.add(g); }
  // cuatro naranjos en las esquinas del jardín y dos braseros de piedra
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const t = naranjo(2, calidad > 1 ? 900 : 380); t.scale.setScalar(4); t.position.set(x * 17.8, y0 - 2.6, z * 17.8); G.add(t); }
  for (const x of [-1, 1]) { const b = brasero(); b.scale.setScalar(1.9); b.position.set(x * 17.5, y0, -15.5); G.add(b); }
  // la torre del Templo, al fondo
  const T = torre(10); T.position.set(21, y0 + 1, -76); G.add(T); T.traverse(q => { q.castShadow = false; });
  // cielo del atardecer
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(190, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: reloj }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform float uT;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){float y=max(d.y,0.);vec3 c=mix(vec3(1.9,.66,.2),vec3(.82,.3,.42),smoothstep(0.02,.2,y));c=mix(c,vec3(.13,.13,.4),smoothstep(.12,.5,y));vec2 q=d.xz/(y+.22);float f=n(q*1.6+uT*.01)*.5+n(q*3.7-uT*.014)*.3+n(q*8.)*.2;c=mix(c,vec3(1.1,.52,.3)*(1.-y)+vec3(.05,.03,.08),smoothstep(.5,.85,f)*.6*smoothstep(.02,.2,y));vec2 e=floor(d.xz/(y+.3)*140.);c+=step(.9965,h(e))*smoothstep(.35,.8,y)*(.5+.5*sin(uT*2.+h(e.yx)*40.));gl_FragColor=vec4(c*.8,1.);}` })); cielo.userData.noAO = true; G.add(cielo);
  // haces de luz del oeste
  const hz = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: reloj }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float uT;void main(){float a=pow(sin(u.x*3.14159),2.)*u.y*(1.-u.y*.25);a*=.8+.2*sin(uT*.5+u.x*9.);gl_FragColor=vec4(vec3(1.,.62,.3)*a*.085,1.);}' }), hs = new THREE.Group(); for (let i = 0; i < 5; i++) { const m = malla(new THREE.PlaneGeometry(4.6, 34), hz, -14 + i * 1.4, 1.5, -15 + i * 7.4, 0); m.rotation.set(0, 0.35, 0.98); m.userData.noAO = true; hs.add(m); } G.add(hs);
  G.userData = { lamparas: cr, nerv: nm, haces: hs, torre: T, cielo }; return G;
}
