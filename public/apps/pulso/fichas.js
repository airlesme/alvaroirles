// Las 32 fichas en sus cinco tallas (bordes) y cinco dorsos. Cada hoja de
// fichas/<estilo>/<id>.webp lleva apilados color, normal, un canal con brillo,
// rugosidad y metal, y la altura. Se hornean en herramientas/pulso-fichas.
import * as THREE from 'three';
import P from './motor.js';

export const TONO = { Luz: '#ffd76a', Lumbre: '#ff7a35', Agua: '#5cc4ff', Piedra: '#d9c29a', Aire: '#a9ecd9', Canto: '#fff0b0', Silencio: '#a58cff' };
export const tonoDe = c => c.t || (c.sil ? 'Silencio' : 'Canto');
// Color de las esquirlas al romperse, según el grado
export const GR = { 'lámpara': { col: '#c98a5e' }, taller: { col: '#efe0bc' }, torre: { col: '#7fd6cf' }, tormenta: { col: '#8f7dff' }, Canto: { col: '#ffd98a' }, Silencio: { col: '#4b4460' } };
export const FT = "'Grenze Gotisch','Grenze',Georgia,serif";
export const banda = c => c.sil ? 'dobles' : c.bands.map(([a, b]) => a === b ? `${a}` : `${a}–${b}`).join(' · ');

export const ESTILOS = [
  { id: 'claustro', borde: 'Claustro', dorso: 'Bóveda', nb: 'De cantero: un arco de piedra con sus columnillas. La banda se enciende como una arquería.', nd: 'La bóveda de un claustro vista desde el suelo, con su cristal en la clave.', canto: { color: '#a3927a', roughness: 0.8, metalness: 0 } },
  { id: 'orfebre', borde: 'Orfebre', dorso: 'Esmalte', nb: 'De orfebre: filigrana, orla de perlas y una gema en cada esquina.', nd: 'Flor de ocho pétalos en esmalte y oro.', canto: { color: '#d9a548', roughness: 0.3, metalness: 1 } },
  { id: 'fundicion', borde: 'Fundición', dorso: 'Dados', nb: 'De fundidor: metal colado, remaches y once muescas cortadas en el propio borde.', nd: 'Estrella de bronce, once brasas y los dos dados en el centro.', canto: { color: '#5d5f68', roughness: 0.45, metalness: 0.9 } },
  { id: 'codice', borde: 'Códice', dorso: 'Cuero', nb: 'De miniaturista: pergamino con vides pintadas y la fuerza en un sello de lacre.', nd: 'Encuadernación en cuero con hierros dorados.', canto: { color: '#5a2a20', roughness: 0.7, metalness: 0 } },
  { id: 'esencia', borde: 'Esencia', dorso: 'Raíces', nb: 'De cristalista: pizarra recorrida por raíces de luz, más espesas cuanto mayor es el grado.', nd: 'Raíces luminosas que nacen de un cristal.', canto: { color: '#3b3846', roughness: 0.5, metalness: 0.1 } },
];
export const valeJuego = j => !!(j && ESTILOS[j.b] && ESTILOS[j.d]);
export const nombreJuego = j => `${ESTILOS[j.b].borde} y ${ESTILOS[j.d].dorso.toLowerCase()}`;
// Las del rival salen al azar, pero nunca idénticas a las tuyas: hay que saber de quién es cada una.
export function juegoAlAzar(no) { for (; ;) { const j = { b: Math.random() * 5 | 0, d: Math.random() * 5 | 0 }; if (!no || (j.b !== no.b && j.d !== no.d)) return j; } }

const hojas = new Map(); let SIL;
const imagen = async (u, veces = 3) => { for (let i = 1; ; i++) { try { return await new Promise((ok, no) => { const m = new Image(); m.onload = () => ok(m); m.onerror = () => no(new Error('No se ha podido cargar una ficha. Revisa la conexión.')); m.src = i > 1 ? `${u}?${i}` : u; }); } catch (e) { if (i >= veces) throw e; await new Promise(r => setTimeout(r, 400 * i)); } } };
function recorte(im, x, y, n, srgb, an) { const c = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').drawImage(im, x, y, n, n, 0, 0, n, n); const t = new THREE.CanvasTexture(c); t.flipY = false; t.anisotropy = an; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
const clave = (e, k) => `${ESTILOS[e].id}/${k}`;
async function traer(e, k, r) {
  const im = await imagen(`fichas/${clave(e, k)}.webp`), h = document.createElement('canvas'); h.width = h.height = 128; const g = h.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 320, 1280, 320, 320, 0, 0, 128, 128); const d = g.getImageData(0, 0, 128, 128).data;
  const s = { map: recorte(im, 0, 0, 640, true, 8), normalMap: recorte(im, 0, 640, 640, false, 4), orm: recorte(im, 0, 1280, 320, false, 4), geo: null };
  s.alto = (u, v) => { const x = Math.min(126.99, Math.max(0, u * 128 - 0.5)), y = Math.min(126.99, Math.max(0, v * 128 - 0.5)), a = x | 0, b = y | 0, f = x - a, w = y - b, p = (i, j) => d[(j * 128 + i) * 4]; return ((p(a, b) * (1 - f) + p(a + 1, b) * f) * (1 - w) + (p(a, b + 1) * (1 - f) + p(a + 1, b + 1) * f) * w) / 255 * 1.2 - 0.4; };
  for (const t of [s.map, s.normalMap, s.orm]) r?.initTexture(t); return s;
}
// pide: [[borde, id de ficha | 'd'], ...]. Deja en memoria solo lo pedido la última vez.
export async function cargar(pide, r) {
  SIL ??= fetch('fichas/siluetas.json').then(x => { if (!x.ok) throw new Error('No se han podido cargar las fichas. Revisa la conexión.'); return x.json(); }).catch(e => { SIL = null; throw e; }); const sil = await SIL;
  const ks = new Set(pide.map(([e, k]) => clave(e, k))); await Promise.all(pide.map(async ([e, k]) => { const c = clave(e, k); let h = hojas.get(c); if (!h) { h = { p: traer(e, k, r) }; hojas.set(c, h); h.p.then(v => { h.v = v; }, () => hojas.delete(c)); } await h.p; }));
  silu = sil; return () => { for (const [c, h] of hojas) if (!ks.has(c) && h.v) { for (const t of [h.v.map, h.v.normalMap, h.v.orm]) t.dispose(); h.v.geo?.dispose(); hojas.delete(c); } };
}
let silu; export const silueta = e => silu[ESTILOS[e].id];
export const hoja = (e, k) => hojas.get(clave(e, k)).v;
// Miniaturas para los menús: un recorte por posición de la hoja del estilo
const pos = (x, nx, y, ny) => `background-position:${x / (nx - 1) * 100}% ${y / (ny - 1) * 100}%`;
export const miniatura = (cid, e) => `<i class="mini" style="background-image:url(fichas/${ESTILOS[e].id}/mini.webp);background-size:800% 400%;${pos(cid % 8, 8, cid / 8 | 0, 4)}"></i>`;
export const muestra = (e, reverso) => `<i class="mini" style="background-image:url(fichas/muestras.webp);background-size:500% 200%;${pos(e, 5, reverso ? 1 : 0, 2)}"></i>`;
