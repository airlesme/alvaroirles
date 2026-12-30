// Los efectos se sintetizan: dados de hueso, barro, fuego y cristal. La música es
// musica.mp3 («Pulse theme»): suena la entrada una vez y luego gira entre BUCLE[0] y
// BUCLE[1] (24 compases a 116,5 ppm; reparado un corte de la grabación en 0:30). Si el archivo no carga, toca un laúd sintetizado.
let A, sal, rev, amb, mus, on = { efectos: true, musica: true }, tMus = 0;
const N = (d, f) => { const b = A.createBuffer(1, A.sampleRate * d, A.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = f(i / A.sampleRate, i); return b; };
let ruidoB, filtro, pista, retraso;
const BUCLE = [8.339, 57.733], VOL = 0.42, bytes = fetch('musica.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
// Se decodifica durante la carga, sin esperar al primer toque.
const lista = bytes.then(b => new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 48000).decodeAudioData(b)).catch(() => null); let t0 = 0;
async function ponerPista() {
  try {
    const b = await lista; if (!b) throw new Error('sin pista'); pista = A.createBufferSource(); pista.buffer = b; pista.loop = true; pista.loopStart = BUCLE[0]; pista.loopEnd = BUCLE[1]; pista.connect(mus); pista.start(); retraso = performance.now() - t0;
  } catch (e) { mus.connect(rev); tMus = A.currentTime + 0.5; setInterval(laud, 400); }
}
// 'pulso' apaga un poco la música para poder contar; 'mesa' la devuelve.
export function animo(k) { if (!filtro) return; const p = k === 'pulso', t = A.currentTime; filtro.frequency.setTargetAtTime(p ? 1100 : 18000, t, p ? 0.5 : 0.12); filtro.gainPulso.gain.setTargetAtTime(p ? 0.6 : 1, t, p ? 0.5 : 0.12); }
export const estadoMusica = () => ({ retraso, contexto: A?.state, duracion: pista?.buffer.duration, bucle: pista?.loop && [pista.loopStart, pista.loopEnd], volumen: mus?.gain.value, filtro: filtro?.frequency.value });
export function arrancar() {
  if (A) { A.resume(); return; } const K = window.AudioContext || window.webkitAudioContext; if (!K) return; A = new K(); t0 = performance.now(); if (A.state === 'suspended') A.resume();
  const cp = A.createDynamicsCompressor(); sal = A.createGain(); sal.gain.value = 0.8; sal.connect(cp); cp.connect(A.destination);
  rev = A.createConvolver(); const ir = A.createBuffer(2, A.sampleRate * 2.6, A.sampleRate); for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < x.length; i++) { const t = i / A.sampleRate; x[i] = (Math.random() * 2 - 1) * Math.exp(-t * 2.4) * (t < 0.02 ? t * 50 : 1); } } rev.buffer = ir; const rg = A.createGain(); rg.gain.value = 0.3; rev.connect(rg); rg.connect(sal);
  ruidoB = N(2, () => Math.random() * 2 - 1);
  amb = A.createGain(); amb.gain.value = 1; amb.connect(sal); const fondo = A.createGain(); fondo.gain.value = 0; fondo.gain.setTargetAtTime(1, A.currentTime, 1.5); fondo.connect(amb);
  for (const [f, g] of [[110, 0.012], [165.3, 0.008], [220.6, 0.007], [331, 0.004]]) { const o = A.createOscillator(), q = A.createGain(), l = A.createOscillator(), lg = A.createGain(); o.frequency.value = f; q.gain.value = g; l.frequency.value = 0.07 + Math.random() * 0.12; lg.gain.value = g * 0.6; l.connect(lg); lg.connect(q.gain); o.connect(q); q.connect(fondo); o.start(); l.start(); }
  const v = A.createBufferSource(), vf = A.createBiquadFilter(), vg = A.createGain(); v.buffer = ruidoB; v.loop = true; vf.type = 'bandpass'; vf.frequency.value = 320; vf.Q.value = 0.6; vg.gain.value = 0.014; v.connect(vf); vf.connect(vg); vg.connect(fondo); v.start();
  mus = A.createGain(); mus.gain.value = on.musica ? VOL : 0; filtro = A.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 18000; filtro.Q.value = 0.3; filtro.gainPulso = A.createGain(); mus.connect(filtro); filtro.connect(filtro.gainPulso); filtro.gainPulso.connect(amb); ponerPista();
  document.addEventListener('visibilitychange', () => { if (document.hidden) A.suspend(); else A.resume(); });
}
const salida = (g, r = 0.5) => { g.connect(sal); if (r) { const s = A.createGain(); s.gain.value = r; g.connect(s); s.connect(rev); } };
function tono(f, d, v, { tipo = 'sine', t = 0, f1, at = 0.004, r = 0.6 } = {}) { const o = A.createOscillator(), g = A.createGain(), T = A.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, T); if (f1) o.frequency.exponentialRampToValueAtTime(f1, T + d); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + at); g.gain.exponentialRampToValueAtTime(0.0001, T + d); o.connect(g); salida(g, r); o.start(T); o.stop(T + d + 0.05); }
function soplo(d, v, { f = 1200, f1, Q = 1, tipo = 'bandpass', t = 0, at = 0.003, r = 0.3 } = {}) { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(), T = A.currentTime + t; s.buffer = ruidoB; b.type = tipo; b.Q.value = Q; b.frequency.setValueAtTime(f, T); if (f1) b.frequency.exponentialRampToValueAtTime(f1, T + d); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + at); g.gain.exponentialRampToValueAtTime(0.0001, T + d); s.connect(b); b.connect(g); salida(g, r); s.start(T, Math.random()); s.stop(T + d + 0.05); }
const camp = (f, v, d = 2, t = 0) => { for (const [k, a] of [[1, 1], [2.01, 0.5], [2.76, 0.32], [5.4, 0.14]]) tono(f * k, d / k ** 0.4, v * a, { t, r: 1 }); };
let cuerdas = {};
function cuerda(f, v, t) { const k = Math.round(f); if (!cuerdas[k]) { const n = Math.round(A.sampleRate / f), l = Array.from({ length: n }, () => Math.random() * 2 - 1); let p = 0; cuerdas[k] = N(1.9, () => { const a = l[p], b = l[(p + 1) % n]; l[p] = (a + b) * 0.4982; p = (p + 1) % n; return a; }); } const s = A.createBufferSource(), g = A.createGain(), b = A.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = 2400; s.buffer = cuerdas[k]; g.gain.value = v; s.connect(b); b.connect(g); g.connect(mus); s.start(t); }
const ESC = [146.83, 164.81, 174.61, 196, 220, 246.94, 261.63, 293.66, 329.63, 349.23, 392, 440]; let nota = 7, compas = 0;
function laud() { if (!A || A.state !== 'running' || !on.musica || document.hidden) return; if (tMus < A.currentTime) tMus = A.currentTime + 0.1; while (tMus < A.currentTime + 0.9) { const b = compas % 12; if (b === 0 || b === 6) cuerda([73.42, 87.31, 98, 110][(compas / 6 | 0) % 4 === 3 ? 3 : (compas / 24 | 0) % 3], 0.32, tMus); if ([0, 2, 3, 5, 6, 8, 9].includes(b) && Math.random() < 0.72) { nota = Math.max(1, Math.min(11, nota + [-2, -1, -1, 1, 1, 2][Math.random() * 6 | 0])); cuerda(ESC[nota], 0.2 + Math.random() * 0.08, tMus); } compas++; tMus += 0.29 * (compas % 48 > 44 ? 1.5 : 1); } }
const S = {
  dado: v => { soplo(0.05, 0.5 * (v || 1), { f: 2600 + Math.random() * 1400, Q: 3 }); tono(520 + Math.random() * 260, 0.06, 0.22 * (v || 1), { tipo: 'triangle' }); },
  ficha: () => { soplo(0.09, 0.4, { f: 900, Q: 1.2 }); tono(150, 0.16, 0.5, { f1: 60 }); tono(880, 0.08, 0.08, { tipo: 'triangle' }); },
  vuelta: () => soplo(0.2, 0.13, { f: 700, f1: 2600, Q: 0.8, at: 0.06 }),
  toque: () => { tono(660, 0.05, 0.09, { tipo: 'triangle' }); soplo(0.03, 0.1, { f: 3000 }); },
  quemar: () => { soplo(1.1, 0.42, { f: 500, f1: 1900, Q: 0.5, at: 0.12 }); for (let i = 0; i < 14; i++) soplo(0.03, 0.22, { f: 3000 + Math.random() * 3000, t: Math.random() * 0.9, Q: 4 }); tono(90, 0.7, 0.3, { f1: 45 }); },
  mover: () => { camp(740, 0.06, 0.8); soplo(0.12, 0.2, { f: 1800, Q: 2, t: 0.1 }); },
  zumbido: () => { tono(110, 1.2, 0.14, { tipo: 'sawtooth', at: 0.2, r: 0.4 }); tono(112.4, 1.2, 0.12, { tipo: 'sawtooth', at: 0.2 }); camp(440, 0.05, 1.4); },
  resonar: k => camp({ Luz: 587, Lumbre: 392, Agua: 494, Piedra: 294, Aire: 659 }[k] || 523, 0.13, 2.6),
  silencio: () => { if (amb) { amb.gain.cancelScheduledValues(0); amb.gain.setTargetAtTime(0, A.currentTime, 0.12); amb.gain.setTargetAtTime(1, A.currentTime + 3.4, 1.2); } tono(70, 2.4, 0.6, { f1: 24, at: 0.5, r: 0.2 }); soplo(1.5, 0.3, { f: 4000, f1: 90, Q: 0.7, at: 1.2 }); },
  gana: () => [0, 4, 7, 9, 11].forEach((n, i) => camp(ESC[n], 0.09, 1.8, i * 0.09)), pierde: () => [7, 5, 2].forEach((n, i) => camp(ESC[n] / 2, 0.1, 1.6, i * 0.16)),
  triunfo: () => [0, 2, 4, 7, 4, 7, 9, 11].forEach((n, i) => { camp(ESC[n] * 1, 0.11, 2.6, i * 0.14); }), agua: () => tono(420, 0.2, 0.2, { f1: 1100 }), punto: () => camp(1174, 0.04, 0.6),
};
export function son(k, ...a) { if (A && on.efectos && A.state === 'running') try { S[k](...a); } catch (e) { /* sin sonido */ } }
export function poner(k, v) { on[k] = v; if (k === 'musica' && mus) mus.gain.setTargetAtTime(v ? VOL : 0, A.currentTime, 0.2); }
