// Pulso: partida, controles y HUD.
import * as THREE from 'three';
import P from './motor.js';
import * as TX from './texturas.js';
import * as M from './modelos.js';
import { TONO, tonoDe, GR, banda, miniatura, muestra, ESTILOS, cargar, valeJuego, nombreJuego, juegoAlAzar } from './fichas.js';
import { Efectos } from './fx.js';
import { crearEscena } from './escena.js';
import { arrancar, son, poner, animo, estadoMusica } from './sonido.js';
import { guion, TUT_MANOS, TUT_DADOS } from './tutorial.js';

const $ = q => document.querySelector(q), V3 = THREE.Vector3, v3 = M.v3, qX = a => new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), a), qY = a => new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), a), qZ = a => new THREE.Quaternion().setFromAxisAngle(v3(0, 0, 1), a);
const esc_ = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const tactil = matchMedia('(pointer:coarse)').matches, calmado = matchMedia('(prefers-reduced-motion:reduce)').matches;
const NIVEL = { novicio: ['Novicio', 'Juega de corazón y rara vez discute los dados.', 'La novicia de la galería'], jugador: ['Cristalista', 'Calcula bandas y responde en el pulso.', 'El cristalista del segundo círculo'], tahur: ['Tahúr', 'Descuenta tus fichas y piensa el pulso entero.', 'La tahúra del puente'] };
let CF = { dific: 'jugador', sitio: 1 - 1, mano: 'aprender', esc0: 'Ninguna', esc1: 'Ninguna', apuesta: 'A nada', ayudas: true, rapido: false, efectos: true, musica: true, calidad: 'auto', propia: [], libres: null, calle: null, fichas: { b: 0, d: 0 } };
try { Object.assign(CF, JSON.parse(localStorage.getItem('pulso3d') || '{}')); } catch (e) { /* sin memoria */ }
if (!valeJuego(CF.fichas)) CF.fichas = { b: 0, d: 0 };
const guarda = () => { try { localStorage.setItem('pulso3d', JSON.stringify(CF)); } catch (e) { /* sin memoria */ } };

// ------------------------------------------------------------ disposición
const APA = { W: 17.6, D: 11.2, regla: [0, 0], ficha0: [0, 2.55], ficha1: [0, -2.55], monton0: [-4.1, 2.5], monton1: [-4.1, -2.5], bote: [6.4, -0.4], cuna: [-6.3, 0.1], rb: 1, dado: 0.72, mano1: [0, -4.75], em: 0.62, adornos: [['lampara', -7.7, -4.3, 0.85], ['torre', 7.7, -4.35, 0.85], ['naranjo', -7.7, 4.3, 0.8], ['brasero', 7.7, 4.2, 0.8]] };
const VER = { W: 9.9, D: 18.6, regla: [0, -1.6], ficha0: [0, 1.0], ficha1: [0, -4.2], monton0: [-3.35, 1.0], monton1: [-3.35, -4.2], bote: [3.3, -4.2], cuna: [3.3, 1.0], rb: 0.84, dado: 0.68, mano1: [0, -6.85], em: 0.6, adornos: [['lampara', -4.05, -8.3, 0.62], ['torre', 4.05, -8.3, 0.62], ['brasero', -3.9, 8, 0.7], ['naranjo', 3.9, 8, 0.7]] };
let L, vertical, mesa, regla, cubo, adornos = [], fx, E, claustro, dados = {}, juegoCam, manoPx = [], T = 0, modo = 'titulo', kCam = 0;
let juegos = [CF.fichas, CF.fichas]; // con qué fichas juega cada uno: borde y dorso
const G = { s: null, cfg: null, fin: null, tut: false, serie: null }, vis = new Map(), et = {};
let rev = [true, false], sel = null, fuente = null, espera = null, ficha = 0, logs = [], arrastre = null, sobre = null, vel = 1, avisoTxt = ['', ''];

// ------------------------------------------------------------ tiempo y animación
const tws = [];
const tw = (d, fn, ease = x => x * x * (3 - 2 * x)) => new Promise(r => tws.push({ t: 0, d: Math.max(0.001, d), fn, ease, r }));
const dormir = ms => tw(ms / 1000 * vel, () => { });
const afuera = x => 1 - (1 - x) ** 3, rebote = x => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
const chk = tk => { if (tk !== ficha) throw 'abort'; };

// ------------------------------------------------------------ mundo
function montarMesa() {
  vertical = innerWidth / innerHeight < 1; const N = vertical ? VER : APA; if (N === L) return; L = N; if (mesa) { E.e.remove(mesa); mesa.traverse(o => { o.geometry?.dispose(); }); }
  mesa = new THREE.Group(); const m = M.crearMesa(L); m.userData.gemas && (mesa.userData.gemas = m.userData.gemas); mesa.add(m); regla = M.crearRegla(vertical ? 8.5 : 8.7); regla.position.set(L.regla[0], 0.03, L.regla[1]); mesa.add(regla);
  cubo = M.crearCubo(); cubo.scale.setScalar(L.rb); cubo.position.set(L.bote[0], 0, L.bote[1]); mesa.add(cubo); adornos = L.adornos.map(([k, x, z, s]) => { const a = M[k](k === 'torre' ? 1 : undefined); a.scale.setScalar(s); a.position.set(x, 0.02, z); a.userData.base = s; a.traverse(o => { o.userData.adorno = a; }); mesa.add(a); return a; });
  const al = M.crearAlfombra(L); mesa.userData.nerv = al.userData.nerv; mesa.add(al); E.e.add(mesa); const l = L.adornos.find(a => a[0] === 'lampara'), b = L.adornos.find(a => a[0] === 'brasero'); E.luz.l1.position.set(l[1], 2.4, l[2]); E.luz.l3.position.set(b[1], 2, b[2]);
  for (const k of ['claro', 'turbio']) colocarDado(k); pintaRegla();
}
const sitioDado = k => v3(L.cuna[0] + (k === 'claro' ? -1 : 1) * L.dado, 0.53, L.cuna[1] + (k === 'claro' ? 0.12 : -0.12));
const qCara = (n, giro = 0) => qY(giro).multiply(new THREE.Quaternion().setFromUnitVectors(v3(...M.CARAS[n]), v3(0, 1, 0)));
function colocarDado(k) { const d = dados[k]; if (d) d.position.copy(sitioDado(k)); }
const anchoPanel = () => Math.min(300, innerWidth * 0.3);
function medir() {
  montarMesa(); E.medir(); const W = innerWidth, H = innerHeight, p = $('#panel').style; let tam;
  if (vertical) { tam = Math.min(W / 4.3, H * 0.118, 118); const hh = tam * 2 + 28; Object.assign(p, { left: '8px', right: '8px', width: 'auto', top: 'auto', bottom: hh + 10 + 'px' }); manoPx = { tam, hh, W, H, x0: W / 2 }; }
  else { const ap = anchoPanel(); tam = Math.min(H * 0.175, 165, (W - ap - 30) / 7.2); Object.assign(p, { left: 'auto', right: 'max(10px,env(safe-area-inset-right))', width: ap + 'px', top: 'auto', bottom: '10px' }); manoPx = { tam, hh: tam + 12, W, H, der: W - ap - 22 }; }
  const pts = []; if (vertical) { for (const x of [-4.95, 4.95]) for (const z of [-7.7, 2.45]) pts.push(v3(x, 0.2, z)); } else for (const x of [-8.9, 8.9]) for (const z of [-5.35, 4.4]) pts.push(v3(x, 0.2, z));
  const arriba = 46 / H * 2; const abajo = vertical ? (manoPx.hh + 186) / H * 2 : manoPx.hh * 0.86 / H * 2; juegoCam = E.encuadre(vertical ? 1.32 : 1.13, pts, { a: -1 + abajo, b: 1 - arriba, x: vertical ? 1 : 1.0 }); fx.p.u.uE.value = H * E.r.getPixelRatio() / (2 * Math.tan(E.c.fov * Math.PI / 360));
}
function pintaRegla() {
  if (!regla) return; const s = G.s; if (!s || modo === 'titulo') { regla.userData.pinta({ claro: null }); return; }
  const c = i => { const u = s.table[i]; if (!u || (i === 1 && !rev[1])) return null; const k = P.card(P.cidOf(s, u)); return k.sil ? (n => s.claro != null && n === s.claro * 2) : (n => P.inBand(k, n)); }, x = !s.table[0] && sel && espera ? P.card(P.cidOf(s, sel)) : null;
  regla.userData.pinta({ claro: s.turbio != null ? s.claro : s.claro, suma: s.turbio != null && s.claro != null ? s.claro + s.turbio : null, yo: c(0) || (x && !x.sil ? n => P.inBand(x, n) : null), el: c(1) });
}
// Posición de una ficha de la mano en píxeles y su conversión al mundo.
function pxMano(i, n) {
  const m = manoPx; let t = m.tam;
  if (vertical) { const arr = n > 4 ? Math.ceil(n / 2) : n, f = n > 4 ? (i < arr ? 0 : 1) : 0, c = f ? n - arr : arr, j = f ? i - arr : i; if (n > 8) t *= 4.2 / 5.1; const y = m.H - m.hh + 4 + t / 2 + (n > 4 ? f * (m.tam + 11) : m.tam * 0.5); return { x: m.W / 2 + (j - (c - 1) / 2) * (t * 1.05), y, t, r: 0 }; }
  const an = Math.min(t * 1.04, (m.der - 14) / Math.max(1, n)); const c = Math.min(m.W / 2, m.der - an * n / 2); const k = i - (n - 1) / 2; return { x: c + k * an, y: m.H - t / 2 - 8 + k * k * 0.9 * t / 90, t, r: -k * 0.022 };
}
const _v = new V3();
function aMundo(px, py, tam, d) { // punto a distancia d de la cámara de juego
  const c = juegoCam, h = 2 * Math.tan(E.c.fov * Math.PI / 360) * d, up = h / innerHeight, p = v3((px - innerWidth / 2) * up, (innerHeight / 2 - py) * up, -d).applyQuaternion(c.q).add(c.p); return { p, s: tam * up / 2 };
}
const qCam = () => juegoCam.q.clone().multiply(qX(Math.PI / 2));
const azar = (u, k) => { const n = +u.slice(1) * 12.9898 + k * 78.233; const x = Math.sin(n) * 43758.5; return x - Math.floor(x) - 0.5; };
const cara1 = () => !!(G.s && G.s.cfg.rules.abierta && !G.tut);
function destino(u) {
  const s = G.s; let i = s.P[0].hand.indexOf(u);
  if (i >= 0) { const n = s.P[0].hand.length, a = pxMano(i, n), dist = juegoCam.d * 0.5; let { x, y, t, r } = a; if (arrastre?.uid === u && arrastre.va) { x = arrastre.x; y = arrastre.y; t *= 1.15; r = 0; } else if (sel === u) { t *= vertical ? 1.22 : 1.42; y -= vertical ? a.t * 0.16 : a.t * 0.3; if (vertical) y = Math.max(y, innerHeight - manoPx.hh + t / 2 - 3); y = Math.min(y, innerHeight - t / 2 - 4); x = Math.min(innerWidth - t / 2 - 4, Math.max(t / 2 + 4, x)); r = 0; } else if (sobre === u) { t *= 1.1; y -= 8; } const m = aMundo(x, y, t, dist - (sel === u || arrastre?.uid === u ? 1.6 : 0) + i * 0.02); return { p: m.p, q: qCam().multiply(qY(r)).multiply(qX(sobre === u && sel !== u ? -0.12 : 0)), s: m.s * 1.02, sombra: 0 }; }
  i = s.P[1].hand.indexOf(u); if (i >= 0) { const n = s.P[1].hand.length, ab = cara1(), e = vertical ? (ab ? 0.62 : 0.5) : (ab ? 0.62 : 0.52), an = Math.min(e * 2.12, (vertical ? 9.3 : 12) / n), k = i - (n - 1) / 2; return { p: v3(L.mano1[0] + k * an, 0.28 + i * 0.012, L.mano1[1] + k * k * 0.02), q: ab ? qX(0.12).multiply(qY(k * 0.02)) : qY(k * 0.05).multiply(qZ(Math.PI)), s: e, sombra: 1 }; }
  i = s.table.indexOf(u); if (i >= 0) { const f = L['ficha' + i]; return { p: v3(f[0], 0.2, f[1]), q: rev[i] ? qY(azar(u, 1) * 0.05) : qZ(Math.PI), s: 1.04, sombra: 1 }; }
  i = s.bote.indexOf(u); if (i >= 0) { const e = L.em * L.rb, r = 0.42 * L.rb; return { p: v3(L.bote[0] + azar(u, 2) * r, 0.3 + i * 0.2 * L.rb, L.bote[1] + azar(u, 3) * r), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(azar(u, 4) * 0.35, azar(u, 5) * 1.2, azar(u, 6) * 0.35)), s: e, sombra: 1 }; }
  for (const p of [0, 1]) { i = s.P[p].monton.indexOf(u); if (i >= 0) { const f = L['monton' + p]; return { p: v3(f[0] + azar(u, 2) * 0.12, 0.1 + i * 0.3 * L.em, f[1] + azar(u, 3) * 0.12), q: qY(azar(u, 5) * 0.5), s: L.em, sombra: 1 }; } }
  return null;
}
function crearVis() { for (const v of vis.values()) { E.e.remove(v.o); M.soltarFicha(v.o); } vis.clear(); for (const u in G.s.inst) { const o = M.crearFicha(G.s.inst[u].cid, juegos[G.s.inst[u].owner]); o.userData.uid = u; o.traverse(q => { q.userData.uid = u; }); E.e.add(o); vis.set(u, { o, busy: 0 }); } }
function ponSombra(v, k) { if (v.somb !== k) { v.somb = k; v.o.children.forEach(m => { m.castShadow = !!k; }); } }
function seguir(dt) {
  if (!G.s) return; const k = 1 - Math.exp(-dt * 11);
  for (const [u, v] of vis) { if (v.busy) continue; const d = destino(u); if (!d) { v.o.visible = false; continue; } v.o.visible = true; v.o.position.lerp(d.p, k); v.o.quaternion.slerp(d.q, k); v.o.scale.setScalar(v.o.scale.x + (d.s - v.o.scale.x) * k); ponSombra(v, d.sombra); }
}
async function volar(u, dur = 0.55, alto = 2, o = {}) {
  const v = vis.get(u); if (!v) return; v.busy++; const p0 = v.o.position.clone(), q0 = v.o.quaternion.clone(), s0 = v.o.scale.x, d = destino(u) || { p: o.a, q: q0, s: s0 }; ponSombra(v, 1); const g = o.giro || 0; let ult = 0;
  await tw(dur * vel, (k, r) => { v.o.position.lerpVectors(p0, d.p, k); v.o.position.y += Math.sin(r * Math.PI) * alto; v.o.quaternion.slerpQuaternions(q0, d.q, k); if (g) v.o.quaternion.multiply(qX(g * k * Math.PI * 2)); v.o.scale.setScalar(s0 + (d.s - s0) * k); if (o.estela && r - ult > 0.05) { ult = r; fx.estela(v.o.position, o.estela); } });
  v.busy--;
}

// ------------------------------------------------------------ dados
async function tirar(claves) {
  const s = G.s, lado = s.thrower === 0 ? 1 : -1; await Promise.all(claves.map(async (k, i) => {
    const d = dados[k], fin = sitioDado(k), n = s[k], qf = qCara(n, (Math.random() - 0.5) * 0.7), eje = v3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), ini = v3(fin.x + (vertical ? -3.4 : 5.5) + i * 0.8, 3.4, fin.z + lado * 4), vueltas = 15 + Math.random() * 6, saltos = [0, 0.42, 0.68, 0.86, 1], alt = [0, 1.7, 0.75, 0.25]; let bote = 0; d.userData.v = n;
    await tw((1.05 + i * 0.13) * (calmado ? 0.3 : 1) * Math.max(0.6, vel), (_, r) => {
      const q = 1 - (1 - r) ** 1.7; d.position.lerpVectors(ini, fin, q); let j = 0; while (j < 3 && r > saltos[j + 1]) j++; const f = (r - saltos[j]) / (saltos[j + 1] - saltos[j]); d.position.y = j ? fin.y + Math.sin(Math.min(1, f) * Math.PI) * alt[j] : fin.y + (3.4 - fin.y) * (1 - f * f);
      if (j > bote) { bote = j; son('dado', 1.1 - j * 0.25); fx.polvo(v3(d.position.x, 0, d.position.z), 5, 0.3, '#6f8a72'); if (j === 1) { E.temblor = 0.09; fx.chispas(d.position, k === 'claro' ? '#ffd28a' : '#a58cff', 12, 2.6); } }
      d.quaternion.setFromAxisAngle(eje, (1 - r) ** 1.6 * vueltas).multiply(qf);
    }, x => x); d.quaternion.copy(qf); d.position.copy(fin);
  })); pintaRegla(); puntos();
}
async function girarDado(dir, col) {
  const s = G.s, d = dados.turbio, a = d.quaternion.clone(), b = qCara(s.turbio, (Math.random() - 0.5) * 0.5), y = 0.53; son('mover'); fx.plano('onda', v3(d.position.x, 0.12, d.position.z), col, 1.9, 0.6); fx.chispas(d.position, col, 18, 2.4);
  d.material.emissiveIntensity = 1.6; await tw(0.42 * vel, (k, r) => { d.quaternion.slerpQuaternions(a, b, k); d.position.y = y + Math.sin(r * Math.PI) * 0.9; d.material.emissiveIntensity = 1.6 * (1 - r); }); son('dado', 0.6); fx.polvo(v3(d.position.x, 0, d.position.z), 6, 0.4, '#6f8a72'); d.userData.v = s.turbio; pintaRegla();
}

// ------------------------------------------------------------ HUD
const nm = c => P.card(c).n, tag = (k, c) => { if (!et[k]) { et[k] = document.createElement('div'); $('#etiquetas').append(et[k]); } et[k].className = c; return et[k]; };
let previas = {};
function puntos() {
  const s = G.s; if (!s) return; for (const [k, t, n, c] of [['p0', 'Tú', P.score(s, 0), 'yo'], ['p1', 'Rival', P.score(s, 1), 'el'], ['bo', 'Bote', P.boteF(s), 'bo']]) { const e = tag(k, 'punt ' + c), salta = previas[k] != null && previas[k] !== n; e.innerHTML = `<b>${n}</b>${t}`; if (salta) { void e.offsetWidth; e.classList.add('salta'); } previas[k] = n; }
  $('#latidos').innerHTML = Array.from({ length: s.N }, (_, i) => { const h = s.hist[i]; return `<i class="${h ? (h.winner === 0 ? 'yo' : h.winner === 1 ? 'el' : 'no') : i === s.latido - 1 ? 'a' : ''}"></i>`; }).join('');
  const tn = P.tonoActivo(s); $('#rival').innerHTML = `<b>${esc_(G.tut ? 'Partida guiada' : NIVEL[s.cfg.dific][0])}</b><span>${esc_(G.tut ? 'Cuatro latidos' : (tn ? 'Tono del día: ' + tn : G.serie && G.serie.n > 1 ? `Partidas ${G.serie.g[0]}–${G.serie.g[1]}` : s.cfg.nombre))}</span>`;
}
const apunta = (t, c = '') => logs.push([t, c]);
let cT = 0; async function cartel(t, sub = '', col = '#ffd98a', d = 1200) { const c = $('#cartel'), k = ++cT; c.children[0].textContent = t; c.children[1].textContent = sub; c.children[0].style.color = col; c.classList.add('ve'); await dormir(d); if (k === cT) c.classList.remove('ve'); }
function aviso(a, b) { avisoTxt = [a ?? avisoTxt[0], b ?? '']; $('#aviso').innerHTML = esc_(avisoTxt[0]) + (avisoTxt[1] ? `<small>${esc_(avisoTxt[1])}</small>` : ''); }
const opciones = c => { const s = G.s, cl = s.claro; if (cl == null) return null; return [1, 2, 3, 4, 5, 6].map(t => c.sil ? (t === cl ? 's' : '') : t === cl ? 'd' : P.inBand(c, cl + t) ? 's' : ''); };
function detalle(cid, uid) {
  const d = $('#detalle'); if (cid == null) { d.className = ''; d.innerHTML = ''; return; } const c = P.card(cid), s = G.s, f = s ? P.effF(s, cid) : c.f, o = s && uid && s.P[0].hand.includes(uid) ? opciones(c) : null, n = o ? o.filter(x => x === 's').length : 0;
  d.innerHTML = `<b>${esc_(c.n)}</b> <em>${P.GRADOS[c.g].nombre.toLowerCase()}${c.t ? ', ' + c.t : ''}</em><p>Banda ${banda(c)}. Fuerza ${f}.${o ? ` Con este claro, ${n} de 6.` : ''}</p>${c.k ? `<p><strong>${c.k}.</strong> ${P.CLAVES[c.k]}</p>` : c.sil ? '<p>Solo gana con dobles, y se lleva el bote.</p>' : ''}`; d.className = 've';
}
function botones(l) { const b = $('#botones'); b.innerHTML = ''; for (const [t, fn, o = {}] of l) { const e = document.createElement('button'); e.innerHTML = t; if (o.g) e.className = 'gordo'; if (o.s) e.classList.add('sel'); if (o.d) e.disabled = true; if (o.id) e.id = o.id; e.onclick = () => { son('toque'); fn(); }; b.append(e); } }
function pinta() {
  const s = G.s, e = espera; pintaRegla(); if (!e || !s) { botones([]); detalle(null); return; }
  if (e.tipo === 'tut') { detalle(null); botones([['Seguir', () => responde(true), { g: 1, id: 'b-seguir' }]]); return; }
  detalle(sel ? P.cidOf(s, sel) : e.mira ?? null, sel); const l = [];
  if (e.tipo === 'choose') { if (sel) l.push(['Jugar esta ficha', () => responde({ uid: sel }), { g: 1, id: 'b-jugar' }]); if (e.oskarn) l.push(['Ver su ficha<small>Oskarn, una vez</small>', () => responde({ oskarn: 1 })]); }
  if (e.tipo === 'manoCasa') { l.push([`Pagar y repetir`, () => responde({ uid: sel }), { g: 1, d: !sel }], ['Seguir así', () => responde(null)]); }
  if (e.tipo === 'pulso') {
    const ac = P.actionsFor(s, 0), z = ac.some(a => a.type === 'zumbido'), vy = ac.some(a => a.type === 'veyra'), fu = sel ? 'burn' : fuente; if (z) l.push(['Zumbido<small>sin quemar</small>', () => { sel = null; fuente = fuente === 'zumbido' ? null : 'zumbido'; pinta(); }, { s: fu === 'zumbido' }]); if (vy) l.push(['Veyra<small>quema del bote</small>', () => { sel = null; fuente = fuente === 'veyra' ? null : 'veyra'; pinta(); }, { s: fu === 'veyra' }]);
    const mk = d => { const t = s.turbio + d, a = ac.find(x => x.type === fu && x.dir === d && (fu !== 'burn' || x.uid === sel)); let q = ''; if (t >= 1 && t <= 6) { q = `turbio ${t}, suma ${s.claro + t}`; if (s.cfg.ayudas) { const r = P.resolveCore(s, [0, 1].map(i => P.cidOf(s, s.table[i])), s.claro, t); q = `${r.dob ? 'dobles' : 'suma ' + (s.claro + t)}: ${r.winner === 0 ? 'ganas' : r.winner === 1 ? 'pierdes' : r.dob ? 'Silencio' : 'nadie'}`; } } else q = 'sin recorrido'; return [`${d > 0 ? 'Subir' : 'Bajar'}<small>${q}</small>`, () => responde(a.type === 'burn' ? { type: 'burn', uid: sel, dir: d } : { type: fu, uid: a.uid, dir: d }), { d: !a, g: !!a, id: d > 0 ? 'b-subir' : 'b-bajar' }]; };
    l.push(mk(-1), mk(1), ['Pasar', () => responde({ type: 'pass' }), { id: 'b-pasar' }]);
  } botones(l);
}
const esperar = (tipo, o = {}) => new Promise(r => { espera = { tipo, r, ...o }; sel = null; fuente = null; pinta(); });
function responde(v) { const e = espera; if (!e) return; if (e.guard && !e.guard(v)) { aviso(avisoTxt[0], 'Ahora esa jugada no: sigue la señal dorada.'); return; } espera = null; sel = null; fuente = null; pinta(); e.r(v); }
function previa() {
  const s = G.s, r = P.previewResolve(s); let pot = r.boteFate === 'winner' ? P.boteF(s) : 0; [0, 1].forEach(i => { if (r.fate[i] === 'monton') pot += P.effF(s, P.cidOf(s, s.table[i])); });
  if (r.dob) return r.winner != null ? `Si nadie mueve: dobles, gana ${r.winner === 0 ? 'tu' : 'su'} Silencio (+${pot}).` : 'Si nadie mueve: dobles. El Silencio se come la más fuerte.'; return r.winner === 0 ? `Si nadie mueve, ganas tú (+${pot}).` : r.winner === 1 ? `Si nadie mueve, gana el rival (+${pot}).` : 'Si nadie mueve, no gana nadie: todo al bote.';
}

// ------------------------------------------------------------ partida
function configurar() {
  const S = P.SITIOS[CF.sitio] || P.SITIOS[0], rules = {}; for (const [k] of P.REGLAS) rules[k] = CF.libres ? !!CF.libres[k] : !!S[1][k];
  return { rules, calle: CF.calle ?? !!S[3], escuela: [CF.esc0, CF.esc1], dific: CF.dific, apuesta: CF.apuesta, ayudas: CF.ayudas, nombre: CF.libres ? 'Reglas a medida' : S[0] };
}
function manoMia(cfg) { const n = P.handSize(cfg); if (CF.mano === 'propia' && P.validaMano(cfg, CF.esc0, CF.propia).ok) return CF.propia.slice(); if (CF.mano === 'aprender') { const h = P.manoAlAzar(cfg, CF.esc0, Math.random, P.MANOS_APRENDER[0].slice(0, n)); if (h) return h; } return P.manoAlAzar(cfg, CF.esc0); }
// Trae las hojas de las fichas que van a salir y suelta las de la partida anterior.
async function vestir(rival) {
  const nuevos = [{ ...CF.fichas }, rival], pide = [...new Set(Object.values(G.s.inst).map(i => `${nuevos[i.owner].b},${i.cid}`))].map(k => k.split(',').map(Number)); pide.push([nuevos[0].d, 'd'], [nuevos[1].d, 'd']);
  const tk = ficha, lento = setTimeout(() => { if (tk === ficha) hoja('<h2>Se abren los saquitos</h2><p>Cada uno saca sus fichas.</p>', null, false); }, 250);
  try { const suelta_ = await cargar(pide, E.r); chk(tk); juegos = nuevos; return suelta_; } finally { clearTimeout(lento); }
}
async function empezar(manos) {
  const cfg = configurar(); let h = manos; if (!h) { h = [manoMia(cfg)]; h[1] = (CF.mano === 'aprender' && P.manoAlAzar(cfg, CF.esc1, Math.random, P.MANOS_APRENDER[1])) || P.manoAlAzar(cfg, CF.esc1); G.serie = { n: CF.libres ? 1 : P.SITIOS[CF.sitio][4], g: [0, 0], manos: h, rival: juegoAlAzar(CF.fichas) }; }
  const tk = await sentar(P.newGame(cfg, h), G.serie.rival, false); if (tk) { G.cfg = cfg; partida(tk).catch(falla); }
}
// Prepara la partida con sus fichas y se sienta; si no cargan, lo dice y deja reintentar.
async function sentar(s, rival, tut) {
  const tk = ++ficha; for (const v of vis.values()) { E.e.remove(v.o); M.soltarFicha(v.o); } vis.clear(); espera = null; guia = []; G.s = s;
  try { const suelta_ = await vestir(rival); G.tut = tut; sentarse(); suelta_(); return tk; } catch (e) { if (e === 'abort' || tk !== ficha) return 0; console.error(e); G.s = null; hoja(`<h2>Faltan fichas</h2><p>${esc_(e.message || e)}</p><div class="pie"><button data-a="salir">Volver</button><button class="gordo" data-a="otra">Probar otra vez</button></div>`, a => { if (a === 'salir') aTitulo(); else if (tut) tutorial(); else empezar(G.serie?.manos); }, false); return 0; }
}
const falla = e => { if (e !== 'abort') { console.error(e); aviso('Algo ha fallado en la mesa.', String(e.message || e)); } };
function sentarse() {
  espera = null; sel = null; rev = [true, false]; logs = []; previas = {}; G.fin = null; vel = CF.rapido ? 0.55 : 1; E.sil = 0; crearVis(); cerrarHoja(); modo = 'juego'; document.body.className = 'juego'; animo('mesa'); medir(); puntos(); pinta(); aviso(''); $('#guia').innerHTML = '';
  for (const v of vis.values()) { v.o.position.set(L.bote[0], 0.4, L.bote[1]); v.o.scale.setScalar(0.4); v.o.quaternion.copy(qZ(Math.PI)); v.busy = 1; }
}
async function repartir(tk) { const s = G.s, n = Math.max(s.P[0].hand.length, s.P[1].hand.length), l = []; await dormir(kCam > 0.9 ? 300 : 1300); chk(tk); for (let i = 0; i < n; i++) for (const p of [0, 1]) { const u = s.P[p].hand[i]; if (!u) continue; vis.get(u).busy = 0; son('vuelta'); l.push(volar(u, 0.5, 1.6)); await dormir(75); chk(tk); } await Promise.all(l); chk(tk); }
async function partida(tk) {
  const s = G.s, R = s.cfg.rules; aviso('Se reparten las fichas.', `El rival trae las suyas: ${nombreJuego(juegos[1])}.`); apunta(`Tus fichas: ${nombreJuego(juegos[0])}. Las del rival: ${nombreJuego(juegos[1])}.`); await repartir(tk); apunta(`Tira primero ${s.thrower === 0 ? 'tú' : 'el rival'}, por sorteo.`);
  while (!P.isOver(s)) {
    P.startLatido(s); rev = [true, false]; pintaRegla(); puntos(); apunta(`Latido ${s.latido}`, 'l'); aviso(''); M.pulsoU.value = 1; son('punto'); await cartel(`Latido ${s.latido}`, s.thrower === 0 ? 'Tiras tú los dados' : 'Tira el rival', '#ffd98a', 1000); chk(tk);
    if (!R.dosTurbios) { P.rollClaro(s); aviso('Rueda el dado claro.'); await tirar(['claro']); chk(tk); apunta(`Claro ${s.claro}: el pulso irá de ${s.claro + 1} a ${s.claro + 6}.`); if (R.manoCasa) await manoCasa(tk); await tonoDia(tk); }
    await elegir(tk); await descubrir(tk); P.rollTurbio(s); aviso(R.dosTurbios ? 'Ruedan los dos dados.' : 'Rueda el dado turbio.'); await tirar(R.dosTurbios ? ['claro', 'turbio'] : ['turbio']); chk(tk);
    if (R.dosTurbios) { apunta(`Claro ${s.claro}, turbio ${s.turbio}.`); if (R.manoCasa) await manoCasa(tk); await tonoDia(tk); } else apunta(`Turbio ${s.turbio}: pulso ${s.claro + s.turbio}.`);
    if (!R.sinQuemar) await pulso(tk); else { aviso('Aquí no se quema.', previa()); await dormir(900); chk(tk); } await resolver(tk);
  }
  aviso(''); G.fin = P.final(s); await dormir(500); chk(tk); await finPartida(tk);
}
async function tonoDia(tk) { const s = G.s; if (!P.fixTono(s)) return; const t = P.tonoActivo(s); apunta(`Tono del día: ${t || 'ninguno'}.`); puntos(); if (t) { son('resonar', t); fx.plano('sello', v3(L.regla[0], 0.4, L.regla[1]), TONO[t], 4.5, 1.6); } await cartel(t || 'Sin tono', t ? `Las fichas de ${t} tienen +1 de fuerza` : 'Con un 6 no hay tono del día', t ? TONO[t] : '#cdbfa8', 1300); chk(tk); }
async function manoCasa(tk) {
  const s = G.s, a = P.behind(s).p; for (const p of [a, 1 - a]) {
    if (!P.canManoCasa(s, p)) continue; let u;
    if (p === 0) { aviso(`Mano de casa: el claro es ${s.claro}.`, 'Elige una ficha para pagarla y repetirlo, o sigue.'); const r = await esperar('manoCasa'); chk(tk); u = r?.uid; } else u = P.AI.manoCasa(s, 1);
    if (!u) continue; P.payManoCasa(s, p, u); rev[1] = rev[1]; apunta(`${p ? 'El rival paga' : 'Pagas'} ${nm(P.cidOf(s, u))} y se repite el claro.`, p ? 'el' : 'yo'); aviso(`${p ? 'El rival paga' : 'Pagas'} ${nm(P.cidOf(s, u))}.`); await alBote(u); chk(tk); await tirar(['claro']); chk(tk); apunta(`Nuevo claro: ${s.claro}.`);
  }
}
async function posar(p, u) { son('vuelta'); await volar(u, 0.5, 2.4, { giro: p ? 0 : 1, estela: p ? '#a58cff' : '#ffc65c' }); golpe(L['ficha' + p], TONO[tonoDe(P.card(P.cidOf(G.s, u)))], rev[p]); pintaRegla(); }
function golpe([x, z], col, vista = true) { son('ficha'); E.temblor = 0.13; fx.polvo(v3(x, 0, z), 18, 1); fx.plano('onda', v3(x, 0.14, z), vista ? col : '#bfae90', 2.5, 0.55); if (vista) fx.chispas(v3(x, 0.2, z), col, 16, 2.6); }
async function descubrir(tk) {
  const s = G.s, u = s.table[1]; if (u && !rev[1]) { aviso('Se descubren las fichas.'); await dormir(300); chk(tk); rev[1] = true; son('vuelta'); await volar(u, 0.6, 2); golpe(L.ficha1, TONO[tonoDe(P.card(P.cidOf(s, u)))]); pintaRegla(); await dormir(350); chk(tk); }
  apunta(`Tú: ${s.table[0] ? nm(P.cidOf(s, s.table[0])) : 'nada'}. Rival: ${u ? nm(P.cidOf(s, u)) : 'nada'}.`);
}
const porque = b => b.p ? b.why : b.why.replace('va por', 'vas por').replace('perdió', 'perdiste').replace('ha tirado', 'has tirado'), mayus = t => t[0].toUpperCase() + t.slice(1);
async function elegir(tk) {
  const s = G.s, R = s.cfg.rules, hay = [s.P[0].hand.length > 0, s.P[1].hand.length > 0]; if (!hay[0]) aviso('No te quedan fichas: este latido no juegas.');
  const yo = async (m, sub, o) => { aviso(m, sub); const r = await esperar('choose', o); chk(tk); return r; }, ia = async o => { aviso('El rival elige.'); await dormir(650); chk(tk); const u = P.AI.chooseCard(s, 1, o); P.play(s, 1, u); await posar(1, u); chk(tk); };
  if (R.abierta) { rev[1] = true; const b = P.behind(s); for (const p of [b.p, 1 - b.p]) { if (!hay[p]) continue; if (p === 0) { const r = await yo(s.table[1] ? 'Ya ves su ficha. Elige la tuya.' : 'Mesa abierta: eliges tú primero.', s.table[1] ? '' : mayus(porque(b)) + '.'); P.play(s, 0, r.uid); await posar(0, r.uid); } else await ia(s.table[0] ? { knownCid: P.cidOf(s, s.table[0]) } : hay[0] ? {} : { knownCid: null }); chk(tk); } return; }
  let osk = false; if (hay[1]) { osk = hay[0] && P.AI.useOskarn(s, 1); if (!osk) await ia({}); }
  if (hay[0]) { let r = await yo('Elige una ficha.', hay[1] && !osk ? 'La suya ya está boca abajo.' : '', { oskarn: !osk && hay[1] && P.canOskarn(s, 0) }); if (r.oskarn) { s.oskarnUsed[0] = true; rev[1] = true; await volar(s.table[1], 0.5, 1.6); apunta(`Oskarn: ves su ficha, ${nm(P.cidOf(s, s.table[1]))}.`, 'yo'); r = await yo('Ya sabes qué ha jugado. Elige.', ''); } P.play(s, 0, r.uid); await posar(0, r.uid); chk(tk); }
  if (osk) { s.oskarnUsed[1] = true; apunta('El rival usa Oskarn: ha visto tu ficha antes de elegir.', 'el'); await ia({ knownCid: s.table[0] ? P.cidOf(s, s.table[0]) : null }); }
}
async function alBote(u) { const v = vis.get(u); fx.fuego(v.o.position, 34, 0.7 * v.o.scale.x + 0.2); son('quemar'); v.o.userData.u.uGlow.value = 1; v.o.userData.u.uCol.value.set('#ff6a20'); await volar(u, 0.7, 2.2, { giro: 1, estela: '#ff7a2a' }); fx.fuego(v3(L.bote[0], 0.9, L.bote[1]), 26, 0.6 * L.rb); fx.chispas(v3(L.bote[0], 1, L.bote[1]), '#ff8a3a', 16, 3); son('ficha'); tw(0.8, k => { v.o.userData.u.uGlow.value = 1 - k; }).then(() => v.o.userData.u.uCol.value.set(TONO[tonoDe(P.card(v.o.userData.cid))])); puntos(); }
async function accion(p, a) {
  const s = G.s, r = P.applyAction(s, p, a), q = p ? 'El rival' : 'Tú', c = p ? 'el' : 'yo', col = p ? '#b9a2ff' : '#ffc65c'; if (a.type === 'pass') { apunta(`${q}: pasa.`, c); aviso(p ? 'El rival pasa.' : 'Pasas.'); son('toque'); return r; }
  const va = a.dir > 0 ? 'sube' : 'baja', d = v3(dados.turbio.position.x, 0.6, dados.turbio.position.z); let de;
  if (a.type === 'burn') { apunta(`${q} quema${p ? '' : 's'} ${nm(P.cidOf(s, a.uid))}: el turbio ${va} a ${s.turbio}.`, c); aviso(`${p ? 'El rival quema' : 'Quemas'} ${nm(P.cidOf(s, a.uid))}.`); await alBote(a.uid); de = v3(L.bote[0], 0.9, L.bote[1]); }
  if (a.type === 'zumbido') { const v = vis.get(s.table[p]); apunta(`${q}: Zumbido, el turbio ${va} a ${s.turbio}.`, c); aviso(p ? 'El rival usa Zumbido.' : 'Usas Zumbido.'); son('zumbido'); de = v.o.position.clone().setY(0.5); for (let i = 0; i < 4; i++) fx.plano('onda', de.clone().setY(0.34), TONO[tonoDe(P.card(v.o.userData.cid))], 2.8, 0.7, { espera: i * 0.13 }); await dormir(480); }
  if (a.type === 'veyra') { apunta(`${q}: Veyra quema ${nm(P.cidOf(s, r.removed))} del bote; el turbio ${va} a ${s.turbio}.`, c); aviso(p ? 'El rival quema del bote.' : 'Quemas del bote.'); de = v3(L.bote[0], 0.9, L.bote[1]); await consumir(r.removed, '#ff7a20'); puntos(); }
  fx.haz(de, d, col, 0.6, 0.3); fx.haz(de, d, '#fff3d0', 0.5, 0.1); await dormir(160); await girarDado(a.dir, col); return r;
}
async function pulso(tk) {
  const s = G.s, b = P.beginPulso(s); animo('pulso'); apunta(`${b.p ? 'Empieza el pulso el rival' : 'Empiezas tú el pulso'} (${porque(b)}).`); await cartel('El pulso', (b.p ? 'Empieza el rival: ' : 'Empiezas tú: ') + porque(b), '#ffcf80', 900); chk(tk);
  for (; ;) {
    const p = s.pulso.actor, n = P.actionsFor(s, p).length, pre = s.cfg.ayudas ? previa() : ''; let a;
    if (n === 1) { a = { type: 'pass' }; aviso(p ? 'El rival no puede mover.' : 'No puedes mover el turbio: pasas.', pre); await dormir(650); chk(tk); }
    else if (p === 0) { aviso(P.canBurn(s, 0) ? (P.zumbUid(s, 0) ? 'Tu turno: quema una ficha, usa Zumbido o pasa.' : 'Tu turno: elige una ficha para quemarla, o pasa.') : 'Tu turno: Ylthar no quema fichas.', pre); a = await esperar('pulso'); chk(tk); }
    else { aviso('El rival mira los dados.', pre); await dormir(750); chk(tk); a = P.AI.pulsoAction(s, 1); }
    const r = await accion(p, a); chk(tk); await dormir(a.type === 'pass' ? 380 : 260); chk(tk); if (r.ended) break;
  }
}
async function consumir(u, col = '#9a7bff', at) { const v = vis.get(u); v.busy++; const q = v.o.userData.u; q.uEdge.value.set(col); const p0 = v.o.position.clone(), s0 = v.o.scale.x, y = at ? 1.9 : 1; fx.esquirlas(p0, GR[P.card(v.o.userData.cid).g].col, 34, at); const q0 = v.o.quaternion.clone(); await tw(1.25 * vel, (k, r) => { q.uDis.value = Math.min(1, r * 1.05); v.o.position.y = p0.y + k * y; v.o.scale.setScalar(s0 * (1 - r * r * 0.55)); v.o.quaternion.copy(q0).multiply(qY(r * r * 5)); if (at && Math.random() < 0.7) fx.esquirlas(v.o.position, col, 2, at); }, x => x); v.o.visible = false; v.busy--; }
async function resolver(tk) {
  animo('mesa');
  const s = G.s, r = P.previewResolve(s), cid = [0, 1].map(i => P.cidOf(s, s.table[i])), mesaU = s.table.slice(), boteU = s.bote.slice(); aviso('');
  if (r.dob) {
    son('silencio'); const bl = r.winner != null ? [1 - r.winner] : r.eatenTarget; tw(0.7 * vel, k => { E.sil = k; }); const c = v3(L.regla[0], 2.1, L.regla[1]); cartel('Dobles', 'Llega el Silencio', '#d3c5ff', 1300);
    fx.plano('vacio', c, '#8a6bff', vertical ? 4.4 : 5, 3.4 * vel, { cara: true, orden: 15 }); fx.sorber(c, tactil ? 160 : 320, 2.2 * vel); await dormir(1000); chk(tk);
    const come = bl.filter(i => mesaU[i] && r.fate[i] === 'eaten'), firmes = [0, 1].filter(i => mesaU[i] && r.fate[i] === 'hand'); for (const i of firmes) { fx.resonar(vis.get(mesaU[i]).o.position, '#ffe2a0', 16); } if (r.winner != null) fx.resonar(vis.get(mesaU[r.winner]).o.position, '#a58cff', 30);
    await Promise.all([...come.map(i => consumir(mesaU[i], '#a68bff', c)), ...(r.boteFate === 'eaten' ? boteU.map(u => consumir(u, '#a68bff', c)) : [])]); chk(tk); E.onda(c, 1.6, 0.9); E.temblor = 0.3; E.flash = 0.5;
  } else {
    const si = [0, 1].filter(i => r.res[i]?.res); if (si.length) { M.pulsoU.value = 1; const d = v3(L.cuna[0], 0.6, L.cuna[1]); for (const i of si) { const v = vis.get(mesaU[i]), c = P.card(cid[i]), col = TONO[tonoDe(c)]; son('resonar', c.t); fx.haz(d, v.o.position.clone().setY(0.4), col, 0.8, 0.28); fx.resonar(v.o.position, col, r.res[i].eco ? 14 : 36); v.busy++; tw(1.2 * vel, (k, q) => { v.o.position.y = 0.2 + Math.sin(q * Math.PI) * 0.75; v.o.userData.u.uGlow.value = Math.sin(q * Math.PI) * 0.42; }).then(() => { v.busy--; }); E.luz.lf.color.set(col); E.luz.lf.position.set(v.o.position.x, 2.4, v.o.position.z); tw(1.2 * vel, (k, q) => { E.luz.lf.intensity = Math.sin(q * Math.PI) * 15; }); } await dormir(1250); chk(tk); }
    if (r.winner != null && si.length === 2) { const a = L['ficha' + r.winner], b = L['ficha' + (1 - r.winner)]; fx.haz(v3(a[0], 0.6, a[1]), v3(b[0], 0.4, b[1]), '#fff0c0', 0.45, 0.4); golpe(b, '#fff0c0'); E.onda(v3(b[0], 0.3, b[1]), 1, 0.6); await dormir(350); chk(tk); }
  }
  const { moved: m } = P.applyResolve(s), pts = m.toMonton.concat(m.boteTaken).reduce((a, u) => a + P.effF(s, P.cidOf(s, u)), 0), l = u => nm(P.cidOf(s, u)); let t, sub, col = '#ffd98a';
  if (r.why === 'silencio-gana') { t = r.winner ? 'Gana su Silencio' : 'Gana tu Silencio'; sub = pts ? `Se lleva el bote: +${pts}` : 'El bote estaba vacío'; col = '#c9b8ff'; } else if (r.why === 'silencio-doble') { t = 'Dos Silencios'; sub = 'No gana nadie'; col = '#c9b8ff'; } else if (r.why === 'silencio') { t = 'El Silencio'; sub = m.eaten.length ? `Se come ${m.eaten.map(l).join(' y ')}` : 'La más fuerte era Firme: se salva'; col = '#d3c5ff'; }
  else if (r.winner === 0) { t = 'Ganas el latido'; sub = `+${pts} puntos`; col = '#ffc65c'; } else if (r.winner === 1) { t = 'Gana el rival'; sub = `+${pts} puntos`; col = '#b9a2ff'; } else if (r.why === 'empate') { t = 'Empate'; sub = 'Misma fuerza: todo al bote'; col = '#d9cbb2'; } else { t = 'No resuena nada'; sub = 'Las fichas van al bote'; col = '#d9cbb2'; }
  if (r.why === 'ylthar') sub += '. Ylthar gana el empate'; if (m.toHand.length) sub += `. ${m.toHand.map(l).join(', ')} vuelve a la mano`; if (m.boteEaten.length) sub += '. Y el bote entero'; apunta(`${t}. ${sub}.`, r.winner === 0 ? 'yo' : r.winner === 1 ? 'el' : '');
  const ct = cartel(t, sub, col, 1500); if (r.winner === 0) son('gana'); else if (r.winner === 1) son('pierde'); if (E.sil) tw(1.1 * vel, k => { E.sil = 1 - k; });
  const van = [...m.toMonton, ...m.boteTaken, ...m.toHand, ...m.toBote]; await Promise.all(van.map(async (u, i) => { vis.get(u).busy++; await dormir(i * 110); vis.get(u).busy--; await volar(u, 0.6, 1.8, { estela: r.winner === 0 ? '#ffc65c' : r.winner === 1 ? '#a58cff' : '#bfae90' }); son('ficha'); })); chk(tk); if (r.winner != null && van.length) { const q = L['monton' + r.winner]; fx.chispas(v3(q[0], 0.6, q[1]), r.winner ? '#a58cff' : '#ffc65c', 30, 3.4); } puntos(); await ct; chk(tk); E.sil = 0;
}
async function finPartida(tk) {
  const s = G.s, f = G.fin, w = f.winner; if (w === 0) { son('triunfo'); for (let i = 0; i < 3; i++) { fx.confeti(v3((i - 1) * 2.6, 0.5, L.regla[1]), tactil ? 50 : 110); await dormir(260); chk(tk); } } else son('pierde'); if (G.serie && w != null) G.serie.g[w]++;
  const S = G.serie, meta = S ? Math.ceil(S.n / 2) : 1, sigue = S && S.n > 1 && Math.max(...S.g) < meta; await dormir(500); chk(tk);
  hoja(`<div class="fin"><h2>${w === 0 ? (sigue || !S || S.n === 1 ? 'Victoria' : 'Final ganada') : w === 1 ? (sigue || !S || S.n === 1 ? 'Derrota' : 'Final perdida') : 'Empate'}</h2><div class="marcas"><span class="yo">${f.sc[0]}<small>Tú</small></span><span class="el">${f.sc[1]}<small>Rival</small></span></div><p style="margin:auto">${esc_(f.why === 'más puntos' ? (w === 0 ? 'Tu montón pesa más.' : 'Su montón pesa más.') : f.why[0].toUpperCase() + f.why.slice(1) + '.')}${S && S.n > 1 ? ` Partidas: ${S.g[0]}–${S.g[1]}.` : ''}</p>${!sigue && s.cfg.apuesta !== 'A nada' ? `<h3>${esc_(s.cfg.apuesta)}</h3>${P.apuesta(s, f).map(x => `<p style="margin:4px auto">${esc_(x.replace('La máquina se lleva', 'El rival se lleva').replace('La máquina se queda', 'El rival se queda'))}</p>`).join('')}` : ''}<p style="margin:14px auto 0">Pulso se juega en el mundo de <a href="/libros#las-raices-del-silencio">Las raíces del silencio</a>.</p><div class="pie"><button data-a="menu">Cambiar de mesa</button><button class="gordo" data-a="otra">${sigue ? 'Siguiente partida' : 'Otra partida'}</button></div></div>`, a => { if (a === 'otra') empezar(sigue ? S.manos : null); else abrirMesa(); }, false);
}

// ------------------------------------------------------------ partida guiada
const rectPx = (x, z, r, y = 0.3) => { const a = _v.set(x - r, y, z - r).project(E.c), x0 = (a.x + 1) / 2 * innerWidth, y0 = (1 - a.y) / 2 * innerHeight, b = _v.set(x + r, y, z + r).project(E.c); return [x0, y0, (b.x + 1) / 2 * innerWidth - x0, (1 - b.y) / 2 * innerHeight - y0]; };
let guia = [];
async function tutorial() {
  const rules = {}; for (const [k] of P.REGLAS) rules[k] = false; G.serie = null; const cfg = { rules, calle: true, escuela: ['Ninguna', 'Ninguna'], dific: 'jugador', apuesta: 'A nada', ayudas: true, nombre: 'Partida guiada' };
  const s = P.newGame(cfg, TUT_MANOS.map(h => h.map(P.byName))); s.N = 4; s.forced = TUT_DADOS.slice(); s.thrower = 0; const tk = await sentar(s, juegoAlAzar(CF.fichas), true); if (!tk) return; const U = (p, n) => Object.values(s.inst).find(i => i.owner === p && P.card(i.cid).n === n).uid;
  const sit = k => () => rectPx(L[k][0], L[k][1], k.startsWith('ficha') ? 1.25 : 1.25), dado = k => () => { const d = sitioDado(k); return rectPx(d.x, d.z, 0.62, 0.6); }, cardR = u => () => { const i = s.P[0].hand.indexOf(u); if (i < 0) return null; const a = pxMano(i, s.P[0].hand.length); return [a.x - a.t / 2 - 2, a.y - a.t / 2 - 2, a.t + 4, a.t + 4]; };
  const HL = { claro: dado('claro'), turbio: dado('turbio'), dados: sit('cuna'), strip: () => { const w = 4.5, a = rectPx(0, L.regla[1], 0.62), l = rectPx(-w, L.regla[1], 0.1), r = rectPx(w, L.regla[1], 0.1); return [l[0], a[1], r[0] - l[0], a[3]]; }, mano: () => [4, innerHeight - manoPx.hh - 2, vertical ? innerWidth - 8 : manoPx.der, manoPx.hh], mesa0: sit('ficha0'), mesa1: sit('ficha1'), monton0: sit('monton0'), monton1: sit('monton1'), bote: sit('bote'), fuera: () => null, botones: () => null, aviso: () => null };
  const decir = (t, hl) => { aviso(t, ''); guia = hl; };
  const K = { s, HL, cardR, U0: n => U(0, n), U1: n => U(1, n),
    tut: async (k, t, hl = []) => { decir(t, hl); await esperar('tut'); chk(tk); guia = []; },
    tutLatido: async () => { P.startLatido(s); rev = [true, false]; puntos(); pintaRegla(); apunta(`Latido ${s.latido}`, 'l'); M.pulsoU.value = 1; aviso(''); await cartel(`Latido ${s.latido}`, '', '#ffd98a', 900); chk(tk); },
    tutDado: async (k, q) => { if (q === 'claro') P.rollClaro(s); else P.rollTurbio(s); aviso(''); await tirar([q]); chk(tk); },
    tutMaquinaJuega: async (k, n) => { const u = U(1, n); P.play(s, 1, u); await posar(1, u); chk(tk); },
    tutElige: async (k, n, t) => { const u = U(0, n); decir(t, [cardR(u)]); await esperar('choose', { guard: v => v?.uid === u }); chk(tk); guia = []; P.play(s, 0, u); aviso(''); await posar(0, u); chk(tk); },
    tutDescubre: async () => { await descubrir(tk); }, tutMaquina: async (k, a) => { aviso('', previa()); await dormir(500); chk(tk); await accion(1, a); chk(tk); await dormir(300); chk(tk); },
    tutTu: async (k, x, t, hl) => { decir(t, x.uid ? hl : []); await esperar('pulso', { guard: v => v && v.type === x.type && (x.dir == null || v.dir === x.dir) && (x.uid == null || v.uid === x.uid) }); chk(tk); guia = []; await accion(0, x); chk(tk); await dormir(300); chk(tk); },
    resolvePhase: async () => { await resolver(tk); } };
  (async () => { aviso('Se reparten las fichas.'); await repartir(tk); await guion(tk, K); G.fin = P.final(s); guia = []; aviso(''); await finPartida(tk); })().catch(falla);
}

// ------------------------------------------------------------ hojas (menús)
let hojaFn = null; function hoja(h, fn, cierra = true) { const H = $('#hoja'); H.querySelector('.cont').innerHTML = h; H.querySelector('.cerrar').hidden = !cierra; H.hidden = false; H.querySelector('.cont').scrollTop = 0; hojaFn = fn; }
function cerrarHoja() { $('#hoja').hidden = true; hojaFn = null; }
$('#hoja').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (e.target.closest('.cerrar') || (e.target.id === 'hoja' && !$('#hoja .cerrar').hidden)) { son('toque'); cerrarHoja(); return; } if (b && hojaFn && b.tagName !== 'SELECT' && b.tagName !== 'INPUT') { son('toque'); hojaFn(b.dataset.a, b.dataset.v); } });
$('#hoja').addEventListener('change', e => { const b = e.target.closest('[data-a]'); if (b && hojaFn) hojaFn(b.dataset.a, b.type === 'checkbox' ? b.checked : b.value); });
const op = (a, v, on, t, d) => `<button class="op" data-a="${a}" data-v="${v}" aria-pressed="${on}"><b>${esc_(t)}</b>${esc_(d)}</button>`, selec = (a, t, l, v) => `<label class="f"><span>${t}</span><select data-a="${a}" id="s-${a}">${l.map(([k, n]) => `<option value="${esc_(k)}"${k === v ? ' selected' : ''}>${esc_(n)}</option>`).join('')}</select></label>`, casilla = (a, t, d, v) => `<label class="c"><input type="checkbox" data-a="${a}" id="c-${a}"${v ? ' checked' : ''}><span>${esc_(t)}${d ? `<small>${esc_(d)}</small>` : ''}</span></label>`;
function abrirMesa(abierto) {
  const c = configurar(), sc = $('#hoja .cont').scrollTop, n = P.handSize(c), val = P.validaMano(c, CF.esc0, CF.propia);
  hoja(`<h2>¿Aquí cómo se echa?</h2><h3>Rival</h3><div class="tres">${Object.entries(NIVEL).map(([k, v]) => op('dific', k, CF.dific === k, v[0], v[1])).join('')}</div><h3>Mesa</h3><div class="mesas">${P.SITIOS.map((s, i) => op('sitio', i, !CF.libres && CF.sitio === i, s[0], s[2])).join('')}</div><h3>Tu mano</h3><div class="tres">${op('mano', 'aprender', CF.mano === 'aprender', 'De aprender', 'Equilibrada, para cualquier tirada')}${op('mano', 'azar', CF.mano === 'azar', 'Al azar', 'Lo que salga del saquito')}${op('mano', 'propia', CF.mano === 'propia', 'La elijo yo', CF.propia.length ? (val.ok ? 'Mano lista. Tocar para cambiarla' : val.msg) : `${n} fichas de 32`)}</div><button class="suyas" data-a="tallar">${muestra(CF.fichas.b)}${muestra(CF.fichas.d, 1)}<span><b>Tus fichas</b>${esc_(nombreJuego(CF.fichas))}. Tocar para cambiarlas</span></button>
  <details${abierto ? ' open' : ''}><summary>Escuelas, apuesta y reglas a medida</summary>${selec('esc0', 'Tu escuela', Object.keys(P.ESCUELAS).map(k => [k, k]), CF.esc0)}<p>${esc_(P.ESCUELAS[CF.esc0])}</p>${selec('esc1', 'Escuela del rival', Object.keys(P.ESCUELAS).map(k => [k, k]), CF.esc1)}<p>${esc_(P.ESCUELAS[CF.esc1])}</p>${selec('apuesta', 'Se juega', P.APUESTAS.map(k => [k, k]), CF.apuesta)}${casilla('calle', 'Edición de calle', 'Permite fichas de Silencio, una por mano.', c.calle)}${P.REGLAS.map(r => casilla('r-' + r[0], r[1], r[2], c.rules[r[0]])).join('')}</details><div class="pie"><button class="gordo" data-a="ya">Sentarse a la mesa</button></div>`, (a, v) => {
    if (a === 'tallar') return taller(true);
    if (a === 'ya') { if (CF.mano === 'propia' && !P.validaMano(configurar(), CF.esc0, CF.propia).ok) return elegirMano(); guarda(); arrancar(); return empezar(); }
    if (a === 'dific' || a === 'mano' || a === 'esc0' || a === 'esc1' || a === 'apuesta') CF[a] = v; if (a === 'sitio') { CF.sitio = +v; CF.libres = null; CF.calle = null; } if (a === 'calle') CF.calle = v; if (a.startsWith('r-')) { CF.libres = { ...configurar().rules, [a.slice(2)]: v }; CF.calle = configurar().calle; } guarda(); if (a === 'mano' && v === 'propia') return elegirMano(); abrirMesa($('#hoja details')?.open);
  }); $('#hoja .cont').scrollTop = sc;
}
const orden = P.CARDS.map(c => c.id);
function elegirMano() {
  const c = configurar(), v = P.validaMano(c, CF.esc0, CF.propia), n = P.handSize(c); const sc = $('#hoja .cont').scrollTop, ya = $('#hoja .cont').dataset.v === 'mano';
  hoja(`<h2>Tu mano: ${CF.propia.length} de ${n}</h2><p>${c.rules.peso ? `Peso ${P.pesoDe(CF.propia)} de ${P.pesoMax(c)}. ` : ''}${esc_(v.msg)}</p><div class="fichas">${orden.map(i => `<button data-a="f" data-v="${i}" aria-label="${esc_(nm(i))}" aria-pressed="${CF.propia.includes(i)}" class="${P.card(i).sil && !c.calle ? 'no' : ''}">${miniatura(i, CF.fichas.b)}</button>`).join('')}</div><div class="pie"><button data-a="azar">Al azar</button><button class="gordo" data-a="ok"${v.ok ? '' : ' disabled'}>Usar esta mano</button></div>`, (a, x) => { if (a === 'ok') return abrirMesa(); if (a === 'azar') CF.propia = P.manoAlAzar(c, CF.esc0); if (a === 'f') { x = +x; if (CF.propia.includes(x)) CF.propia = CF.propia.filter(q => q !== x); else if (CF.propia.length < n && (c.calle || !P.card(x).sil)) CF.propia.push(x); } guarda(); elegirMano(); });
  $('#hoja .cont').dataset.v = 'mano'; if (ya) $('#hoja .cont').scrollTop = sc;
}
function abrirLibro() {
  const dentro = modo === 'juego' && G.s ? G.s.cfg : null;
  hoja(`<h2>Cómo se juega</h2>${dentro ? `<p><strong>${esc_(dentro.nombre)}.</strong> ${esc_(P.REGLAS.filter(r => dentro.rules[r[0]]).map(r => `${r[1]}: ${r[2]}`).join(' ') || 'Sin reglas de casa.')}</p>` : ''}<ol><li>Rueda el <strong>dado claro</strong>. Ya se sabe entre qué sumas caerá el pulso.</li><li>Cada uno pone <strong>una ficha</strong> boca abajo.</li><li>Se descubren y rueda el <strong>dado turbio</strong>. La suma es el pulso.</li><li>Por turnos, podéis <strong>quemar una ficha</strong> de la mano para mover el turbio un punto. Empieza quien va por detrás y acaba cuando los dos pasáis seguidos.</li><li>Gana la ficha que <strong>resuena</strong>, es decir, la que tiene la suma en su banda. Si resuenan las dos, la de más fuerza. El ganador se lleva la mesa y el bote; si no gana nadie, todo queda en el bote.</li></ol><h3>Dobles: el Silencio</h3><p>Si los dados acaban iguales no se mira la banda. El Silencio se come la ficha más fuerte y la otra va al bote.</p><h3>El final</h3><p>Tras cinco latidos se suma la fuerza de las fichas de cada montón. Gana quien suma más; con empate, quien tiene más fichas.</p><h3>Palabras grabadas</h3><ul>${Object.entries(P.CLAVES).map(([k, v]) => `<li><strong>${k}.</strong> ${v}</li>`).join('')}</ul><h3>Primera fundición</h3><p id="ficha-txt">Toca una ficha para leerla.</p><div class="fichas">${orden.map(i => `<button data-a="f" data-v="${i}" aria-label="${esc_(nm(i))}">${miniatura(i, CF.fichas.b)}</button>`).join('')}</div>`, (a, v) => { const c = P.card(+v), t = $('#ficha-txt'); t.innerHTML = `<strong>${esc_(c.n)}</strong>, ${P.GRADOS[c.g].nombre.toLowerCase()}${c.t ? ', ' + c.t : ''}. Banda ${banda(c)}, fuerza ${c.f}.${c.k ? ` ${c.k}: ${P.CLAVES[c.k]}` : ''} ${c.tx ? `<em>${esc_(c.tx)}</em>` : ''}`; t.scrollIntoView({ block: 'nearest' }); });
}
function abrirTiza() { hoja(`<h2>Pizarra</h2><ul class="tiza">${logs.map(([t, c]) => `<li class="${c}">${esc_(t)}</li>`).join('') || '<li>Aún no hay nada apuntado.</li>'}</ul>`); const c = $('#hoja .cont'); c.scrollTop = c.scrollHeight; }
function abrirAjustes() {
  hoja(`<h2>Ajustes</h2>${casilla('efectos', 'Sonidos de la mesa', '', CF.efectos)}${casilla('musica', 'Música', '', CF.musica)}${casilla('ayudas', 'Ayudas de cálculo', 'Muestra qué pasaría con cada movimiento.', CF.ayudas)}${casilla('rapido', 'Ritmo de taberna', 'Animaciones más cortas.', CF.rapido)}${selec('calidad', 'Imagen', [['auto', 'Automática'], ['2', 'Alta'], ['1', 'Media'], ['0', 'Ligera']], CF.calidad)}<p><a href="/experiencias/pulso">Salir a alvaroirles.com</a></p><div class="pie"><button data-a="salir">Dejar la mesa</button><button data-a="nueva">Empezar otra</button></div>`, (a, v) => {
    if (a === 'salir') return aTitulo(); if (a === 'nueva') return abrirMesa(); CF[a] = v; if (a === 'efectos' || a === 'musica') poner(a, v); if (a === 'ayudas' && G.s && !G.tut) { G.s.cfg.ayudas = v; pinta(); } if (a === 'rapido') vel = v ? 0.55 : 1; if (a === 'calidad') { E.calidad(v === 'auto' ? (tactil ? 1 : 2) : +v); medir(); } guarda();
  });
}
async function aTitulo() { animo('mesa'); ficha++; espera = null; guia = []; modo = 'titulo'; document.body.className = 'titulo'; for (const v of vis.values()) { E.e.remove(v.o); M.soltarFicha(v.o); } vis.clear(); G.s = null; E.sil = 0; quitarProbada(); cerrarHoja(); $('#cartel').classList.remove('ve'); pintaRegla(); await exponer().catch(e => { if (e !== 'abort') console.error(e); }); }
// Fichas de muestra sobre la mesa en la portada: las tuyas contra unas al azar
async function exponer() { const tk = ficha, s = P.newGame({ rules: {}, calle: true, escuela: ['', ''], dific: 'jugador' }, [['Tormenta', 'Cantero', 'El Canto'], ['Sincoro', 'Torre de Esencia', 'Mecha']].map(h => h.map(P.byName))), rival = juegoAlAzar(CF.fichas); const suelta_ = await cargar([...Object.values(s.inst).map(i => [i.owner ? rival.b : CF.fichas.b, i.cid]), [CF.fichas.d, 'd'], [rival.d, 'd']], E.r); chk(tk); juegos = [{ ...CF.fichas }, rival]; G.s = s; crearVis(); suelta_(); const H = s.P; s.table = [H[0].hand.shift(), H[1].hand.shift()]; H[0].monton = H[0].hand.splice(0); s.bote = H[1].hand.splice(0); rev = [true, true]; }

// ------------------------------------------------------------ taller: elegir borde y dorso
const PRUEBAS = ['Tormenta', 'Cantero', 'El Canto', 'Mecha', 'Torre de Esencia', 'Sincoro', 'Volcán', 'Manantial'].map(P.byName);
const pr = { o: null, n: 0, giro: 0, meta: 0, inc: 0, ag: null, vuelve: false, turno: 0 };
function quitarProbada() { pr.turno++; if (pr.o) { E.e.remove(pr.o); M.soltarFicha(pr.o); pr.o = null; } }
async function probar() {
  const t = ++pr.turno, j = { ...CF.fichas }, cid = PRUEBAS[pr.n]; pintaTaller();
  try { const suelta_ = await cargar([[j.b, cid], [j.d, 'd']], E.r); if (t !== pr.turno) return; if (pr.o) { E.e.remove(pr.o); M.soltarFicha(pr.o); } pr.o = M.crearFicha(cid, j); pr.o.traverse(q => { q.castShadow = false; }); E.e.add(pr.o); suelta_(); } catch (e) { console.error(e); if (t === pr.turno) $('#nota').textContent = e.message; }
}
function pintaTaller() {
  const f = (id, k, rev_) => { $(id).innerHTML = ESTILOS.map((e, i) => `<button data-k="${k}" data-v="${i}" aria-pressed="${CF.fichas[k] === i}">${muestra(i, rev_)}<span>${rev_ ? e.dorso : e.borde}</span></button>`).join(''); }; if (!$('#bordes').children.length) { f('#bordes', 'b'); f('#dorsos', 'd', 1); }
  for (const b of document.querySelectorAll('#taller [data-k]')) b.setAttribute('aria-pressed', CF.fichas[b.dataset.k] === +b.dataset.v); $('#nota').textContent = Math.abs(pr.meta) % 2 ? ESTILOS[CF.fichas.d].nd : ESTILOS[CF.fichas.b].nb;
}
function taller(vuelve) {
  ficha++; espera = null; guia = []; for (const v of vis.values()) { E.e.remove(v.o); M.soltarFicha(v.o); } vis.clear(); G.s = null; E.sil = 0; cerrarHoja(); $('#cartel').classList.remove('ve'); modo = 'taller'; document.body.className = 'taller'; Object.assign(pr, { giro: 0, meta: 0, inc: 0, ag: null, vuelve }); medir(); pintaRegla(); probar();
}
const verLado = k => { const x = Math.round(pr.giro / Math.PI); pr.meta = Math.abs(x) % 2 === k ? x : x + 1; };
$('#taller').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; arrancar(); son(b.dataset.k ? 'ficha' : 'toque'); if (b.dataset.k) { CF.fichas = { ...CF.fichas, [b.dataset.k]: +b.dataset.v }; guarda(); verLado(b.dataset.k === 'd' ? 1 : 0); probar(); } else if (b.id === 'ta-voltear') { pr.meta++; pintaTaller(); } else if (b.id === 'ta-otra') { pr.n = (pr.n + 1) % PRUEBAS.length; verLado(0); probar(); } else { const v = pr.vuelve; aTitulo(); if (v) abrirMesa(); } });
function moverProbada(dt) {
  const o = pr.o; if (!o) return; const k = 1 - Math.exp(-dt * 8), g = pr.ag, r = $('#taller').getBoundingClientRect(), W = vertical ? innerWidth : r.left, H = vertical ? r.top : innerHeight, d = juegoCam.d * 0.5, m = aMundo(W / 2, H / 2 + (vertical ? 6 : 0), Math.min(W * 0.8, H * (vertical ? 0.8 : 0.72)), d);
  pr.giro += (pr.meta * Math.PI - pr.giro) * k; if (!g) pr.inc *= 1 - k; const v = calmado ? 0 : 1; o.position.copy(m.p); o.scale.setScalar(m.s); o.quaternion.copy(qCam()).multiply(qX(pr.inc + (g ? g.dy : 0) + 0.1 + Math.sin(T * 0.8) * 0.07 * v)).multiply(qZ(-pr.giro - (g ? g.dx : 0) + Math.sin(T * 0.6) * 0.22 * v));
}

// ------------------------------------------------------------ entrada
const ray = new THREE.Raycaster(), pt = new THREE.Vector2();
const enMano = (x, y) => { const s = G.s; if (!s || modo !== 'juego') return null; const h = s.P[0].hand; for (const pasada of [0, 1]) for (let i = h.length - 1; i >= 0; i--) { if (!pasada && h[i] !== sel) continue; const a = pxMano(i, h.length), k = h[i] === sel ? 1.2 : 1; if (Math.abs(x - a.x) < a.t / 2 * k && Math.abs(y - a.y + (k > 1 ? a.t * 0.15 : 0)) < a.t / 2 * k) return h[i]; } return null; };
const tocable = () => espera && ['choose', 'manoCasa'].includes(espera.tipo) || (espera?.tipo === 'pulso' && P.canBurn(G.s, 0));
const cv = $('#gl');
cv.addEventListener('pointerdown', e => { arrancar(); if (modo === 'taller') { pr.ag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, n: 0 }; cv.setPointerCapture(e.pointerId); return; } const u = enMano(e.clientX, e.clientY); if (u) { if (tocable()) { arrastre = { uid: u, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, va: false, era: sel === u }; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* nada */ } } return; } tocarMundo(e.clientX, e.clientY); });
cv.addEventListener('pointermove', e => { if (pr.ag) { const g = pr.ag, x = e.clientX - g.x, y = e.clientY - g.y; g.dx = x * 0.011; g.dy = Math.max(-0.8, Math.min(0.8, y * 0.006)); g.n = Math.max(g.n, Math.hypot(x, y)); return; } if (arrastre) { arrastre.x = e.clientX; arrastre.y = e.clientY; if (!arrastre.va && espera?.tipo === 'choose' && Math.hypot(e.clientX - arrastre.x0, e.clientY - arrastre.y0) > 14) { arrastre.va = true; sel = arrastre.uid; pinta(); } } else if (e.pointerType === 'mouse') { const u = enMano(e.clientX, e.clientY); if (u !== sobre) { sobre = u; cv.style.cursor = u && tocable() ? 'pointer' : ''; } raton.x = e.clientX / innerWidth - 0.5; raton.y = e.clientY / innerHeight - 0.5; } });
const suelta = e => { if (pr.ag) { const g = pr.ag; pr.ag = null; if (g.n < 8) { if (e.type === 'pointerup') { son('vuelta'); pr.meta++; } } else { pr.giro += g.dx; pr.inc += g.dy; pr.meta = Math.round(pr.giro / Math.PI); } pintaTaller(); return; } const a = arrastre; arrastre = null; if (!a) return; if (a.va) { if (a.y < innerHeight - manoPx.hh - manoPx.tam * 0.35 && espera?.tipo === 'choose') responde({ uid: a.uid }); return; } if (e.type === 'pointercancel') return; son('toque'); if (a.era) { if (espera?.tipo === 'choose') return responde({ uid: a.uid }); sel = null; } else { sel = a.uid; fuente = null; } pinta(); };
cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta); const raton = { x: 0, y: 0 };
function tocarMundo(x, y) {
  pt.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(pt, E.c); const h = ray.intersectObjects([...[...vis.values()].filter(v => v.o.visible).map(v => v.o), ...adornos], true)[0]; if (!h) { if (sel) { sel = null; pinta(); } if (espera) { espera.mira = null; if (espera.tipo !== 'tut') pinta(); } return; }
  const a = h.object.userData.adorno; if (a) return tocarAdorno(a); const u = h.object.userData.uid, s = G.s; if (!u || modo !== 'juego') return; if (u === s.table[1] && !rev[1]) return; if (s.P[1].hand.includes(u) && !cara1()) return; if (espera && espera.tipo !== 'tut') { sel = null; espera.mira = P.cidOf(s, u); pinta(); } else if (!espera) detalle(P.cidOf(s, u));
}
function tocarAdorno(a) {
  const p = a.position, U = a.userData, b = U.base; tw(0.4, (k, r) => a.scale.setScalar(b * (1 + Math.sin(r * Math.PI * 3) * 0.06 * (1 - r)))).then(() => a.scale.setScalar(b));
  if (U.tipo === 'lampara') { U.on = !U.on; son('zumbido'); fx.chispas(v3(p.x, 1.1, p.z), '#ffd98a', 26, 2.4); }
  if (U.tipo === 'brasero') { son('quemar'); fx.fuego(v3(p.x, 0.9 * b, p.z), 60, 0.5 * b); }
  if (U.tipo === 'torre') { son('resonar', 'Aire'); M.pulsoU.value = 1; U.t = 1; fx.plano('sello', v3(p.x, 0.15, p.z), '#8fe6d8', 1.7, 1.6); for (let i = 0; i < 3; i++) fx.plano('onda', v3(p.x, 0.2, p.z), '#8fe6d8', 3, 1, { espera: i * 0.2 }); }
  if (U.tipo === 'naranjo') { const f = U.frutas.find(q => !q.userData.cae); if (!f) { U.frutas.forEach(q => { q.position.copy(q.userData.p0); q.userData.cae = 0; }); son('punto'); return; } f.userData.p0 = f.position.clone(); f.userData.cae = 1; const q0 = f.position.clone(), an = Math.random() * 6.28, x1 = q0.x + Math.cos(an) * 1.1, z1 = q0.z + Math.sin(an) * 1.1; son('vuelta'); tw(0.9, (k, r) => { f.position.set(q0.x + (x1 - q0.x) * r, 0.13 + Math.abs(Math.cos(r * Math.PI * 2.5)) * (1 - r) ** 1.6 * q0.y, q0.z + (z1 - q0.z) * r); f.rotation.x = r * 9; }, x => x).then(() => son('ficha')); }
}

// ------------------------------------------------------------ bucle
const pTit = v3(0, 0, 0), qTit = new THREE.Quaternion(), mTmp = new THREE.Matrix4(), hist = [];
function camara(dt) {
  kCam += ((modo !== 'titulo' ? 1 : 0) - kCam) * (1 - Math.exp(-dt * (calmado ? 20 : 1.9))); if (modo !== 'titulo' && kCam > 0.998) kCam = 1; const a = -0.42 + Math.sin(T * 0.09) * 0.3, R = vertical ? 21 : 18.5; pTit.set(Math.sin(a) * R, vertical ? 7.5 : 4.6 + Math.sin(T * 0.13) * 0.6, Math.cos(a) * R); mTmp.lookAt(pTit, v3(vertical ? 0 : -4.6, vertical ? 1.6 : 2.2, -2), v3(0, 1, 0)); qTit.setFromRotationMatrix(mTmp);
  const k = kCam * kCam * (3 - 2 * kCam); E.c.position.lerpVectors(pTit, juegoCam.p, k); E.c.quaternion.slerpQuaternions(qTit, juegoCam.q, k); E.c.position.x += raton.x * 0.5 * k; E.c.position.z += raton.y * 0.3 * k;
  if (E.temblor > 0.001 && !calmado) { E.c.position.x += (Math.random() - 0.5) * E.temblor; E.c.position.z += (Math.random() - 0.5) * E.temblor; E.temblor *= Math.exp(-dt * 9); } E.c.updateMatrixWorld();
}
function rotulos() {
  if (modo !== 'juego' || !G.s) return; const pone = (e, x, y, z) => { _v.set(x, y, z).project(E.c); e.style.transform = `translate(${(_v.x + 1) / 2 * innerWidth}px,${(1 - _v.y) / 2 * innerHeight}px) translate(-50%,-50%)`; };
  for (const [k, l, d] of [['p0', 'monton0', vertical ? -1.5 : 0], ['p1', 'monton1', vertical ? -1.55 : 0], ['bo', 'bote', vertical ? -1.75 : -2]]) if (et[k]) pone(et[k], L[l][0] + (d ? 0 : -1.85), 0.2, L[l][1] + d);
  const s = G.s, h = s.P[0].hand, ver = CF.ayudas && !G.tut || G.tut ? (espera && (espera.tipo === 'choose' || espera.tipo === 'manoCasa') && s.claro != null) : false; for (let i = 0; i < 9; i++) { const e = et['q' + i], u = h[i]; if (!u || !ver || sel === u || arrastre?.uid === u || (!G.tut && !s.cfg.ayudas)) { if (e) e.style.opacity = 0; continue; } const q = tag('q' + i, 'prob'), a = pxMano(i, h.length), t = opciones(P.card(P.cidOf(s, u))).map(c => `<i class="${c}"></i>`).join(''); if (q.dataset.t !== t) { q.innerHTML = t; q.dataset.t = t; } q.style.opacity = 1; q.style.transform = `translate(${a.x}px,${a.y - a.t / 2 - 1}px) translate(-50%,-50%)`; }
  const g = $('#guia'); const rs = guia.map(f => f()).filter(Boolean); while (g.children.length > rs.length) g.lastChild.remove(); while (g.children.length < rs.length) g.append(document.createElement('div')); rs.forEach((r, i) => { Object.assign(g.children[i].style, { left: r[0] + 'px', top: r[1] + 'px', width: r[2] + 'px', height: r[3] + 'px' }); });
}
let ant = 0, tPart = 0, cuadro = 0;
const fondoClaustro = v => { claustro.children.forEach((o, i) => { if (i > 1) o.visible = v; }); };
function paso(ms) {
  requestAnimationFrame(paso); const real = window.__alto ? 0 : Math.min(0.25, (ms - ant) / 1000 || 0.016), dt = Math.min(real, 0.05); ant = ms; if (document.hidden) return; T += dt; M.reloj.value = T;
  for (let i = tws.length - 1; i >= 0; i--) { const t = tws[i]; t.t += Math.min(real, 0.12); const r = Math.min(1, t.t / t.d); t.fn(t.ease(r), r); if (r >= 1) { tws.splice(i, 1); t.r(); } }
  M.pulsoU.value = Math.max(0, M.pulsoU.value - dt * 0.7); camara(dt); seguir(dt); if (modo === 'taller') moverProbada(dt); fx.tick(dt); ambiente(dt); rotulos(); fondoClaustro(kCam < 1); if (tws.length || arrastre || ++cuadro % 12 === 0) E.sombras(); if (!window.__ciego) E.pinta(dt, T);
  if (CF.calidad === 'auto' && T > 3) { hist.push(real); if (hist.length > 90) { const m = hist.slice().sort((a, b) => a - b)[45]; hist.length = 0; if (m > 0.036 && !window.__fija && E.aligera()) medir(); } }
}
function ambiente(dt) {
  tPart += dt; const fl = 0.88 + 0.12 * Math.sin(T * 9.1) * Math.sin(T * 5.3), si = 1 - E.sil * 0.9;
  for (const a of adornos) { const U = a.userData, p = a.position, b = U.base; if (U.tipo === 'lampara') { U.k = (U.k ?? 1) + ((U.on ? 1 : 0.04) - (U.k ?? 1)) * dt * 5; U.luz.emissiveIntensity = 2.6 * U.k * si; E.luz.l1.intensity = 26 * U.k * si; U.cristal.rotation.y = T * 0.4; } if (U.tipo === 'brasero') { U.luz.emissiveIntensity = 1.7 * fl * si; E.luz.l3.intensity = 13 * fl * si; if (Math.random() < dt * 5) fx.p.emite({ x: p.x + (Math.random() - 0.5) * b, y: b, z: p.z + (Math.random() - 0.5) * b, vy: 1 + Math.random(), d: 1.4, s: 0.1, k: 0, c: new THREE.Color('#ffb060'), c1: new THREE.Color('#ff3000'), rem: 3 }); } if (U.tipo === 'torre') { U.t = Math.max(0, (U.t || 0) - dt * 0.6); U.cristal.rotation.y = T * 0.6; U.cristal.position.y = 2.42 + Math.sin(T * 1.4) * 0.05; U.luz.emissiveIntensity = (1.5 + U.t * 5) * si; U.nerv.emissiveIntensity = (1 + 0.5 * Math.sin(T * 1.6) + U.t * 5) * si; } }
  if (mesa.userData.nerv) mesa.userData.nerv.emissiveIntensity = (0.75 + 0.3 * Math.sin(T * 0.9) + M.pulsoU.value * 2.6) * si; { const S = claustro.children[0].userData; S.brasa.emissiveIntensity = 2.1 * fl * si; S.lampara.emissiveIntensity = 2.4 * si; claustro.children[1].material.color.setScalar(2.6 * (0.94 + 0.06 * fl) * si); if (Math.random() < dt * 4) fx.p.emite({ x: -23.6 + (Math.random() - 0.5) * 2, y: -6, z: -2.4 + (Math.random() - 0.5) * 2, vy: 1.4 + Math.random(), d: 1.8, s: 0.16, k: 0, c: new THREE.Color('#ffb060'), c1: new THREE.Color('#ff3000'), rem: 3 }); }
  if (mesa.userData.gemas) mesa.userData.gemas.emissiveIntensity = (0.22 + 0.12 * Math.sin(T * 1.3) + M.pulsoU.value * 2) * si; claustro.userData.nerv.emissiveIntensity = (0.8 + 0.4 * Math.sin(T * 0.9)) * si; claustro.userData.lamparas.emissiveIntensity = 4 * fl * si;
  while (tPart > 0.09) { tPart -= 0.09; const j = modo === 'juego', c = new THREE.Color(Math.random() < 0.75 ? '#ffcf90' : '#a8efe2'); fx.p.emite({ x: (Math.random() - 0.5) * (j ? L.W * 1.1 : 26), y: Math.random() * (j ? 3 : 8), z: (Math.random() - 0.5) * (j ? L.D * 1.1 : 26), vx: 0.1, vy: 0.06, vz: 0.05, d: 5 + Math.random() * 4, s: 0.05 + Math.random() * 0.06, s1: 0.05, c, al: 0.55 * si, rem: 0.25, fr: 0.99 }); }
  for (const u of vis.values()) { const c = u.o.userData; if (c.cristal && u.o.visible) c.u.uBri.value = 0.5 + 0.18 * Math.sin(T * 2 + c.cid) + (P.card(c.cid).g === 'tormenta' && Math.sin(T * 1.1 + c.cid * 3) > 0.985 ? 1.2 : 0); }
}
async function inicio() {
  const barra = $('.vela i').style, espera_ = ms => new Promise(r => setTimeout(r, ms)); barra.width = '4%';
  await Promise.race([Promise.all(["700 40px 'Grenze Gotisch'", "600 40px 'Grenze Gotisch'", "400 20px Grenze", "600 20px Grenze"].map(f => document.fonts.load(f))), espera_(4000)]).catch(() => { });
  E = crearEscena(cv); fx = new Efectos(E.e, E.c, tactil ? 1400 : 3000); const n = CF.calidad === 'auto' ? (tactil ? 1 : 2) : +CF.calidad; M.Q.relieve = n > 1 ? 40 : 24;
  await TX.hacerTexturas(n > 1 ? 1024 : 512, k => { barra.width = 4 + k * 66 + '%'; }); claustro = M.crearClaustro(n); E.e.add(claustro); barra.width = '80%'; await espera_(20);
  dados.claro = M.crearDado(false, n > 1 ? 40 : 26); dados.turbio = M.crearDado(true, n > 1 ? 40 : 26); dados.claro.quaternion.copy(qCara(5, 0.3)); dados.turbio.quaternion.copy(qCara(3, -0.4)); E.e.add(dados.claro, dados.turbio); E.calidad(n); medir(); barra.width = '92%'; await Promise.race([exponer().catch(e => console.error(e)), espera_(15000)]); poner('efectos', CF.efectos); poner('musica', CF.musica);
  camara(1); E.r.compile(E.e, E.c); barra.width = '100%'; document.body.className = 'titulo'; requestAnimationFrame(paso); await espera_(150);
  // El navegador no deja sonar nada sin un toque: la portada se abre con él y la música entra a la vez.
  arrancar(); await espera_(200);
  if (estadoMusica().contexto !== 'running') await new Promise(ok => { const c = $('#cargando'); c.classList.add('lista'); if (!tactil) $('#entrar').focus({ preventScroll: true }); c.addEventListener('click', () => { arrancar(); ok(); }, { once: true }); });
  $('#cargando').classList.add('fuera'); setTimeout(() => $('#cargando').remove(), 1000);
  for (const k of ['pointerup', 'keydown']) addEventListener(k, arrancar, { once: true, capture: true });
  let tr; addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(medir, 60); });
  $('#t-jugar').onclick = () => { arrancar(); son('toque'); abrirMesa(); }; $('#t-aprender').onclick = () => { arrancar(); son('toque'); tutorial(); }; $('#t-fichas').onclick = () => { arrancar(); son('toque'); taller(false); }; $('#t-libro').onclick = $('#b-libro').onclick = () => { arrancar(); son('toque'); abrirLibro(); }; $('#b-tiza').onclick = () => { son('toque'); abrirTiza(); }; $('#b-menu').onclick = () => { son('toque'); abrirAjustes(); };
  addEventListener('keydown', e => { if (!$('#hoja').hidden) { if (e.key === 'Escape' && !$('#hoja .cerrar').hidden) cerrarHoja(); return; } if (!espera || e.target.tagName === 'BUTTON' && e.key === 'Enter') return; const h = G.s.P[0].hand, n = +e.key; if (n >= 1 && n <= h.length && tocable()) { sel = h[n - 1]; pinta(); } if (e.key === 'Enter') $('#botones .gordo:not(:disabled)')?.click(); if (e.key === 'ArrowUp') $('#b-subir')?.click(); if (e.key === 'ArrowDown') $('#b-bajar')?.click(); if (e.key === 'p') $('#b-pasar')?.click(); });
  // Acceso para pruebas automáticas; en la página publicada no existe.
  if (window.__prueba) window.__pulso = { musica: estadoMusica, G, P, get espera() { return espera; }, responde, vis, E, pr, get juegos() { return juegos; }, get modo() { return modo; }, px: () => G.s.P[0].hand.map((u, i) => ({ u, ...pxMano(i, G.s.P[0].hand.length) })), vel: v => { vel = v; } };
}
inicio().catch(e => { console.error(e); $('#cargando p').textContent = 'Este navegador no ha podido abrir la mesa en 3D: ' + (e.message || e); });
