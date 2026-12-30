// Las 32 fichas de la Primera fundición: figura grabada, muescas de la banda y
// palabra clave, con el material de su grado. El grabado es relieve de verdad:
// desplaza la malla y genera la normal, la cavidad y el brillo de la figura.
import * as THREE from 'three';
import P from './motor.js';
import { MAT, normalDe, cavidad, desenfoque, texLienzo } from './texturas.js';

export const TONO = { Luz: '#ffd76a', Lumbre: '#ff7a35', Agua: '#5cc4ff', Piedra: '#d9c29a', Aire: '#a9ecd9', Canto: '#fff0b0', Silencio: '#a58cff' };
export const tonoDe = c => c.t || (c.sil ? 'Silencio' : 'Canto');
export const GR = {
  'lámpara': { m: 'barro', borde: 'barro', tinta: '#3a1a10', luz: '#ffe3b8', phys: { roughness: 1 }, col: '#c98a5e' },
  'taller': { m: 'hueso', borde: 'laton', tinta: '#4a2f17', luz: '#4a2f17', phys: { clearcoat: 0.5, clearcoatRoughness: 0.35 }, col: '#efe0bc' },
  'torre': { m: 'vidrio', borde: 'laton', tinta: '#062a30', luz: '#eafffb', phys: { clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.5 }, col: '#7fd6cf' },
  'tormenta': { m: 'cristal', borde: 'cristal', tinta: '#130d33', luz: '#f4f0ff', phys: { clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 1, iridescenceIOR: 1.5, envMapIntensity: 1.05 }, col: '#a99cf0' },
  'Canto': { m: 'canto', borde: 'canto', tinta: '#4a2705', luz: '#3a1c04', phys: { clearcoat: 1, clearcoatRoughness: 0.08, iridescence: 0.6, envMapIntensity: 1.5 }, col: '#ffe19a' },
  'Silencio': { m: 'oscuro', borde: 'oscuro', tinta: '#000000', luz: '#cfc2ff', phys: { clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.75 }, col: '#6d5f9c' },
};
// Figuras en una caja de -100 a 100. s = trazo, S = trazo grueso, f = relleno, c = vaciado.
const F = [
  ['fM-26 90V-6H26V90Z', 'sM0-6V-24', 'fM0-96C34-58 30-26 0-22C-30-26-34-58 0-96Z', 'cM0-62C12-46 10-34 0-32C-10-34-12-46 0-62Z', 'SM-52 90H52'],
  ['SM-70 92V-84H20', 'sM-70-40L-26-84', 'sM20-84V-62', 'fM-16-62H56L68-40H-28Z', 'SM-22-40L-12 40H52L62-40', 'fM20-26C38-4 34 20 20 22C6 20 2-4 20-26Z', 'fM-18 40H58V54H-18Z'],
  ['fM-60 78H60V92H-60Z', 'fM-16 78C-16 58-60 56-60 26C-60 6 60 6 60 26C60 56 16 58 16 78Z', 'SM-26 4C-46-30-22-46-22-88H22C22-46 46-30 26 4', 'fM0-52C16-28 14-8 0-4C-14-8-16-28 0-52Z'],
  ['fM-70 20C-70 70 50 70 56 22L92 4L52 6H-70Z', 'SM-70 20C-96 6-90-34-58-30', 'fM88-4C104-30 88-50 80-70C66-44 66-18 88-4Z', 'sM-10 4V-60', 'SM-10-60C-10-84 16-84 16-64'],
  ['fM-86 10H86C80 60 40 70 0 70S-80 60-86 10Z', 'SM-50 66L-66 94M50 66L66 94', 'fM-46 2A22 22 0 0 1-2 2ZM4 2A22 22 0 0 1 48 2Z', 'sM-44-24C-60-44-28-58-44-84M0-24C-16-44 16-58 0-84M44-24C28-44 60-58 44-84'],
  ['fM-70 60C-90 30-60 0-20 0C30-10 80 10 78 46C78 74 30 80-10 78C-40 78-60 74-70 60Z', 'cM-30 24L4 40L36 26L30 34L6 50L-34 32Z', 'SM-40-20C-56-44-24-58-40-84M0-24C-16-48 16-62 0-90M40-20C24-44 56-58 40-84'],
  ['SM-64-86H64V80H-64Z', 'SM0-86V80M-64-4H64', 'fM-12-54H-6V-30H-12ZM6-54H12V-30H6Z', 'sM34 14V62M13 26L55 50M55 26L13 50', 'sM-34 14V62M-55 26L-13 50M-13 26L-55 50', 'SM-54 80V96M54 80V96'],
  ['fM-62 24H62L54 92H-54Z', 'cM-46 44H-6V52H-46ZM6 44H46V52H6ZM-24 66H24V74H-24Z', 'SM-52 24V-40M52 24V-40', 'fM-78-38L0-92L78-38L66-30L0-74L-66-30Z', 'sM0-70V-22', 'fM-14-24H14L10 4H-10Z'],
  ['SM-50 64V-24A50 50 0 0 1 50-24V64', 'fM-88 64H88V90H-88Z', 'cM-50 72H-20V78H-50ZM6 72H50V78H6Z', 'sM-30 64V-20A30 30 0 0 1 30-20V64', 'fM16 14A6 6 0 1 1 15 14Z'],
  ['fM-14-54H14V-30C60-20 66 20 60 60C56 90-56 90-60 60C-66 20-60-20-14-30Z', 'cM-44 24C-20 10 20 38 44 24L42 40C18 52-18 26-42 40Z', 'fM-20-72H20V-58H-20Z', 'fM0-98A11 11 0 1 1-1-98Z', 'sM60-60C76-70 70-86 88-92M52-40C80-46 84-60 100-62'],
  ['SM0-78A78 78 0 1 1-1-78Z', 'sM0-46A46 46 0 1 1-1-46Z', 'sM-78 0H78M0-78V78M-55-55L55 55M55-55L-55 55', 'fM0-14A14 14 0 1 1-1-14Z', 'fM-18-96H18V-80H-18ZM-18 80H18V96H-18ZM-96-18H-80V18H-96ZM80-18H96V18H80Z'],
  ['fM0-94C30-50 44-28 44-6A44 44 0 0 1-44-6C-44-28-30-50 0-94Z', 'cM-20-10C-20 14-4 22 10 22C-4 32-30 20-30-6Z', 'SM-90 66C-50 40-30 60 0 62S60 52 90 60', 'sM-70 90C-30 70 30 94 74 84'],
  ['SM-80 90V0C-80-60 80-60 80 0V90', 'fM-30-46L-18-92H18L30-46Z', 'fM0-14C44 26 40 70 24 90H-24C-40 70-44 26 0-14Z', 'cM0 34C18 54 16 74 0 86C-16 74-18 54 0 34Z', 'SM-96 90H96'],
  ['SM0-40A48 48 0 1 1-1-40Z', 'fM0-16A24 24 0 1 1-1-16Z', 'fM-10-68H10V-42H-10Z', 'sM-60-50C-84-26-84 40-60 66M60-50C84-26 84 40 60 66', 'sM-80-66C-112-26-112 44-80 82M80-66C112-26 112 44 80 82'],
  ['fM-14-86H14V-70C50-60 48-10 56 24L76 48H-76L-56 24C-48-10-50-60-14-70Z', 'fM0 54A17 17 0 1 1-1 54Z', 'sM-88-40C-104-20-104 10-92 26M88-40C104-20 104 10 92 26', 'cM-40 26H40V32H-40Z'],
  ['fM-16-84A18 18 0 1 1-17-84Z', 'fM-40-42C-30-50 0-50 8-40L14 10L30 90H6L-12 34L-30 90H-54L-40 14Z', 'SM4-30L38-6L52-44', 'fM30-92L88-72L78-42L20-62Z', 'SM56-66L40-8', 'fM44 40H92V92H44Z', 'cM56 54H80V60H56Z'],
  ['fM-40-50A16 16 0 1 1-41-50Z', 'fM-60-14H-20L-8 92H-28L-40 40L-52 92H-72Z', 'SM-26-4L20-26', 'sM20 92V-60', 'fM4-60H56L62-44H-2Z', 'SM4-44L10 0H50L56-44', 'fM30-34C42-18 40-8 30-6C20-8 18-18 30-34Z', 'sM30-78V-94M66-66L78-78M-6-66L-18-78'],
  ['SM-86 92V20C-86-50-30-86 0-92C30-86 86-50 86 20V92', 'SM-86 60C-50 0-20-30 0-92C20-30 50 0 86 60', 'sM-40 92V40C-40 10-14-20 0-34C14-20 40 10 40 40V92', 'fM0-50A15 15 0 1 1-1-50Z'],
  ['fM-34 92L-24-20H24L34 92Z', 'cM-8 60H8V92H-8ZM-6 6H6V34H-6Z', 'fM-34-20V-36H34V-20Z', 'fM0-98L18-66L0-38L-18-66Z', 'sM-44-66H-70M44-66H70M-34-92L-52-104M34-92L52-104', 'SM-60 92H60'],
  ['fM-94 90V20H-66V-14L-50-34L-34-14V30H-16V-50L0-84L16-50V10H36V-20H64V34H94V90Z', 'cM-84 36H-76V46H-84ZM-54 0H-46V12H-54ZM-54 34H-46V46H-54ZM-5-34H5V-20H-5ZM-5 2H5V16H-5ZM-5 40H5V54H-5ZM44-6H54V6H44ZM44 26H54V38H44ZM74 50H84V62H74ZM-84 62H-74V74H-84ZM-54 62H-44V74H-54Z', 'sM-60-60V-76M46-46V-64M80 6V-10'],
  ['fM-46 92V72H46V92ZM-28 72L-14-30H14L28 72Z', 'fM0-86L22-58L0-30L-22-58Z', 'sM-40-80C-60-66-60-44-40-32M40-80C60-66 60-44 40-32', 'sM-62-98C-94-74-94-36-62-14M62-98C94-74 94-36 62-14', 'cM-6 0H6V50H-6Z'],
  ['fM-90 92C-80 40-50 30-30 20L-10-20L16-4L30 24C60 34 84 50 92 92Z', 'cM-6 6C10 30-20 50 0 92H18C6 60 26 40 4 6Z', 'SM0-30C0-70 40-88 56-60M0-30C0-70-40-88-56-60', 'fM56-44C66-30 64-22 56-20C48-22 46-30 56-44ZM-56-44C-46-30-48-22-56-20C-64-22-66-30-56-44Z'],
  ['fM-92-6H62C70 14 46 24 26 26V50L52 74V90H-46V74L-20 50V26C-50 24-84 20-92-6Z', 'fM8-92L70-66L58-36L-4-62Z', 'SM36-54L96-92', 'sM-50-30L-66-52M-28-38L-34-66M-68-20L-92-32'],
  ['fM-70-10C-100-10-98-54-64-52C-60-90-6-96 10-66C40-84 82-60 70-34C100-30 92 0 66 0H-60Z', 'fM8-4L-34 50H-6L-20 98L40 34H12L30-4Z', 'sM-60 18L-72 44M62 16L50 42M84 14L76 32'],
  ['fM-96 92L-30-20H30L96 92Z', 'cM-10-20C-2 10-30 40-14 92H10C0 50 20 20 10-20Z', 'fM0-96C16-78 34-60 22-30H-22C-34-60-16-78 0-96Z', 'fM-56-70A9 9 0 1 1-57-70ZM60-80A11 11 0 1 1 59-80ZM-78-36A6 6 0 1 1-79-36ZM74-40A7 7 0 1 1 73-40Z'],
  ['SM-98 60C-70 30-50 84-22 56S30 30 50 56S84 76 98 56', 'SM-98 88C-70 62-50 104-22 84S30 62 50 84S84 100 98 84', 'fM-90 30C-80-60 0-100 60-56C30-60 14-40 24-20C40-40 70-30 70-6C50-20 30-4 40 20C10 0-50 4-90 30Z'],
  ['fM-96 92L-10-70L14-34L34-56L96 92Z', 'cM-10-70L-34-24L-18-34L-6-16L8-34L14-34Z', 'cM20 20L44 16L52 36L32 46ZM-20 40L2 34L10 56L-12 64ZM46 60L66 56L72 74L52 80ZM-52 64L-34 58L-28 76L-46 82Z', 'fM66-40L88-46L94-24L74-18Z'],
  ['fM-74-86H74V0C74 54 30 82 0 96C-30 82-74 54-74 0Z', 'cM-58-70H58V0C58 42 24 66 0 78C-24 66-58 42-58 0Z', 'fM0-58L14-22H52L22 0L34 38L0 14L-34 38L-22 0L-52-22H-14Z'],
  ['fM0-40L26 0L0 40L-26 0Z', 'sM-40-34C-58-14-58 14-40 34M40-34C58-14 58 14 40 34', 'sM-60-56C-90-24-90 24-60 56M60-56C90-24 90 24 60 56', 'sM-34-60C-14-74 14-74 34-60M-34 60C-14 74 14 74 34 60', 'fM0-98L8-80L0-66L-8-80ZM0 98L8 80L0 66L-8 80Z'],
  ['fM-52 92C-60 20-60-30-30-50C0-40 0 20-6 92Z', 'fM52 92C60 20 60-30 30-50C0-40 0 20 6 92Z', 'cM-32-30C-20-24-18-8-24 4C-38 2-42-18-32-30ZM32-30C20-24 18-8 24 4C38 2 42-18 32-30Z', 'sM0-60V-96M-24-72L-40-98M24-72L40-98', 'SM-86 92H86'],
  ['SM40-66A78 78 0 1 0 74 26', 'fM60-54A9 9 0 1 1 59-54ZM82-14A6 6 0 1 1 81-14Z', 'sM22-36A42 42 0 1 0 40 14'],
  ['SM-88 0C-50 54 50 54 88 0', 'sM-60 30L-74 56M-22 42L-28 72M22 42L28 72M60 30L74 56', 'sM-88-30C-50-60 50-60 88-30'],
];
export function figura(g, id, x, y, k, trazo) {
  g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = g.lineJoin = 'round';
  for (const d of F[id]) { const p = new Path2D(d.slice(1)), t = d[0]; if (t === 'f') g.fill(p, 'evenodd'); else if (t === 'c') { g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(p, 'evenodd'); g.restore(); } else { g.lineWidth = (t === 'S' ? 12 : 7) * (trazo || 1); g.stroke(p); } }
  g.restore();
}
const lz = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
export const FT = "'Grenze Gotisch','Grenze',Georgia,serif", FC = "'Grenze',Georgia,serif";
export const banda = c => c.sil ? 'dobles' : c.bands.map(([a, b]) => a === b ? `${a}` : `${a}–${b}`).join(' · ');
let baseCv = {};
function baseDe(m) { if (baseCv[m]) return baseCv[m]; const b = MAT[m], c = lz(b._n); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b._c), b._n, b._n), 0, 0); return baseCv[m] = c; }
// Grabado: tres capas en blanco sobre transparente (figura, letras, muescas).
// Ilustraciones pintadas: arte/<id>.webp. Si alguna no carga, esa ficha usa la figura grabada.
// ENC desplaza cada pintura para que su motivo caiga entre el nombre y los números.
const ENC = [10, 10, 10, -30, -40, -20, 10, 16, -92, -14, 22, 34, 0, 40, 24, 56, 46, 10, 58, 20, 56, 0, -42, 32, 24, 46, -34, 20, 30, 0, 4, -4], ARTE = {};
export const cargarArte = () => Promise.all(ENC.map((_, id) => new Promise(ok => { const i = new Image(); i.onload = () => { ARTE[id] = i; ok(); }; i.onerror = () => ok(); i.src = `arte/${id}.webp`; })));
function capas(c, n) {
  const A = !!ARTE[c.id], yN = A ? 49 : 54, yB = A ? 436 : 414, yF = A ? 432 : 414;
  const fig = lz(n), let_ = lz(n), k = n / 512; let g = fig.getContext('2d');
  g.scale(k, k); g.fillStyle = g.strokeStyle = '#fff'; if (!A) figura(g, c.id, 256, 206, 1.04);
  g = let_.getContext('2d'); g.scale(k, k); g.fillStyle = g.strokeStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let s = A ? 46 : 52; do { g.font = `700 ${s}px ${FC}`; s -= 2; } while (g.measureText(c.n).width > 440 && s > 24); g.fillText(c.n, 256, yN);
  if (c.k) { g.font = `600 34px ${FC}`; g.fillText(c.k, 256, A ? 384 : 347); }
  g.lineWidth = 6; g.beginPath(); g.arc(80, yF, A ? 36 : 42, 0, 7); g.stroke();
  g.font = `700 ${A ? 74 : 86}px ${FT}`; g.fillText(c.f, 80, yF + 3);
  const b = banda(c); s = A ? (c.sil ? 72 : 88) : c.sil ? 80 : 104; do { g.font = `700 ${s}px ${FT}`; s -= 2; } while (g.measureText(b).width > 290); g.fillText(b, 300, yB);
  return { fig, let_ };
}
export function pintar(cid, n) {
  const c = P.card(cid), gr = GR[c.g], col = TONO[tonoDe(c)], { fig, let_ } = capas(c, n), k = n / 512;
  const teñir = (src, color) => { const t = lz(n), g = t.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, n, n); return t; };
  const cv = lz(n), g = cv.getContext('2d'), off = (cid * 37) % 100; g.drawImage(baseDe(gr.m), -off * k, -off * k, n * 1.25, n * 1.25);
  // medallón hundido con la figura, cartela del nombre y chapa de los números
  const osc = { 'lámpara': '#2a130b', 'taller': '#33200f', 'torre': '#04222a', 'tormenta': '#150e38', 'Canto': '#3d2004', 'Silencio': '#07060c' }[c.g];
  const A = ARTE[cid]; if (A) {
    g.save(); g.scale(k, k); g.fillStyle = osc; g.fillRect(0, 0, 512, 512); g.drawImage(A, 0, ENC[cid], 512, 512); if (ENC[cid] > 18) { const w = g.createLinearGradient(0, 40, 0, ENC[cid] + 40); w.addColorStop(0, osc); w.addColorStop(1, osc + '00'); g.fillStyle = w; g.fillRect(0, 0, 512, ENC[cid] + 40); }
    const v = g.createLinearGradient(0, 300, 0, 512); v.addColorStop(0, osc + '00'); v.addColorStop(0.48, osc + 'd0'); v.addColorStop(1, osc); g.fillStyle = v; g.fillRect(0, 300, 512, 212);
    g.fillStyle = osc + 'e4'; g.beginPath(); g.roundRect(20, 20, 472, 56, 14); g.fill(); g.lineWidth = 2.5; g.strokeStyle = gr.col; g.stroke(); g.beginPath(); g.moveTo(128, 400); g.lineTo(492, 400); g.stroke(); g.fillStyle = osc; g.beginPath(); g.arc(80, 432, 41, 0, 7); g.fill();
    if (c.k) { g.beginPath(); g.roundRect(156, 358, 200, 48, 14); g.fill(); g.stroke(); } g.restore();
  } else {
  g.save(); g.scale(k, k); let r = g.createRadialGradient(256, 208, 20, 256, 208, 152); r.addColorStop(0, col + '55'); r.addColorStop(0.75, osc + 'd8'); r.addColorStop(1, osc); g.fillStyle = osc + 'c8'; g.beginPath(); g.arc(256, 208, 148, 0, 7); g.fill(); g.fillStyle = r; g.fill(); g.lineWidth = 5; g.strokeStyle = col; g.stroke(); g.lineWidth = 2; g.strokeStyle = osc; g.beginPath(); g.arc(256, 208, 153, 0, 7); g.stroke();
  g.fillStyle = osc + 'ea'; g.beginPath(); g.roundRect(20, 22, 472, 62, 16); g.fill(); g.beginPath(); g.roundRect(20, 360, 472, 142, 20); g.fill(); g.lineWidth = 2.5; g.strokeStyle = gr.col; g.stroke();
  if (c.k) { g.fillStyle = osc; g.beginPath(); g.roundRect(156, 320, 200, 50, 14); g.fill(); g.stroke(); } g.restore();
  g.drawImage(teñir(fig, col), 0, 0); g.globalAlpha = 0.45; g.drawImage(teñir(fig, '#ffffff'), 0, 0); g.globalAlpha = 1;
  }
  g.shadowColor = '#000'; g.shadowBlur = 4 * k; g.drawImage(teñir(let_, '#fff3d6'), 0, 0); g.shadowBlur = 0;
  // once muescas (sumas de 2 a 12)
  const mu = lz(n), q = mu.getContext('2d'); q.scale(k, k);
  for (let s = 2; s <= 12; s++) { const x = 256 + (s - 7) * 36, on = c.sil ? 0 : P.inBand(c, s); q.fillStyle = on ? '#fff' : 'rgba(255,255,255,.33)'; q.beginPath(); q.moveTo(x, 470); q.lineTo(x + 13, 482); q.lineTo(x, 496); q.lineTo(x - 13, 482); q.fill(); }
  g.save(); g.scale(k, k); for (let s = 2; s <= 12; s++) { const x = 256 + (s - 7) * 36, on = !c.sil && P.inBand(c, s); g.fillStyle = on ? col : gr.tinta + '99'; g.beginPath(); g.moveTo(x, 470); g.lineTo(x + 13, 482); g.lineTo(x, 496); g.lineTo(x - 13, 482); g.fill(); g.lineWidth = 2; g.strokeStyle = gr.tinta; g.stroke(); } g.restore();
  return { cv, fig, let_, mu, col };
}
const cache = {};
export function cara(cid, n) {
  if (cache[cid]) return cache[cid];
  const c = P.card(cid), gr = GR[c.g], { cv, fig, let_, mu, col } = pintar(cid, n);
  const al = x => x.getContext('2d').getImageData(0, 0, n, n).data, a = al(fig), b = al(let_), m = al(mu), A = ARTE[cid], h = new Float32Array(n * n), base = MAT[gr.m], bn = base._n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, j = i * 4 + 3; const X = x / n * 512, Y = y / n * 512, d = Math.hypot(X - 256, Y - 208), pl = Y > 362 && Y < 500 && X > 22 && X < 490 || Y > 24 && Y < 82 && X > 22 && X < 490, hu = d < 150 ? Math.min(1, (150 - d) / 12) : pl ? 0.5 : 0; if (A) { const br = Math.min(1, Math.min(X, 512 - X, Y, 512 - Y) / 14); h[i] = 0.62 - br * 0.16 + b[j] / 255 * 0.07 + m[j] / 255 * 0.1; continue; } h[i] = 0.62 + (base._h[((y * 0.8) % bn | 0) * bn + ((x * 0.8) % bn | 0)] - 0.5) * 0.09 * (1 - hu) - hu * 0.34 + a[j] / 255 * 0.42 + b[j] / 255 * 0.07 + m[j] / 255 * 0.12; }
  const ao = cavidad(h, n, 1.1, 2, 7), g = cv.getContext('2d'), im = g.getImageData(0, 0, n, n);
  for (let i = 0; i < n * n; i++) { const k = 0.5 + 0.5 * ao[i]; im.data[i * 4] *= k; im.data[i * 4 + 1] *= k; im.data[i * 4 + 2] *= k; }
  g.putImageData(im, 0, 0);
  const em = lz(n), e = em.getContext('2d'); e.fillStyle = '#000'; e.fillRect(0, 0, n, n);
  const t = lz(n), q = t.getContext('2d'); q.drawImage(fig, 0, 0); q.globalAlpha = 0.8; q.drawImage(mu, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, n, n);
  e.filter = `blur(${n / 90}px)`; e.globalAlpha = 0.6; e.drawImage(t, 0, 0); e.filter = 'none'; e.globalAlpha = 1; e.drawImage(t, 0, 0);
  if (A) { // solo emiten las zonas más claras de la pintura: llamas, cristales, ascuas
    const w = lz(n), z = w.getContext('2d'); z.drawImage(A, 0, ENC[cid] * n / 512, n, n); const p = z.getImageData(0, 0, n, n), v = p.data; for (let i = 0; i < v.length; i += 4) { const y = i / 4 / n / n, l = (v[i] * 0.4 + v[i + 1] * 0.5 + v[i + 2] * 0.1) / 255, q = y < 0.16 || y > 0.76 ? 0 : Math.min(1, Math.max(0, (l - 0.66) / 0.28)); v[i] *= q; v[i + 1] *= q; v[i + 2] *= q; } z.putImageData(p, 0, 0); e.globalCompositeOperation = 'lighter'; e.drawImage(w, 0, 0);
  }
  const nt = new THREE.DataTexture(normalDe(h, n, 3 * n / 512), n, n, THREE.RGBAFormat); nt.flipY = false; nt.magFilter = THREE.LinearFilter; nt.minFilter = THREE.LinearMipmapLinearFilter; nt.generateMipmaps = true; nt.anisotropy = 4; nt.needsUpdate = true;
  // La normal va en filas de arriba abajo: el mapa de color y el brillo también, sin voltear.
  const ct = texLienzo(cv), et = texLienzo(em); ct.flipY = et.flipY = false;
  return cache[cid] = { map: ct, normalMap: nt, emissiveMap: et, hs: desenfoque(h, n, n >> 6), n, arte: !!A };
}
const mini = {};
export function miniatura(cid) {
  if (mini[cid]) return mini[cid];
  const c = P.card(cid), n = 224, { cv } = pintar(cid, n), g = cv.getContext('2d');
  g.lineWidth = 7; g.strokeStyle = GR[c.g].col; g.strokeRect(3.5, 3.5, n - 7, n - 7);
  return mini[cid] = cv.toDataURL('image/jpeg', 0.85);
}
export function dorso(n = 512) {
  const cv = lz(n), g = cv.getContext('2d'), k = n / 512, capa = lz(n), q = capa.getContext('2d'); g.drawImage(baseDe('nogal'), 0, 0, n, n);
  g.fillStyle = 'rgba(20,44,40,.62)'; g.fillRect(0, 0, n, n);
  q.scale(k, k); q.translate(256, 256); q.strokeStyle = q.fillStyle = '#fff'; q.lineCap = 'round';
  for (let i = 0; i < 8; i++) { q.save(); q.rotate(i * Math.PI / 4); q.lineWidth = 7; q.beginPath(); q.moveTo(0, -52); q.bezierCurveTo(70, -90, 60, -150, 0, -196); q.bezierCurveTo(-60, -150, -70, -90, 0, -52); q.stroke(); q.beginPath(); q.arc(0, -206, 8, 0, 7); q.fill(); q.restore(); }
  q.lineWidth = 6; for (const r of [52, 118, 226]) { q.beginPath(); q.arc(0, 0, r, 0, 7); q.stroke(); }
  q.beginPath(); q.moveTo(0, -36); q.lineTo(24, 0); q.lineTo(0, 36); q.lineTo(-24, 0); q.fill();
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { q.beginPath(); q.arc(x * 206, y * 206, 20, 0, 7); q.stroke(); }
  const d = q.getImageData(0, 0, n, n).data, h = new Float32Array(n * n); for (let i = 0; i < h.length; i++) h[i] = 0.4 + d[i * 4 + 3] / 255 * 0.5;
  const t = lz(n), w = t.getContext('2d'); w.drawImage(capa, 0, 0); w.globalCompositeOperation = 'source-in'; w.fillStyle = '#e0b566'; w.fillRect(0, 0, n, n); g.drawImage(t, 0, 0);
  const em = lz(n), e = em.getContext('2d'); e.fillStyle = '#000'; e.fillRect(0, 0, n, n); e.globalAlpha = 0.5; e.drawImage(t, 0, 0);
  const nt = new THREE.DataTexture(normalDe(h, n, 4), n, n, THREE.RGBAFormat); nt.magFilter = THREE.LinearFilter; nt.minFilter = THREE.LinearMipmapLinearFilter; nt.generateMipmaps = true; nt.needsUpdate = true;
  const map = texLienzo(cv), emissiveMap = texLienzo(em); map.flipY = emissiveMap.flipY = false;
  return { map, normalMap: nt, emissiveMap };
}
