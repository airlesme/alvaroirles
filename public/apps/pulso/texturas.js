// Texturas procedurales: cada material se calcula como un campo de alturas y de
// ahí salen el color, la normal y la oclusión (R), rugosidad (G) y metal (B).
import * as THREE from 'three';

export function semilla(n) { let s = n | 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const T = new Float32Array(65536);
{ const r = semilla(77); for (let i = 0; i < 65536; i++) T[i] = r(); }
const at = (x, y, p, s) => T[((((x % p) + p) % p) * 157 + (((y % p) + p) % p) * 5801 + s * 9973) & 65535];
// Ruido de valor que casa en los bordes con periodo p.
export function ruido(x, y, p, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = at(xi, yi, p, s), b = at(xi + 1, yi, p, s), c = at(xi, yi + 1, p, s), d = at(xi + 1, yi + 1, p, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, p, oct, s = 0) { let a = 0.5, r = 0, n = 0; for (let i = 0; i < oct; i++) { r += a * ruido(x, y, p, s + i); n += a; a *= 0.5; x *= 2; y *= 2; p *= 2; } return r / n; }
// Celdas (Worley) periódicas: devuelve [distancia1, distancia2, id].
export function celdas(x, y, p, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y); let d1 = 9, d2 = 9, id = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = xi + i, cy = yi + j, h = at(cx, cy, p, s), k = at(cx, cy, p, s + 7);
    const dx = cx + 0.15 + h * 0.7 - x, dy = cy + 0.15 + k * 0.7 - y, d = Math.sqrt(dx * dx + dy * dy);
    if (d < d1) { d2 = d1; d1 = d; id = h; } else if (d < d2) d2 = d;
  }
  return [d1, d2, id];
}
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;
const m3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

export function desenfoque(h, n, r) {
  const t = new Float32Array(n * n), o = new Float32Array(n * n), k = 1 / (2 * r + 1);
  for (let y = 0; y < n; y++) { let s = 0; for (let i = -r; i <= r; i++) s += h[y * n + ((i + n) % n)]; for (let x = 0; x < n; x++) { t[y * n + x] = s * k; s += h[y * n + ((x + r + 1) % n)] - h[y * n + ((x - r + n) % n)]; } }
  for (let x = 0; x < n; x++) { let s = 0; for (let i = -r; i <= r; i++) s += t[((i + n) % n) * n + x]; for (let y = 0; y < n; y++) { o[y * n + x] = s * k; s += t[((y + r + 1) % n) * n + x] - t[((y - r + n) % n) * n + x]; } }
  return o;
}
export function normalDe(h, n, fuerza) {
  const N = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const l = h[y * n + ((x - 1 + n) % n)], r = h[y * n + ((x + 1) % n)], u = h[((y - 1 + n) % n) * n + x], d = h[((y + 1) % n) * n + x];
    const nx = (l - r) * fuerza, ny = (u - d) * fuerza, k = 1 / Math.sqrt(nx * nx + ny * ny + 1), i = (y * n + x) * 4;
    N[i] = (nx * k * 0.5 + 0.5) * 255; N[i + 1] = (ny * k * 0.5 + 0.5) * 255; N[i + 2] = (k * 0.5 + 0.5) * 255; N[i + 3] = 255;
  }
  return N;
}
export function cavidad(h, n, fuerza, r1 = 3, r2 = 12) {
  const a = desenfoque(h, n, r1), b = desenfoque(h, n, r2), o = new Float32Array(n * n);
  for (let i = 0; i < o.length; i++) o[i] = Math.min(1, Math.max(0.12, 1 - Math.max(0, a[i] - h[i]) * fuerza - Math.max(0, b[i] - h[i]) * fuerza * 0.7));
  return o;
}
function tex(data, n, srgb) {
  const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}
function hornear(n, fn, nf, af) {
  const h = new Float32Array(n * n), C = new Uint8Array(n * n * 4), O = new Uint8Array(n * n * 4), o = [0, 0, 0, 0, 0, 0];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; fn(x / n, y / n, o); h[i] = o[0]; C[i * 4] = o[1]; C[i * 4 + 1] = o[2]; C[i * 4 + 2] = o[3]; C[i * 4 + 3] = 255; O[i * 4 + 1] = o[4] * 255; O[i * 4 + 2] = o[5] * 255; O[i * 4 + 3] = 255; }
  const ao = cavidad(h, n, af, Math.max(1, n >> 8), Math.max(3, n >> 5));
  for (let i = 0; i < n * n; i++) { O[i * 4] = ao[i] * 255; const k = 0.55 + 0.45 * ao[i]; C[i * 4] *= k; C[i * 4 + 1] *= k; C[i * 4 + 2] *= k; }
  const orm = tex(O, n);
  return { map: tex(C, n, true), normalMap: tex(normalDe(h, n, nf * n / 512), n), aoMap: orm, roughnessMap: orm, metalnessMap: orm, _h: h, _c: C, _n: n };
}
const set = (o, h, c, r, m) => { o[0] = h; o[1] = c[0]; o[2] = c[1]; o[3] = c[2]; o[4] = r; o[5] = m; };

const RECETAS = {
  nogal: [(u, v, o) => {
    const w = fbm(u * 3, v * 3, 3, 3, 1) * 1.6, f = fbm(u * 3, v * 30, 3, 2, 5), g = 0.5 + 0.5 * Math.sin((v * 6 + w) * Math.PI * 2), poro = sm(0.72, 0.95, ruido(u * 7, v * 70, 7, 9)) * 0.45;
    set(o, 0.55 + f * 0.25 + g * 0.08 - poro * 0.35, m3(m3([52, 27, 14], [128, 74, 40], g * 0.55 + f * 0.45), [24, 12, 7], poro * 0.6), 0.4 + f * 0.15 + poro * 0.15, 0);
  }, 1.8, 0.9],
  sillar: [(u, v, o) => {
    const f = Math.floor(v * 6), uu = u * 4 + (f % 2) * 0.5, c = Math.floor(uu), x = uu - c, y = v * 6 - f, id = at(c % 4, f, 64, 3);
    const w = (fbm(u * 20, v * 20, 20, 2, 4) - 0.5) * 0.03, j = sm(0.012, 0.05, Math.min(x, 1 - x) * 1.5 + w) * sm(0.02, 0.07, Math.min(y, 1 - y) + w);
    const g = fbm(u * 10, v * 10, 10, 5, 11), p = sm(0.66, 0.8, fbm(u * 24, v * 24, 24, 2, 21));
    set(o, j * (0.62 + id * 0.1) + g * 0.28 - p * 0.14, m3([66, 58, 50], m3([148, 134, 112], [184, 168, 140], id * 0.6 + g * 0.6 - 0.1), j * (0.72 + g * 0.4)), 0.86 - g * 0.1, 0);
  }, 7, 1.5],
  losas: [(u, v, o) => {
    const wx = fbm(u * 8, v * 8, 8, 2, 31) * 0.16, wy = fbm(u * 8, v * 8, 8, 2, 37) * 0.16, [a, b, id] = celdas(u * 6 + wx, v * 6 + wy, 6, 41), j = sm(0.03, 0.12, b - a), g = fbm(u * 14, v * 14, 14, 5, 43);
    const musgo = (1 - j) * sm(0.4, 0.6, fbm(u * 5, v * 5, 5, 3, 47));
    set(o, j * (0.6 + id * 0.12) + g * 0.24, m3(m3([40, 36, 34], m3([98, 90, 82], [142, 130, 112], id * 0.7 + g * 0.4), j), [54, 66, 38], musgo * 0.7), 0.62 + g * 0.3 - id * 0.12, 0);
  }, 6, 1.4],
  piedra: [(u, v, o) => { // caliza sin juntas: para losas, brasero y torre
    const g = fbm(u * 5, v * 5, 5, 5, 201), d = fbm(u * 22, v * 22, 22, 3, 207), p = sm(0.76, 0.96, ruido(u * 58, v * 58, 58, 211)) * 0.45, w = fbm(u * 3, v * 3, 3, 4, 215), ve = (1 - sm(0, 0.025, Math.abs(w - 0.5))) * 0.4;
    set(o, 0.6 + g * 0.3 + d * 0.12 - p * 0.18 - ve * 0.12, m3(m3([142, 136, 124], [212, 205, 190], g * 0.8 + d * 0.3), [98, 84, 66], p * 0.45 + ve * 0.4), 0.78 - g * 0.22, 0);
  }, 3, 1.1],
  ascua: [(u, v, o) => { // costra negra con grietas al rojo (se usa como mapa de emisión)
    const [a, b] = celdas(u * 5 + fbm(u * 6, v * 6, 6, 2, 3) * 0.6, v * 5, 5, 221), g = fbm(u * 8, v * 8, 8, 4, 223), c = (1 - sm(0, 0.42, b - a)) * sm(0.36, 0.72, fbm(u * 3, v * 3, 3, 3, 229) + 0.1) + sm(0.55, 0.8, g) * 0.25;
    set(o, 0.7 - c * 0.4 + g * 0.3, m3([26, 3, 1], m3([214, 34, 4], [255, 150, 50], sm(0.55, 1, c)), Math.min(1, c * 1.2)), 0.95, 0);
  }, 4, 0.6],
  fieltro: [(u, v, o) => {
    const a = ruido(u * 150 + fbm(u * 12, v * 12, 12, 2, 3) * 8, v * 46, 150, 51), b = ruido(u * 46, v * 150 + fbm(u * 12, v * 12, 12, 2, 6) * 8, 150, 57), n = ruido(u * 256, v * 256, 256, 61), g = fbm(u * 5, v * 5, 5, 4, 63), h = Math.max(a, b) * 0.6 + n * 0.4;
    set(o, h, m3([16, 48, 33], [47, 104, 72], h * 0.38 + g * 0.6), 0.97, 0);
  }, 1.3, 0.4],
  laton: [(u, v, o) => {
    const [a] = celdas(u * 5, v * 5, 5, 71), r = ruido(u * 5, v * 24, 120, 73), g = fbm(u * 4, v * 4, 4, 3, 77), p = sm(0.56, 0.86, g) * 0.55, h = 0.7 - a * 0.22 + r * 0.04 - p * 0.05;
    set(o, h, m3(m3([198, 146, 68], [238, 194, 110], r * 0.18 + (1 - a) * 0.6), [84, 58, 30], p * 0.7), 0.24 + r * 0.14 + p * 0.2, 1 - p * 0.2);
  }, 1.1, 0.7],
  cobre: [(u, v, o) => {
    const [a] = celdas(u * 7, v * 7, 7, 81), g = fbm(u * 4, v * 4, 4, 3, 87), r = ruido(u * 24, v * 6, 24, 89), p = sm(0.6, 0.85, g) * 0.5;
    set(o, 0.3 + a * a * 0.7 + r * 0.03, m3(m3([206, 122, 82], [250, 186, 144], a * 0.7 + r * 0.3), [84, 128, 108], p * 0.6), 0.26 + r * 0.12 + p * 0.25, 1 - p * 0.3);
  }, 3.2, 0.7],
  hueso: [(u, v, o) => {
    const g = fbm(u * 6, v * 18, 6, 5, 91), v2 = sm(0.74, 0.92, ruido(u * 14, v * 48, 14, 97)) * 0.5, [a, b] = celdas(u * 5 + g, v * 5 + g, 5, 93), c = 1 - sm(0, 0.035, b - a);
    set(o, 0.7 + g * 0.15 - v2 * 0.2 - c * 0.18, m3(m3([206, 188, 150], [248, 238, 214], g), [126, 100, 66], v2 * 0.4 + c * 0.35), 0.36 + g * 0.14, 0);
  }, 1.3, 0.8],
  barro: [(u, v, o) => {
    const g = fbm(u * 9, v * 9, 9, 5, 101), p = sm(0.74, 0.92, ruido(u * 34, v * 34, 34, 107)) * 0.5, e = ruido(u * 5, v * 60, 60, 109);
    set(o, 0.6 + g * 0.3 + e * 0.06 - p * 0.3, m3(m3([142, 92, 64], [196, 142, 104], g * 0.8 + e * 0.2), [96, 58, 40], p * 0.7), 0.82, 0);
  }, 2, 0.9],
  vidrio: [(u, v, o) => {
    const [a, b, id] = celdas(u * 5, v * 5, 5, 111), g = fbm(u * 6, v * 6, 6, 4, 113), c = 1 - sm(0, 0.05, b - a);
    set(o, 0.5 + g * 0.3 + id * 0.1, m3(m3([22, 78, 88], [96, 188, 184], g * 0.7 + id * 0.35), [220, 255, 248], c * 0.4), 0.1 + g * 0.1, 0.05);
  }, 2, 0.4],
  cristal: [(u, v, o) => {
    const [a, b, id] = celdas(u * 7, v * 7, 7, 121), g = fbm(u * 8, v * 8, 8, 4, 123), c = 1 - sm(0, 0.07, b - a);
    set(o, id * 0.5 + a * 0.4, m3(m3([48, 40, 96], [140, 130, 214], id * 0.7 + g * 0.4), [236, 228, 255], c * 0.6), 0.12 + id * 0.12, 0.15);
  }, 3.4, 0.6],
  canto: [(u, v, o) => {
    const w = fbm(u * 4, v * 4, 4, 4, 131), s = Math.abs(Math.sin((u * 2 + v * 2 + w * 2.4) * Math.PI * 2)), g = fbm(u * 16, v * 16, 16, 3, 137);
    set(o, s * 0.4 + g * 0.2, m3([140, 88, 26], [255, 232, 164], s * 0.75 + g * 0.3), 0.16 + g * 0.14, 0.7);
  }, 3, 0.7],
  oscuro: [(u, v, o) => {
    const w = fbm(u * 5, v * 5, 5, 4, 141), s = Math.pow(Math.abs(Math.sin((u + v * 2 + w * 1.8) * Math.PI * 2)), 6), g = fbm(u * 10, v * 10, 10, 4, 147);
    set(o, 0.6 - s * 0.1 + g * 0.1, m3([9, 8, 14], [44, 38, 62], s * 0.6 + g * 0.3), 0.07 + g * 0.14, 0.2);
  }, 1.4, 0.5],
  hoja: [(u, v, o) => { const g = fbm(u * 8, v * 8, 8, 4, 151), n = 1 - sm(0, 0.05, Math.abs(u - 0.5)); set(o, g * 0.4 - n * 0.2, m3([26, 52, 20], [78, 118, 46], g + n * 0.2), 0.5, 0); }, 3, 0.8],
};
export const MAT = {};
export async function hacerTexturas(n, avance) {
  const ks = Object.keys(RECETAS);
  for (let i = 0; i < ks.length; i++) {
    const [fn, nf, af] = RECETAS[ks[i]], gr = ks[i] === 'sillar' || ks[i] === 'piedra' || ks[i] === 'fieltro' || ks[i] === 'nogal';
    MAT[ks[i]] = hornear(gr ? n : n >> 1, fn, nf, af); avance((i + 1) / ks.length); await new Promise(r => setTimeout(r));
  }
}
// Copia de un material con otra repetición.
export function rep(k, x, y, extra = {}) {
  const b = MAT[k], c = {}; const orm = b.aoMap.clone(); orm.repeat.set(x, y); orm.needsUpdate = true;
  for (const q of ['map', 'normalMap']) { c[q] = b[q].clone(); c[q].repeat.set(x, y); c[q].needsUpdate = true; }
  return new THREE.MeshStandardMaterial({ ...c, aoMap: orm, roughnessMap: orm, metalnessMap: orm, roughness: 1, metalness: 1, ...extra });
}
export function texLienzo(cv, srgb = true) { const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
