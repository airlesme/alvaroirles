// Hornea los marcos y dorsos: cada pieza se dibuja como una máscara, se le da
// relieve por distancia al borde y un material; de ahí salen color, normal, ORM y brillo.
import * as TX from '/juego/texturas.js';
import P from '/juego/motor.js';
import { TONO, tonoDe, banda } from '/juego/fichas.js';
export const N = 1024, PI = Math.PI, FT = "'Grenze Gotisch'", FC = "'Grenze'";
const ENC = [10, 10, 10, -30, -40, -20, 10, 16, -92, -14, 22, 34, 0, 40, 24, 56, 46, 10, 58, 20, 56, 0, -42, 32, 24, 46, -34, 20, 30, 0, 4, -4];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lienzo = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
// Materiales: tile base, tinte (multiplica), rugosidad, metal, micro-relieve, escala
export const MT = {
  oro: ['laton', '#fff0c4', 0.26, 1, 0.012, 1], oroViejo: ['laton', '#c79a58', 0.36, 1, 0.02, 1], plata: ['laton', null, 0.24, 1, 0.012, 1, '#c9d2d8'], hierro: ['cobre', null, 0.42, 0.95, 0.05, 1.3, '#5b5d63'], bronce: ['cobre', null, 0.36, 1, 0.045, 1.3, '#9a6a3c'], cobre: ['cobre', '#ffc8a4', 0.32, 1, 0.04, 1.3],
  piedra: ['piedra', '#e4d9c4', 0.82, 0, 0.09, 1], piedraOsc: ['piedra', '#8b8794', 0.7, 0, 0.09, 1], barro: ['barro', '#ffe0cc', 0.8, 0, 0.08, 1], hueso: ['hueso', '#fff6e0', 0.42, 0, 0.03, 1], nogal: ['nogal', '#d8b090', 0.5, 0, 0.05, 1], cuero: ['barro', null, 0.52, 0, 0.12, 1.6, '#5e2c1c'], perg: ['hueso', '#fff0cf', 0.85, 0, 0.02, 1],
  obsidiana: ['oscuro', '#d8d4ff', 0.12, 0.2, 0.02, 1], cristal: ['cristal', '#ffffff', 0.12, 0.1, 0.05, 1], vidrio: ['vidrio', '#ffffff', 0.12, 0.05, 0.03, 1], canto: ['canto', '#fff2cc', 0.22, 0.8, 0.02, 1], pizarra: ['oscuro', null, 0.5, 0, 0.05, 1, '#23222c'],
};
// Distancia euclídea al borde (Felzenszwalb), en píxeles.
function dist(m) {
  const f = new Float32Array(N), d = new Float32Array(N * N), v = new Int32Array(N), z = new Float32Array(N + 1), o = new Float32Array(N);
  for (let i = 0; i < N * N; i++) d[i] = m[i] > 0.5 ? 1e9 : 0;
  const uno = (ini, paso) => { for (let i = 0; i < N; i++) f[i] = d[ini + i * paso]; let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 1; q < N; q++) { let s; do { s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); } while (s <= z[k] && --k >= 0); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; } k = 0; for (let q = 0; q < N; q++) { while (z[k + 1] < q) k++; o[q] = (q - v[k]) ** 2 + f[v[k]]; } for (let i = 0; i < N; i++) d[ini + i * paso] = o[i]; };
  for (let x = 0; x < N; x++) uno(x, N); for (let y = 0; y < N; y++) uno(y * N, 1); for (let i = 0; i < N * N; i++) d[i] = Math.sqrt(d[i]); return d;
}
export class Capas {
  constructor() { const n = N * N; this.H = new Float32Array(n); this.C = new Float32Array(n * 3); this.R = new Float32Array(n).fill(0.6); this.M = new Float32Array(n); this.E = new Float32Array(n * 3); this.S = null; }
  masc(fn) { const c = this.t ??= lienzo(), g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.globalCompositeOperation = 'source-over'; g.save(); fn(g); g.restore(); const d = g.getImageData(0, 0, N, N).data, m = new Float32Array(N * N); for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] / 255; return m; }
  // z: altura de la base; h: cuánto sube; b: ancho del bisel; r: 'c' redondo, 'p' plano (chaflán)
  pieza(fn, mat, { z = 0, h = 0.1, b = 10, r = 'c', col, tinte, brillo = 0, al = 1, rug, sigue } = {}) {
    const m = this.masc(fn), d = dist(m), [k, t0, ro, me, mi, es, plano] = MT[mat] || ['fieltro', null, 0.25, 0, 0.004, 1, col || '#444444'], T = TX.MAT[k], n = T._n, t = hex(tinte || t0 || '#ffffff'), pl = plano ? hex(col || plano) : null, em = brillo ? hex(typeof brillo === 'string' ? brillo : col || tinte || '#ffffff') : null;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, a = m[i] * al; if (a < 0.004) continue; const u = (y * es * 0.7 | 0) % n * n + (x * es * 0.7 | 0) % n, hh = T._h[u], q = Math.min(1, d[i] / b), pr = r === 'c' ? Math.sqrt(1 - (1 - q) ** 2) : q, j = i * 3;
      const zz = sigue ? this.H[i] : z; this.H[i] += (zz + h * pr + (hh - 0.5) * mi - this.H[i]) * a;
      let c0, c1, c2; if (pl) { const l = 0.72 + hh * 0.5; c0 = pl[0] * l; c1 = pl[1] * l; c2 = pl[2] * l; } else { c0 = T._c[u * 4] * t[0] / 255; c1 = T._c[u * 4 + 1] * t[1] / 255; c2 = T._c[u * 4 + 2] * t[2] / 255; }
      this.C[j] += (c0 - this.C[j]) * a; this.C[j + 1] += (c1 - this.C[j + 1]) * a; this.C[j + 2] += (c2 - this.C[j + 2]) * a; this.R[i] += ((rug ?? ro) - this.R[i]) * a; this.M[i] += (me - this.M[i]) * a;
      for (let e = 0; e < 3; e++) this.E[j + e] += ((em ? em[e] : 0) - this.E[j + e]) * a;
    } return this;
  }
  // Hunde y tiñe lo que ya hay (grabado, nielado, tinta con p = 0).
  graba(fn, p, col, { b = 5, al = 0.8, brillo = 0 } = {}) { const m = this.masc(fn), d = dist(m), c = col && hex(col), em = brillo ? hex(typeof brillo === 'string' ? brillo : col) : null; for (let i = 0; i < N * N; i++) { if (m[i] < 0.004) continue; const q = Math.min(1, d[i] / b); this.H[i] -= p * m[i] * Math.sqrt(1 - (1 - q) ** 2); if (c) for (let e = 0; e < 3; e++) this.C[i * 3 + e] += (c[e] - this.C[i * 3 + e]) * m[i] * al; if (em) for (let e = 0; e < 3; e++) this.E[i * 3 + e] = Math.max(this.E[i * 3 + e], em[e] * m[i]); if (c) { this.M[i] *= 1 - m[i] * al; } } return this; }
  // Ilustración dentro de una ventana hundida
  arte(img, cid, fn, [x, y, w, h], z = -0.12) {
    const m = this.masc(fn), c = lienzo(), g = c.getContext('2d'), vc = ((76 + 400) / 2 - ENC[cid]) / 512, S = Math.max(w, h) * 1.06; let oy = y + h / 2 - vc * S; oy = Math.min(y, Math.max(y + h - S, oy)); g.imageSmoothingQuality = 'high'; g.drawImage(img, x + w / 2 - S / 2, oy, S, S); const p = g.getImageData(0, 0, N, N).data, d = dist(m);
    for (let i = 0; i < N * N; i++) { const a = m[i]; if (a < 0.004) continue; const s = 0.35 + 0.65 * Math.min(1, d[i] / 26), l = (p[i * 4] * 0.4 + p[i * 4 + 1] * 0.5 + p[i * 4 + 2] * 0.1) / 255, q = Math.max(0, (l - 0.62) / 0.3); this.H[i] += (z - this.H[i]) * a; this.R[i] += (0.55 - this.R[i]) * a; this.M[i] *= 1 - a; for (let e = 0; e < 3; e++) { this.C[i * 3 + e] += (p[i * 4 + e] * s - this.C[i * 3 + e]) * a; this.E[i * 3 + e] += (p[i * 4 + e] * Math.min(1, q) * 0.5 - this.E[i * 3 + e]) * a; } } return this;
  }
  fin(sil) { // -> cuatro lienzos
    const s = this.masc(sil), ao = TX.cavidad(this.H, N, 2.6, 5, 22), C = lienzo(), O = lienzo(), Nn = lienzo(), E = lienzo(), Hh = lienzo(), pon = (c, f) => { const g = c.getContext('2d'), im = g.createImageData(N, N); f(im.data); g.putImageData(im, 0, 0); };
    const ds = dist(s); pon(C, D => { for (let i = 0; i < N * N; i++) { const k = 0.38 + 0.62 * ao[i]; for (let e = 0; e < 3; e++) D[i * 4 + e] = this.C[i * 3 + e] * k; D[i * 4 + 3] = s[i] > 0.5 ? 255 : 0; if (D[i * 4 + 3] === 0) D[i * 4] = D[i * 4 + 1] = D[i * 4 + 2] = 40; } }); void ds;
    pon(O, D => { for (let i = 0; i < N * N; i++) { D[i * 4] = ao[i] * 255; D[i * 4 + 1] = this.R[i] * 255; D[i * 4 + 2] = this.M[i] * 255; D[i * 4 + 3] = 255; } }); pon(Nn, D => D.set(TX.normalDe(this.H, N, 34))); pon(E, D => { for (let i = 0; i < N * N; i++) { for (let e = 0; e < 3; e++) D[i * 4 + e] = this.E[i * 3 + e]; D[i * 4 + 3] = 255; } }); pon(Hh, D => { for (let i = 0; i < N * N; i++) { D[i * 4] = D[i * 4 + 1] = D[i * 4 + 2] = Math.min(255, Math.max(0, (this.H[i] + 0.4) / 1.2 * 255)); D[i * 4 + 3] = 255; } });
    return { c: C, n: Nn, o: O, e: E, h: Hh };
  }
}
// ---- trazos
export const poli = p => g => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
export const rr = (x, y, w, h, r) => g => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const ci = (x, y, r) => g => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
export const aro = (x, y, r, w) => g => { g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
export const hueco = (a, b) => g => { a(g); g.globalCompositeOperation = 'destination-out'; b(g); };
export const junta = (...f) => g => f.forEach(q => { g.save(); q(g); g.restore(); });
export const linea = (d, w) => g => { g.lineWidth = w; g.stroke(new Path2D(d)); };
export const rell = d => g => g.fill(new Path2D(d));
export const txt = (t, x, y, s, f = FT, w = 700, max = 9999) => g => { let q = s; do { g.font = `${w} ${q}px ${f}`; q -= 2; } while (g.measureText(t).width > max && q > 18); const m = g.measureText(t); g.fillText(t, x, y + (g.measureText('H').actualBoundingBoxAscent) / 2); void m; };
export const espejo = f => junta(f, g => { g.translate(N, 0); g.scale(-1, 1); f(g); });
export const giros = (n, f, x = 512, y = 512, a0 = 0) => g => { for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate(a0 + i / n * 2 * PI); f(g); g.restore(); } };
// roleo: tallo en espiral que adelgaza, con hojas
export function roleo(g, x, y, s, a = 0, dir = 1, hojas = true) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s * dir); let px, py; for (let i = 0; i <= 60; i++) { const t = i / 60, r = 60 * (1 - t) ** 0.85 + 5, an = t * 8.6, X = 60 - Math.cos(an) * r, Y = -Math.sin(an) * r; if (i) { g.lineWidth = 13 * (1 - t * 0.55); g.beginPath(); g.moveTo(px, py); g.lineTo(X, Y); g.stroke(); } px = X; py = Y; if (hojas && [9, 17, 25].includes(i)) { g.save(); g.translate(X, Y); g.rotate(an + PI * 0.75); g.beginPath(); g.moveTo(0, -4); g.bezierCurveTo(14, -30, 34, -30, 46, -12); g.bezierCurveTo(32, -8, 18, 6, 0, 6); g.fill(); g.restore(); } } g.beginPath(); g.arc(px, py, 11, 0, 7); g.fill(); g.restore(); }
export const datos = cid => { const c = P.card(cid), t = tonoDe(c); return { c, col: TONO[t], f: String(c.f), b: banda(c), en: s => !c.sil && P.inBand(c, s), sil: !!c.sil, cid }; };
