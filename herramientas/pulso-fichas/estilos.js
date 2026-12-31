import { Capas, N, PI, FT, FC, poli, rr, ci, aro, hueco, junta, linea, rell, txt, espejo, giros, roleo, datos } from './horno.js';
import { semilla, fbm } from '/juego/texturas.js';
const MARFIL = '#fff1cf';
const once = (x0, paso) => Array.from({ length: 11 }, (_, i) => [x0 + i * paso, i + 2]);
const letrero = (k, t, x, y, s, max, mat = 'oro', o = {}) => k.pieza(txt(t, x, y, s, o.f || FC, 700, max), mat, { sigue: 1, h: 0.05, b: 5, tinte: o.tinte, brillo: o.brillo || 0, rug: 0.35, ...o });
// número grande y claro: siempre marfil sobre fondo oscuro
const cifra = (k, t, x, y, s, max = 999, col = MARFIL) => k.pieza(txt(t, x, y, s, FT, 700, max), 'esmalte', { sigue: 1, col, h: 0.05, b: 5, rug: 0.4, brillo: '#4a4030' });
const oscuro = (h, f = 0.2) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * f + 8).toString(16).padStart(2, '0')).join('');
export const ESTILOS = {};

// 1 ---------------------------------------------------------------- CLAUSTRO
{
  const sil = rr(24, 24, 976, 976, 40), G = { 'lámpara': ['barro', 'barro', '#c9a08a'], taller: ['piedra', 'hueso'], torre: ['piedra', 'plata'], tormenta: ['piedraOsc', 'cristal'], Canto: ['piedra', 'oro'], Silencio: ['piedraOsc', 'obsidiana'] };
  const arco = 'M150 700V420C150 240 330 122 512 62C694 122 874 240 874 420V700Z', arquito = (x, y, w, h) => g => { g.beginPath(); g.moveTo(x - w / 2, y + h); g.lineTo(x - w / 2, y + w * 0.6); g.quadraticCurveTo(x - w / 2, y + w * 0.15, x, y); g.quadraticCurveTo(x + w / 2, y + w * 0.15, x + w / 2, y + w * 0.6); g.lineTo(x + w / 2, y + h); g.closePath(); g.fill(); };
  ESTILOS.claustro = { nombre: 'Claustro', sil,
    frente(k, d, img) {
      const [ba, mo, ti] = G[d.c.g]; k.pieza(sil, ba, { h: 0.16, b: 22, tinte: ti }); k.graba(espejo(linea('M24 196H118M24 330H90M118 24V96M300 24V82M24 560H84M24 640H84', 5)), 0.05, '#1c150f', { b: 3, al: 0.5 });
      k.arte(img, d.cid, rell(arco), [150, 62, 724, 640], -0.06);
      k.pieza(linea(arco, 58), mo, { z: 0.1, h: 0.17, b: 26 }).pieza(linea(arco, 13), d.c.g === 'lámpara' ? 'barro' : 'oro', { z: 0.24, h: 0.05, b: 7 }); k.graba(linea(arco, 4), 0.02, null);
      k.arte(img, d.cid, hueco(rell(arco), linea(arco, 58)), [150, 62, 724, 640], -0.06);
      // columnillas con basa y capitel
      k.pieza(espejo(rr(92, 410, 62, 290, 4)), mo, { z: 0.1, h: 0.2, b: 31 }).graba(espejo(linea('M110 440V672M123 440V672M136 440V672', 5)), 0.03, null);
      k.pieza(espejo(poli([[74, 380], [172, 380], [160, 436], [86, 436]])), mo, { z: 0.14, h: 0.16, b: 14 }).pieza(espejo(rr(68, 362, 110, 24, 8)), mo, { z: 0.22, h: 0.1, b: 10 }).pieza(espejo(rr(78, 668, 90, 34, 10)), mo, { z: 0.16, h: 0.14, b: 12 });
      // enjutas: rosetas con gema
      k.pieza(espejo(aro(122, 130, 58, 18)), mo, { z: 0.14, h: 0.1, b: 9 }).graba(espejo(giros(3, ci(0, -26, 22), 122, 130)), 0.08, '#120d0a', { b: 12, al: 0.75 }).pieza(espejo(ci(122, 130, 15)), 'esmalte', { z: 0.14, h: 0.1, b: 15, col: d.col, brillo: 1, rug: 0.08 });
      k.pieza(poli([[512, 20], [556, 62], [512, 112], [468, 62]]), mo, { z: 0.24, h: 0.1, b: 18, r: 'p' }).pieza(poli([[512, 38], [536, 62], [512, 92], [488, 62]]), 'esmalte', { z: 0.3, h: 0.08, b: 16, r: 'p', col: d.col, brillo: 1, rug: 0.06 });
      // dintel y zócalo
      k.pieza(rr(52, 696, 920, 100, 10), mo, { z: 0.18, h: 0.1, b: 12 }).pieza(rr(78, 710, 868, 72, 6), 'esmalte', { z: 0.2, h: 0.01, b: 6, col: '#16110f' }); letrero(k, d.c.n, 512, 746, 62, 820);
      k.pieza(rr(232, 812, 740, 176, 10), 'esmalte', { z: 0.02, h: 0.01, b: 8, col: '#15100e' }).pieza(hueco(rr(222, 802, 760, 196, 14), rr(238, 818, 728, 164, 6)), mo, { z: 0.14, h: 0.1, b: 9 }); cifra(k, d.b, 602, 858, 112, 640);
      for (const [x, s] of once(282, 64)) { const on = d.en(s); k.pieza(arquito(x, 916, 46, 62), on ? 'esmalte' : 'esmalte', { z: on ? 0.05 : -0.04, h: 0.03, b: 10, col: on ? d.col : '#2c241f', brillo: on ? 1 : 0, rug: on ? 0.1 : 0.7 }); }
      k.pieza(ci(130, 892, 94), mo, { z: 0.14, h: 0.14, b: 26 }).pieza(ci(130, 892, 68), 'esmalte', { z: 0.12, h: 0.02, b: 10, col: oscuro(d.col, 0.22) }); cifra(k, d.f, 130, 892, 116);
      if (d.c.k) { k.pieza(rr(382, 640, 260, 60, 12), mo, { z: 0.24, h: 0.08, b: 10 }).pieza(rr(394, 650, 236, 42, 8), 'esmalte', { z: 0.27, h: 0.01, b: 5, col: '#16110f' }); letrero(k, d.c.k, 512, 671, 40, 220, 'esmalte', { col: MARFIL }); }
    },
    dorso(k) { // la bóveda vista desde abajo
      k.pieza(rr(0, 0, N, N, 0), 'piedra', { h: 0.16, b: 26 }).pieza(rr(84, 84, 856, 856, 10), 'esmalte', { z: -0.1, h: 0.03, b: 60, col: '#1c3768', rug: 0.45 }); const r = semilla(4);
      k.pieza(g => { for (let i = 0; i < 150; i++) { const x = 100 + r() * 824, y = 100 + r() * 824, s = 3 + r() * 8; g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * PI / 4, q = j % 2 ? s * 0.4 : s; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } }, 'oro', { sigue: 1, h: 0.03, b: 4 });
      const ne = (f, w, z) => { k.pieza(f(w), 'piedra', { z, h: 0.2, b: w / 2 }); k.pieza(f(w * 0.24), 'oro', { z: z + 0.17, h: 0.05, b: w * 0.12 }); };
      ne(w => giros(4, linea('M0 0L-420 -420', w)), 34, 0.02); ne(w => giros(4, linea('M0 -420L177 -177M0 -420L-177 -177M-420 -420L0 -250M420 -420L0 -250', w)), 28, 0); ne(w => giros(4, linea('M0 0V-420', w)), 40, 0.04); ne(w => giros(8, linea('M0 -250L177 -177', w)), 30, 0.03);
      const cl = (f, R) => k.pieza(f(R), 'piedra', { z: 0.14, h: 0.14, b: R * 0.5 }).pieza(f(R * 0.62), 'oro', { z: 0.24, h: 0.08, b: R * 0.3 }); cl(R => giros(8, ci(0, -250, R)), 34); cl(R => giros(4, ci(-177, -177, R)), 30); void 0;
      k.pieza(ci(512, 512, 128), 'piedra', { z: 0.14, h: 0.18, b: 34 }).pieza(giros(8, g => { g.beginPath(); g.ellipse(0, -92, 20, 28, 0, 0, 7); g.fill(); }), 'oro', { z: 0.26, h: 0.07, b: 16 }).pieza(ci(512, 512, 66), 'oro', { z: 0.26, h: 0.08, b: 14 }).pieza(giros(8, poli([[0, 0], [-20, -48], [20, -48]])), 'esmalte', { z: 0.26, h: 0.16, b: 24, r: 'p', col: '#c9fff4', brillo: '#7fd8cc', rug: 0.05 });
      k.pieza(hueco(rr(0, 0, N, N, 0), rr(92, 92, 840, 840, 8)), 'piedra', { z: 0.06, h: 0.18, b: 30 }).pieza(hueco(rr(80, 80, 864, 864, 12), rr(94, 94, 836, 836, 8)), 'oro', { z: 0.2, h: 0.05, b: 7 }); k.graba(g => { for (let i = 0; i < 4; i++) { g.save(); g.translate(512, 512); g.rotate(i * PI / 2); for (let j = -7; j <= 7; j++) arquito(j * 56, -470, 32, 32)(g); g.restore(); } }, 0.1, '#1a1410', { b: 9, al: 0.6 });
    } };
}
// 2 ---------------------------------------------------------------- ORFEBRE
{
  const sil = junta(rr(52, 52, 920, 920, 150), espejo(junta(ci(150, 150, 112))), ci(158, 872, 122), ci(866, 872, 112)), G = { 'lámpara': ['barro', 'cobre', '#5a2417'], taller: ['bronce', 'oroViejo', '#3f2a16'], torre: ['plata', 'plata', '#0c4450'], tormenta: ['plata', 'oro', '#2c1f66'], Canto: ['oro', 'oro', '#7a1f2a'], Silencio: ['obsidiana', 'plata', '#120f22'] };
  const el = (a, b) => g => { g.beginPath(); g.ellipse(512, 392, a, b, 0, 0, 7); g.fill(); }, perlas = (a, b, n, r) => g => { for (let i = 0; i < n; i++) { const t = i / n * 2 * PI; g.beginPath(); g.arc(512 + Math.cos(t) * a, 392 + Math.sin(t) * b, r, 0, 7); g.fill(); } };
  const cinta = o => rell(`M${96 + o} ${668 + o}Q512 ${756 + o} ${928 - o} ${668 + o}L${940 - o} ${762 - o}Q512 ${852 - o} ${84 + o} ${762 - o}Z`);
  ESTILOS.orfebre = { nombre: 'Orfebre', sil,
    frente(k, d, img) {
      const [ba, fi, es] = G[d.c.g]; k.pieza(sil, ba, { h: 0.16, b: 24 }).pieza(junta(rr(90, 90, 844, 844, 116), espejo(ci(150, 150, 76))), 'esmalte', { z: 0.02, h: 0.02, b: 12, col: es, rug: 0.16 });
      const f = junta(espejo(g => { roleo(g, 118, 250, 1.05, -1.25); roleo(g, 236, 112, 0.8, 0.12, -1); roleo(g, 104, 560, 0.9, -1.75, -1); })); k.pieza(f, fi, { z: 0.03, h: 0.15, b: 9 });
      k.arte(img, d.cid, el(366, 298), [146, 94, 732, 596], -0.05); k.pieza(hueco(el(396, 328), el(356, 288)), fi, { z: 0.1, h: 0.16, b: 20 }).pieza(perlas(377, 309, 76, 11), d.c.g === 'lámpara' ? 'barro' : 'hueso', { z: 0.24, h: 0.09, b: 11, rug: 0.18 });
      const gema = (x, y, r) => { k.pieza(giros(8, ci(0, -r * 1.12, r * 0.26), x, y), fi, { z: 0.16, h: 0.12, b: 7 }).pieza(ci(x, y, r * 1.12), fi, { z: 0.16, h: 0.08, b: 8 }).pieza(ci(x, y, r * 0.88), 'esmalte', { z: 0.16, h: 0.2, b: r * 0.85, col: d.col, brillo: oscuro(d.col, 0.45), rug: 0.04 }); }; if (d.c.g !== 'lámpara') { gema(150, 150, 40); gema(874, 150, 40); } if (d.c.g === 'tormenta' || d.c.g === 'Canto' || d.sil) { gema(512, 78, 34); }
      // cinta esmaltada con el nombre siguiendo la curva
      k.pieza(espejo(poli([[60, 716], [150, 700], [150, 800], [60, 822], [92, 768]])), fi, { z: 0.08, h: 0.1, b: 9 }); k.pieza(cinta(0), fi, { z: 0.18, h: 0.12, b: 11 }).pieza(cinta(13), 'esmalte', { z: 0.24, h: 0.02, b: 8, col: '#190f14', rug: 0.2 });
      const tx = d.c.n, arc = g => { let s = 66; do { g.font = `700 ${s}px ${FC}`; s -= 2; } while (g.measureText(tx).width > 730); g.textAlign = 'left'; let x = 512 - g.measureText(tx).width / 2; for (const ch of tx) { const w = g.measureText(ch).width, u = (x + w / 2 - 512) / 416; g.save(); g.translate(x + w / 2, 780 - u * u * 43); g.rotate(-u * 0.2); g.fillText(ch, -w / 2, 0); g.restore(); x += w; } }; k.pieza(arc, 'oro', { sigue: 1, h: 0.05, b: 5 });
      k.pieza(rr(300, 836, 610, 118, 59), fi, { z: 0.12, h: 0.14, b: 13 }).pieza(rr(316, 852, 578, 86, 43), 'esmalte', { z: 0.18, h: 0.02, b: 9, col: '#190f14', rug: 0.2 }); cifra(k, d.b, 605, 888, 92, 520);
      for (const [x, s] of once(368, 47.4)) { const on = d.en(s); k.pieza(ci(x, 952, 19), fi, { z: 0.2, h: 0.08, b: 9 }).pieza(ci(x, 952, 13), 'esmalte', { z: 0.22, h: on ? 0.12 : 0.02, b: 13, col: on ? d.col : '#1b1216', brillo: on ? 1 : 0, rug: 0.06 }); }
      k.pieza(giros(12, ci(0, -106, 20), 158, 872), fi, { z: 0.16, h: 0.12, b: 12 }).pieza(ci(158, 872, 108), fi, { z: 0.18, h: 0.16, b: 22 }).pieza(ci(158, 872, 80), 'esmalte', { z: 0.22, h: 0.12, b: 80, col: oscuro(d.col, 0.3), rug: 0.05 }); cifra(k, d.f, 158, 872, 136);
      if (d.c.k) { k.pieza(rr(392, 628, 240, 62, 31), fi, { z: 0.22, h: 0.1, b: 11 }).pieza(rr(404, 639, 216, 40, 20), 'esmalte', { z: 0.27, h: 0.01, b: 5, col: '#190f14' }); letrero(k, d.c.k, 512, 659, 38, 196, 'esmalte', { col: MARFIL }); }
    },
    dorso(k) {
      k.pieza(rr(0, 0, N, N, 0), 'oro', { h: 0.12, b: 20 }).pieza(rr(96, 96, 832, 832, 116), 'esmalte', { z: -0.02, h: 0.03, b: 14, col: '#132a5c', rug: 0.12 });
      k.pieza(giros(4, junta(...[1, -1].map(s => g => { g.scale(s, 1); roleo(g, 60, -386, 1.25, 0.5, 1); }))), 'oro', { z: 0.02, h: 0.15, b: 9 });
      const pe = 'M0 -120C120 -170 110 -300 0 -372C-110 -300 -120 -170 0 -120Z'; k.pieza(giros(8, rell(pe)), 'oro', { z: 0.06, h: 0.12, b: 12 }).pieza(giros(8, g => { g.translate(0, -238); g.scale(0.72, 0.72); g.translate(0, 238); g.fill(new Path2D(pe)); }), 'esmalte', { z: 0.08, h: 0.06, b: 40, col: '#7c1f36', rug: 0.1 }).pieza(giros(8, g => { g.lineWidth = 7; g.beginPath(); g.moveTo(0, -150); g.lineTo(0, -320); g.stroke(); for (const s of [-1, 1]) for (const y of [-190, -230, -270]) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(s * 24, y - 12, s * 34, y - 34); g.stroke(); } }), 'oro', { sigue: 1, h: 0.05, b: 4 });
      k.pieza(giros(8, ci(0, -392, 24), 512, 512, PI / 8), 'hueso', { z: 0.08, h: 0.16, b: 24, rug: 0.15 }).pieza(giros(24, ci(0, -142, 15)), 'hueso', { z: 0.14, h: 0.1, b: 15, rug: 0.15 });
      k.pieza(ci(512, 512, 124), 'oro', { z: 0.16, h: 0.14, b: 26 }).pieza(giros(8, ci(0, -104, 18)), 'oro', { z: 0.24, h: 0.14, b: 12 }).pieza(ci(512, 512, 86), 'esmalte', { z: 0.22, h: 0.24, b: 84, col: '#8ff0e0', brillo: '#3f9a90', rug: 0.03 });
      k.pieza(giros(4, junta(ci(-362, -362, 62))), 'oro', { z: 0.14, h: 0.12, b: 14 }).pieza(giros(4, ci(-362, -362, 42)), 'esmalte', { z: 0.18, h: 0.18, b: 40, col: '#c33a52', brillo: '#3a0c14', rug: 0.04 });
    } };
}
// 3 ---------------------------------------------------------------- FUNDICIÓN
{
  const oc = (m, c, y1 = N - m) => [[m + c, m], [N - m - c, m], [N - m, m + c], [N - m, y1 - c], [N - m - c, y1], [m + c, y1], [m, y1 - c], [m, m + c]], mu = once(512 - 5 * 62, 62);
  const sil = hueco(poli(oc(26, 110)), g => mu.forEach(([x]) => { g.beginPath(); g.moveTo(x - 19, 1010); g.lineTo(x - 13, 966); g.lineTo(x + 13, 966); g.lineTo(x + 19, 1010); g.fill(); })), G = { 'lámpara': ['barro', 'hierro'], taller: ['bronce', 'oroViejo'], torre: ['plata', 'hierro', '#7f99a3'], tormenta: ['hierro', 'plata'], Canto: ['oro', 'bronce'], Silencio: ['hierro', 'obsidiana', '#4a4652'] };
  const remache = (k, x, y, r, m) => k.pieza(ci(x, y, r * 1.35), 'hierro', { z: 0.1, h: 0.03, b: 6 }).pieza(ci(x, y, r), m, { z: 0.12, h: 0.14, b: r });
  ESTILOS.fundicion = { nombre: 'Fundición', sil,
    frente(k, d, img) {
      const [ba, se] = G[d.c.g], ti = d.c.g === 'torre' ? '#d3e2e6' : undefined; k.pieza(sil, ba, { h: 0.2, b: 30, tinte: ti }).pieza(hueco(poli(oc(62, 96, 940)), poli(oc(76, 92, 926))), se === 'obsidiana' ? 'hierro' : 'oro', { z: 0.16, h: 0.06, b: 7 });
      const v = [[190, 104], [834, 104], [900, 170], [900, 606], [834, 672], [190, 672], [124, 606], [124, 170]], va = v.map(([x, y]) => [512 + (x - 512) * 0.905, 388 + (y - 388) * 0.87]); k.pieza(poli(v), se, { z: 0.16, h: 0.16, b: 30, r: 'p' }).arte(img, d.cid, poli(va), [160, 141, 704, 494], -0.04); k.pieza(hueco(poli(va), g => { g.translate(512, 388); g.scale(0.972, 0.962); g.translate(-512, -388); poli(va)(g); }), 'oro', { z: 0.16, h: 0.05, b: 6 });
      for (const [x, y] of [[112, 112], [912, 112]]) remache(k, x, y, 27, 'oro'); for (const [x, y] of [[512, 122], [142, 388], [882, 388]]) remache(k, x, y, 13, 'oro');
      k.pieza(poli([[92, 662], [932, 662], [968, 712], [932, 762], [92, 762], [56, 712]]), se, { z: 0.22, h: 0.12, b: 16, r: 'p' }).pieza(poli([[112, 678], [912, 678], [938, 712], [912, 746], [112, 746], [86, 712]]), 'esmalte', { z: 0.24, h: 0.01, b: 5, col: '#141317', rug: 0.5 }); letrero(k, d.c.n, 512, 712, 62, 720, 'oro'); remache(k, 116, 712, 11, 'oro'); remache(k, 908, 712, 11, 'oro');
      const hx = (x, y, R, a = 0) => Array.from({ length: 6 }, (_, i) => [x + Math.cos(a + i * PI / 3) * R, y + Math.sin(a + i * PI / 3) * R]);
      k.pieza(poli([[300, 782], [916, 782], [946, 812], [946, 896], [916, 926], [300, 926]]), se, { z: 0.16, h: 0.12, b: 14, r: 'p' }).pieza(poli([[300, 798], [908, 798], [930, 820], [930, 888], [908, 910], [300, 910]]), 'esmalte', { z: 0.16, h: 0.01, b: 5, col: '#141317', rug: 0.5 }); cifra(k, d.b, 616, 854, 116, 560);
      k.pieza(poli(hx(186, 850, 124)), 'oro', { z: 0.2, h: 0.08, b: 10 }).pieza(poli(hx(186, 850, 112)), se, { z: 0.22, h: 0.18, b: 30, r: 'p' }).pieza(ci(186, 850, 74), 'esmalte', { z: 0.26, h: 0.02, b: 10, col: oscuro(d.col, 0.24), rug: 0.3 }); cifra(k, d.f, 186, 850, 122);
      for (const [x, s] of mu) { const on = d.en(s); k.pieza(poli([[x, 934], [x + 17, 950], [x, 966], [x - 17, 950]]), 'esmalte', { z: on ? 0.2 : 0.1, h: 0.05, b: 14, r: 'p', col: on ? d.col : '#1a191d', brillo: on ? 1 : 0, rug: 0.15 }); }
      if (d.c.k) { k.pieza(poli([[402, 614], [622, 614], [646, 642], [622, 670], [402, 670], [378, 642]]), se, { z: 0.3, h: 0.08, b: 10, r: 'p' }).pieza(poli([[410, 623], [614, 623], [630, 642], [614, 661], [410, 661], [394, 642]]), 'esmalte', { z: 0.32, h: 0.01, b: 4, col: '#141317' }); letrero(k, d.c.k, 512, 642, 38, 200, 'esmalte', { col: MARFIL }); }
    },
    dorso(k) {
      k.pieza(rr(0, 0, N, N, 0), 'hierro', { h: 0.2, b: 30 }).pieza(hueco(poli(oc(74, 100)), poli(oc(92, 94))), 'oro', { z: 0.16, h: 0.07, b: 9 }).pieza(ci(512, 512, 372), 'hierro', { z: -0.02, h: 0.05, b: 20, tinte: '#ffffff', col: '#3c3e45' }).pieza(aro(512, 512, 372, 34), 'bronce', { z: 0.12, h: 0.14, b: 15 });
      for (let i = 0; i < 11; i++) { const a = -PI / 2 + i / 11 * 2 * PI; k.pieza(g => { g.translate(512 + Math.cos(a) * 316, 512 + Math.sin(a) * 316); g.rotate(a + PI / 2); poli([[0, -30], [20, 0], [0, 30], [-20, 0]])(g); }, 'esmalte', { z: 0.04, h: 0.08, b: 18, r: 'p', col: '#ff9a3c', brillo: '#a8420c', rug: 0.15 }); }
      const est = R => g => { for (const a of [0, PI / 4]) { g.save(); g.translate(512, 512); g.rotate(a); g.beginPath(); g.rect(-R, -R, 2 * R, 2 * R); g.fill(); g.restore(); } }; k.pieza(est(186), 'oro', { z: 0.06, h: 0.12, b: 14 }).pieza(est(166), 'hierro', { z: 0.12, h: 0.04, b: 8 }).pieza(giros(8, poli([[0, -236], [34, -100], [0, -70], [-34, -100]])), 'bronce', { z: 0.12, h: 0.18, b: 30, r: 'p' }).pieza(ci(512, 512, 92), 'oro', { z: 0.2, h: 0.12, b: 16 }).pieza(ci(512, 512, 68), 'hierro', { z: 0.2, h: 0.02, b: 8 });
      // dos dados en el centro, el claro y el turbio
      for (const [x, y, a, c, ps] of [[490, 494, -0.25, '#efe2c4', [[0, 0]]], [538, 536, 0.35, '#6e6a80', [[-11, -11], [11, 11]]]]) { k.pieza(g => { g.translate(x, y); g.rotate(a); rr(-27, -27, 54, 54, 11)(g); }, 'esmalte', { z: 0.26, h: 0.1, b: 12, col: c, rug: 0.35 }).graba(g => { g.translate(x, y); g.rotate(a); ps.forEach(([u, v]) => ci(u, v, 6)(g)); }, 0.04, '#120c0a'); }
      for (const [x, y] of [[128, 128], [896, 128], [128, 896], [896, 896]]) remache(k, x, y, 32, 'oro'); for (const [x, y] of [[512, 60], [512, 964], [60, 512], [964, 512]]) remache(k, x, y, 15, 'bronce');
    } };
}
// 4 ---------------------------------------------------------------- CÓDICE
{
  const sil = rr(26, 26, 972, 972, 46), G = { 'lámpara': ['cuero', 'cobre', 0], taller: ['cuero', 'oroViejo', 1], torre: ['cuero', 'plata', 1, '#1c3a44'], tormenta: ['cuero', 'plata', 1, '#2b2150'], Canto: ['cuero', 'oro', 1, '#6e1c24'], Silencio: ['cuero', 'hierro', 0, '#16141c'] };
  const cant = o => giros(4, g => { g.translate(-512, -512); g.fill(new Path2D(`M${26 + o} ${190 - o * 1.4}V${74 + o * 0.4}Q${26 + o} ${26 + o} ${74 + o * 0.4} ${26 + o}H${190 - o * 1.4}Q${176 - o} ${72} ${132 - o} ${84}Q${128} ${128 - o * 0.4} ${84} ${132 - o}Q${72} ${176 - o} ${26 + o} ${190 - o * 1.4}Z`)); });
  ESTILOS.codice = { nombre: 'Códice', sil,
    frente(k, d, img) {
      const [ba, me, pan, ct] = G[d.c.g], osc = d.sil, tinta = osc ? '#d8ccff' : '#3a1a0e', rojo = osc ? '#8f7be0' : '#a82a1c', az = osc ? '#5b5290' : '#1f4a86', ve = osc ? '#3f5a58' : '#3d6b34'; k.pieza(sil, ba, { h: 0.12, b: 20, col: ct }); k.pieza(rr(58, 58, 908, 908, 16), osc ? 'pizarra' : 'perg', { z: 0.08, h: 0.03, b: 10, tinte: d.c.g === 'lámpara' ? '#e6cfa6' : undefined });
      // orla pintada: tallo, hojas y pan de oro
      const r = semilla(d.cid + 3), tallos = [['M118 640C70 540 170 500 118 400S66 270 118 170', 0], ['M170 112C280 70 330 152 440 112S600 72 700 112S850 146 906 108', 0], ['M910 170C944 260 884 330 912 430S944 560 908 640', 0]], hs = [[], [], [], []];
      for (const [t] of tallos) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', t); const L = p.getTotalLength(); for (let s = 24, i = 0; s < L; s += 34, i++) { const a = p.getPointAtLength(s), b = p.getPointAtLength(s + 2); hs[i % 4].push([a.x, a.y, Math.atan2(b.y - a.y, b.x - a.x), i % 2 ? 1 : -1]); } }
      const hoja = l => g => l.forEach(([x, y, a, s]) => { g.save(); g.translate(x, y); g.rotate(a + s * 0.95); g.fill(new Path2D('M0 0C8 -16 26 -18 40 0C26 18 8 16 0 0Z')); g.restore(); }), flor = l => g => l.forEach(([x, y, a, s]) => { g.save(); g.translate(x + Math.cos(a + s * PI / 2) * 24, y + Math.sin(a + s * PI / 2) * 24); for (let i = 0; i < 5; i++) { g.rotate(PI * 0.4); g.beginPath(); g.arc(0, -9, 7.5, 0, 7); g.fill(); } g.restore(); });
      k.graba(junta(...tallos.map(t => linea(t[0], 6))), 0.004, ve, { al: 1 }).graba(hoja(hs[0]), 0.004, ve, { al: 1 }).graba(hoja(hs[2]), 0.004, az, { al: 1 }).graba(flor(hs[1]), 0.004, rojo, { al: 1 }).pieza(flor(hs[3]), pan ? 'oro' : 'esmalte', { sigue: 1, h: 0.03, b: 6, col: '#c08a4a' }); void r;
      const vent = rr(168, 158, 688, 480, 8); k.pieza(rr(150, 140, 724, 516, 12), pan ? 'oro' : 'esmalte', { z: 0.1, h: 0.05, b: 8, col: rojo }).pieza(hueco(rr(158, 148, 708, 500, 10), vent), 'esmalte', { z: 0.13, h: 0.01, b: 3, col: rojo, rug: 0.5 }).arte(img, d.cid, vent, [168, 158, 688, 480], 0.05);
      // capitular y nombre a tinta
      const [i0, ...re] = d.c.n, res = re.join(''); k.pieza(rr(92, 662, 116, 116, 6), pan ? 'oro' : 'esmalte', { z: 0.1, h: 0.05, b: 7, col: '#8a5a34' }).pieza(rr(103, 673, 94, 94, 3), 'esmalte', { z: 0.13, h: 0.01, b: 3, col: d.c.t === 'Agua' || d.c.t === 'Aire' ? az : rojo, rug: 0.45 }).pieza(txt(i0, 150, 720, 100, FC, 700), pan ? 'oro' : 'esmalte', { sigue: 1, h: 0.05, b: 6, col: MARFIL });
      let sz = 92; k.graba(g => { g.textAlign = 'left'; do { g.font = `700 ${sz}px ${FT}`; sz -= 2; } while (g.measureText(res).width > 690); g.fillText(res, 222, 750); }, 0.012, tinta, { al: 0.96 }); k.graba(linea('M222 774H916', 3), 0.004, rojo, { al: 0.8 });
      k.graba(txt(d.b, 600, 846, 124, FT, 700, 620), 0.014, tinta, { al: 0.97 }); for (const [x, s] of once(330, 54)) { const on = d.en(s), q = poli([[x, 908], [x + 21, 932], [x, 956], [x - 21, 932]]); if (on) k.pieza(q, 'esmalte', { sigue: 1, h: 0.035, b: 9, col: rojo, rug: 0.25, brillo: oscuro(rojo, 0.35) }); else k.graba(hueco(q, poli([[x, 915], [x + 15, 932], [x, 949], [x - 15, 932]])), 0.006, tinta, { al: 0.7 }); }
      if (d.c.k) { k.pieza(rr(396, 618, 232, 58, 8), osc ? 'pizarra' : 'perg', { z: 0.16, h: 0.03, b: 6 }).graba(hueco(rr(400, 622, 224, 50, 7), rr(405, 627, 214, 40, 5)), 0.005, rojo, { al: 1 }).graba(txt(d.c.k, 512, 647, 42, FC, 700, 200), 0.01, tinta, { al: 1 }); }
      k.pieza(cant(0), me, { z: 0.14, h: 0.1, b: 11 }).graba(cant(20), 0.03, null, { b: 5 }).pieza(giros(4, ci(-436, -436, 17)), me, { z: 0.22, h: 0.12, b: 17 });
      // lacre con la fuerza
      const la = (x, y, R) => g => { g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * 2 * PI, q = R * (1 + (fbm(Math.cos(a) * 1.6 + 9 + d.cid, Math.sin(a) * 1.6 + 9, 256, 3, 2) - 0.5) * 0.3); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }, lc = osc ? '#3b2f78' : { Luz: '#a8741a', Lumbre: '#a52a18', Agua: '#1f5590', Piedra: '#7a5a38', Aire: '#2f7568' }[d.c.t] || '#8c1f2c';
      k.pieza(la(174, 878, 104), 'esmalte', { z: 0.2, h: 0.13, b: 30, col: lc, rug: 0.22 }).graba(ci(174, 878, 72), 0.05, null, { b: 10 }).pieza(hueco(ci(174, 878, 76), ci(174, 878, 68)), 'esmalte', { sigue: 1, h: 0.02, b: 4, col: lc, rug: 0.22 }); cifra(k, d.f, 174, 878, 122);
    },
    dorso(k) { // encuadernación en cuero con hierros dorados
      const cu = '#4a1f1a'; k.pieza(rr(0, 0, N, N, 0), 'cuero', { h: 0.12, b: 24, col: cu }); const fil = (m, w) => hueco(rr(m, m, N - 2 * m, N - 2 * m, 14), rr(m + w, m + w, N - 2 * m - 2 * w, N - 2 * m - 2 * w, 10)); for (const [m, w] of [[96, 8], [114, 4], [214, 6], [228, 3]]) k.graba(fil(m, w), 0.03, null, { b: 4 }).pieza(fil(m + 1, w - 2), 'oro', { sigue: 1, h: 0.012, b: 3, rug: 0.4 });
      k.graba(giros(4, g => { for (let j = -3; j <= 3; j++) { g.save(); g.translate(j * 84, -350); for (let i = 0; i < 4; i++) { g.rotate(PI / 2); g.fill(new Path2D('M0 -6C16 -14 14 -30 0 -36C-14 -30 -16 -14 0 -6Z')); } g.restore(); } }), 0.05, '#1f0a08', { b: 7, al: 0.55 }).pieza(giros(4, g => { for (let j = -3; j <= 2; j++) ci(j * 84 + 42, -350, 8)(g); }), 'oro', { sigue: 1, h: 0.02, b: 6, rug: 0.4 });
      k.pieza(giros(4, junta(...[1, -1].map(s => g => { g.scale(s, 1); roleo(g, 6, -196, 0.86, 0.18, -1); }))), 'oro', { sigue: 1, h: 0.03, b: 6, rug: 0.38 });
      const al = 'M0 -168C96 -120 96 120 0 168C-96 120 -96 -120 0 -168Z'; k.pieza(g => { g.translate(512, 512); g.fill(new Path2D(al)); g.rotate(PI / 2); g.fill(new Path2D(al)); }, 'cuero', { z: 0.14, h: 0.08, b: 18, col: '#6b2a20' }).pieza(g => { g.translate(512, 512); g.lineWidth = 8; const p = new Path2D(al); g.stroke(p); g.rotate(PI / 2); g.stroke(p); }, 'oro', { z: 0.17, h: 0.05, b: 4 }).pieza(giros(8, rell('M0 -58C22 -72 20 -104 0 -122C-20 -104 -22 -72 0 -58Z')), 'oro', { z: 0.2, h: 0.04, b: 9 }).pieza(ci(512, 512, 52), 'oro', { z: 0.2, h: 0.1, b: 13 }).pieza(ci(512, 512, 35), 'esmalte', { z: 0.24, h: 0.14, b: 34, col: '#8ff0e0', brillo: '#3f9a90', rug: 0.04 });
      k.pieza(cant(0), 'oroViejo', { z: 0.14, h: 0.12, b: 13 }).graba(cant(22), 0.035, null, { b: 5 }).pieza(giros(4, ci(-432, -432, 21)), 'oro', { z: 0.24, h: 0.14, b: 21 });
    } };
}
// 5 ---------------------------------------------------------------- ESENCIA VIVA
{
  const sil = g => { g.beginPath(); for (let i = 0; i <= 720; i++) { const a = i / 720 * 2 * PI, c = Math.cos(a), s = Math.sin(a), R = 486 / (Math.abs(c) ** 7 + Math.abs(s) ** 7) ** (1 / 7) * (1 + (fbm(c * 3 + 9, s * 3 + 9, 256, 3, 5) - 0.5) * 0.045); g.lineTo(512 + c * R, 512 + s * R); } g.fill(); };
  const G = { 'lámpara': ['barro', '#7d5547', 2], taller: ['pizarra', null, 3], torre: ['pizarra', null, 4], tormenta: ['obsidiana', null, 5], Canto: ['pizarra', null, 5], Silencio: ['obsidiana', null, 3] };
  // raíces que nacen abajo y abrazan la ventana
  function raices(sem, n, w0) { const r = semilla(sem), l = []; const crece = (x, y, a, w, vida, giro) => { const p = [[x, y, w]]; for (let i = 0; i < vida; i++) { const cx = x - 512, cy = y - 388, en = Math.max(Math.abs(cx) / 402, Math.abs(cy) / 298), tan = Math.atan2(cy, cx) + giro * PI / 2; let da = tan - a; da = Math.atan2(Math.sin(da), Math.cos(da)); a += da * 0.14 + (r() - 0.5) * 0.2 + (en < 1.09 ? giro * -0.2 : en > 1.18 ? giro * 0.2 : 0); x += Math.cos(a) * 11; y += Math.sin(a) * 11; w *= 0.978; p.push([x, y, w]); if (w > 9 && r() < 0.07) crece(x, y, a + (r() < 0.5 ? -1 : 1) * (0.45 + r() * 0.4), w * 0.55, vida * 0.2 | 0, giro); } l.push(p); }; for (let i = 0; i < n; i++) for (const s of [-1, 1]) crece(512 + s * (150 + i * 62), 742 - i * 8, s > 0 ? -0.2 : PI + 0.2, w0 * (1 - i * 0.16), 74 + n * 9 - i * 14, -s); return l; }
  const pinta = (l, k) => g => { for (const p of l) for (let i = 1; i < p.length; i++) { g.lineWidth = Math.max(1.6, p[i][2] * k); g.beginPath(); g.moveTo(p[i - 1][0], p[i - 1][1]); g.lineTo(p[i][0], p[i][1]); g.stroke(); } };
  const vent = m => g => { g.beginPath(); for (let i = 0; i <= 360; i++) { const a = i / 360 * 2 * PI, c = Math.cos(a), s = Math.sin(a), R = 1 / (Math.abs(c) ** 4.4 + Math.abs(s) ** 4.4) ** (1 / 4.4); g.lineTo(512 + c * R * (392 + m), 388 + s * R * (290 + m)); } g.fill(); };
  const esq = (x, y, w, h, i) => poli([[x - w / 2, y], [x - w * 0.42, y - h * 0.7], [x + (i % 2 ? 4 : -4), y - h], [x + w * 0.42, y - h * 0.62], [x + w / 2, y]]);
  ESTILOS.esencia = { nombre: 'Esencia viva', sil,
    frente(k, d, img) {
      const [ba, ti, n] = G[d.c.g]; k.pieza(sil, ba, { h: 0.16, b: 44, tinte: ti || undefined }); const l = raices(11 + d.cid, Math.min(3, n - 1), 20 + n * 3), m = d.c.g === 'Canto' ? 'oro' : d.c.g === 'torre' ? 'plata' : ba; k.pieza(pinta(l, 1.5), m, { sigue: 1, h: 0.12, b: 13, tinte: ti || undefined });
      k.arte(img, d.cid, vent(0), [120, 98, 784, 580], -0.05).pieza(hueco(vent(20), vent(-8)), m, { z: 0.12, h: 0.14, b: 14, tinte: ti || undefined }).pieza(hueco(vent(4), vent(-3)), 'esmalte', { z: 0.2, h: 0.03, b: 4, col: d.col, brillo: 1, rug: 0.1 }).pieza(pinta(l, 0.36), 'esmalte', { sigue: 1, h: 0.01, b: 3, col: d.col, brillo: 1, rug: 0.2 });
      k.pieza(rell('M84 742C84 690 150 682 250 682H774C874 682 940 690 940 742C940 792 874 800 774 800H250C150 800 84 792 84 742Z'), m, { z: 0.16, h: 0.14, b: 20, tinte: ti || undefined }).pieza(rell('M112 742C112 708 170 702 256 702H768C854 702 912 708 912 742C912 776 854 782 768 782H256C170 782 112 776 112 742Z'), 'esmalte', { z: 0.22, h: 0.01, b: 8, col: '#0b0a10', rug: 0.3 }); letrero(k, d.c.n, 512, 742, 64, 740, 'esmalte', { col: MARFIL, brillo: '#4a4030' });
      k.pieza(rr(262, 812, 680, 176, 60), 'esmalte', { z: 0.02, h: 0.01, b: 20, col: '#0b0a10', rug: 0.35 }); cifra(k, d.b, 604, 862, 112, 600);
      for (const [x, s] of once(316, 57.6)) { const on = d.en(s), i = s; k.pieza(esq(x, 984, 40, on ? 74 : 26, i), 'esmalte', { z: 0.04, h: on ? 0.16 : 0.05, b: 16, r: 'p', col: on ? d.col : '#2a2834', brillo: on ? 1 : 0, rug: 0.08 }); }
      const go = (R, q) => poli([[150, 884 - R * 1.24], [150 + R * 0.86, 884 - R * 0.5], [150 + R * 0.8, 884 + R * 0.62], [150, 884 + R * 1.1], [150 - R * 0.8, 884 + R * 0.62], [150 - R * 0.86, 884 - R * 0.5]].map(([x, y]) => [x, y + (q || 0)])); k.pieza(go(108), m, { z: 0.14, h: 0.14, b: 18, tinte: ti || undefined }).pieza(go(92), 'esmalte', { z: 0.2, h: 0.03, b: 5, col: d.col, brillo: 1, rug: 0.1 }).pieza(go(84), 'esmalte', { z: 0.2, h: 0.14, b: 44, r: 'p', col: oscuro(d.col, 0.26), rug: 0.05 }); cifra(k, d.f, 150, 884, 118);
      if (d.c.k) { k.pieza(rr(394, 640, 236, 56, 28), m, { z: 0.24, h: 0.09, b: 12, tinte: ti || undefined }).pieza(rr(405, 649, 214, 38, 19), 'esmalte', { z: 0.28, h: 0.01, b: 5, col: '#0b0a10' }); letrero(k, d.c.k, 512, 668, 37, 190, 'esmalte', { col: MARFIL }); }
    },
    dorso(k) { // el árbol de raíces en torno al cristal
      k.pieza(rr(0, 0, N, N, 0), 'pizarra', { h: 0.16, b: 44 }); const r = semilla(21), ra = [], crece = (x, y, a, w, v) => { const p = [[x, y, w]]; for (let i = 0; i < v; i++) { a += (r() - 0.5) * 0.34; x += Math.cos(a) * 11; y += Math.sin(a) * 11; w *= 0.966; p.push([x, y, w]); if (w > 7 && r() < 0.16) crece(x, y, a + (r() < 0.5 ? -1 : 1) * (0.45 + r() * 0.5), w * 0.66, v * 0.62 | 0); } ra.push(p); }; crece(0, -96, -PI / 2 - 0.1, 24, 34); crece(24, -92, -PI / 2 + 0.36, 15, 24);
      const f = q => giros(8, pinta(ra, q)); k.pieza(f(1.5), 'pizarra', { sigue: 1, h: 0.15, b: 14, col: '#34323f' }).pieza(f(0.34), 'esmalte', { sigue: 1, h: 0.01, b: 3, col: '#a6f5e8', brillo: '#7fe6d6', rug: 0.2 });
      k.pieza(hueco(rr(56, 56, 912, 912, 130), rr(82, 82, 860, 860, 112)), 'plata', { z: 0.14, h: 0.12, b: 13 }).pieza(hueco(rr(66, 66, 892, 892, 122), rr(71, 71, 882, 882, 118)), 'esmalte', { z: 0.25, h: 0.01, b: 2, col: '#a6f5e8', brillo: 1 });
      k.pieza(ci(512, 512, 128), 'plata', { z: 0.14, h: 0.14, b: 20 }).pieza(ci(512, 512, 104), 'esmalte', { z: 0.1, h: 0.02, b: 14, col: '#0b1a1c' }); for (let i = 0; i < 8; i++) k.pieza(g => { g.translate(512, 512); g.rotate(i * PI / 4); poli([[0, 0], [-30, -58], [0, -92], [30, -58]])(g); }, 'esmalte', { z: 0.12, h: 0.24, b: 32, r: 'p', col: i % 2 ? '#c8fff5' : '#8fe6d8', brillo: i % 2 ? '#8ff0e0' : '#4fae a0'.replace(' ', ''), rug: 0.05 });
    } };
}
export const CARTAS = [0, 15, 18, 23, 28, 30];
export async function hornear(id, cid) { const e = ESTILOS[id], k = new Capas(); if (cid == null) { e.dorso(k); } else { const im = new Image(); im.src = `./arte/${cid}.webp`; await im.decode(); e.frente(k, datos(cid), im); } return { capas: k.fin(cid == null ? rr(0, 0, N, N, 0) : e.sil), sil: silueta(e.sil) }; }
function silueta(fn) { const m = new Capas().masc(fn), p = []; for (let i = 0; i < 540; i++) { const a = i / 540 * 2 * PI; let R = 700; while (R > 100) { const x = 512 + Math.cos(a) * R | 0, y = 512 + Math.sin(a) * R | 0; if (x >= 0 && y >= 0 && x < N && y < N && m[y * N + x] > 0.5) break; R -= 0.7; } p.push([+((Math.cos(a) * R) / 512).toFixed(4), +((Math.sin(a) * R) / 512).toFixed(4)]); } return p; }
