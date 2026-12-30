// Pulso: reglas del juego y rival. No depende de la pantalla ni de three.js.
const Pulso = (() => {
  const TONOS = ['Luz', 'Lumbre', 'Agua', 'Piedra', 'Aire'];

  // Formas de sacar cada suma con dos dados (de 36).
  const WAYS = {};
  for (let s = 2; s <= 12; s++) {
    let w = 0;
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) w++;
    WAYS[s] = w;
  }
  // la fuerza se calcula, no se elige.
  const TABLA = [[2, 9], [4, 8], [6, 7], [9, 6], [12, 5], [15, 4], [19, 3], [24, 2], [36, 1]];
  const fuerzaTabla = w => { for (const [m, f] of TABLA) if (w <= m) return f; return 1; };

  // grados.
  const GRADOS = {
    'lámpara':  { nombre: 'De lámpara',  rareza: 'común',            material: 'barro cocido',                bonus: 0, peso: 1 },
    'taller':   { nombre: 'De taller',   rareza: 'poco común',       material: 'hueso o loza',                bonus: 0, peso: 2 },
    'torre':    { nombre: 'De torre',    rareza: 'rara',             material: 'vidrio',                      bonus: 1, peso: 3 },
    'tormenta': { nombre: 'De tormenta', rareza: 'épica',            material: 'cristal sellado',             bonus: 2, peso: 4 },
    'Canto':    { nombre: 'De Canto',    rareza: 'legendaria',       material: 'cristal con Esencia; zumba',  bonus: 0, peso: 5 },
    'Silencio': { nombre: 'De Silencio', rareza: 'edición de calle', material: 'cristal negro, sin sello',   bonus: 0, peso: 3 },
  };

  const CLAVES = {
    Eco: 'Si el pulso queda a un punto de su banda, también resuena, pero con fuerza 1.',
    Firme: 'El Silencio no se la come: si hay dobles, vuelve a tu mano.',
    Zumbido: 'Mientras está en la mesa, puedes mover el dado turbio un punto una vez sin quemar ficha.',
    Reliquia: 'Nunca se pierde en una apuesta.',
  };

  const D = 'dobles';
  // Primera fundición. La fuerza NO se escribe aquí: se calcula.
  const RAW = [
    ['Mecha', 'lámpara', 'Luz', [[4, 10]], '', ''],
    ['Farol de esquina', 'lámpara', 'Luz', [[6, 8]], '', 'El primero que se enciende y el último que se apaga.'],
    ['Lámpara de mesilla', 'lámpara', 'Luz', [[5, 7]], '', 'Para leer cuando ya duerme la casa.'],
    ['Candil de mina', 'lámpara', 'Luz', [[4, 5]], '', 'Poca luz, pero no se va.'],
    ['Brasero', 'lámpara', 'Lumbre', [[8, 10]], '', 'Calienta los pies y nada más.'],
    ['Piedra de calor', 'lámpara', 'Lumbre', [[9, 10]], '', 'Se mete en la cama un rato antes.'],
    ['Alacena fría', 'lámpara', 'Agua', [[3, 5]], '', ''],
    ['Pozo afinado', 'lámpara', 'Agua', [[6, 7]], '', 'Sube el agua sin cuerda.'],
    ['Losa de umbral', 'lámpara', 'Piedra', [[5, 9]], '', 'La gastan los pies, no las herramientas.'],
    ['Perfumero', 'lámpara', 'Aire', [[7, 8]], '', 'Huele a lo que quieras que huela la casa.'],
    ['Noria', 'taller', 'Agua', [[6, 8]], 'Eco', ''],
    ['Piedra de alivio', 'taller', 'Agua', [[2, 4]], 'Firme', 'Del barbero. No cura: quita.'],
    ['Horno de vidriero', 'taller', 'Lumbre', [[10, 11]], 'Eco', ''],
    ['Resonador de bolsillo', 'taller', 'Aire', [[5, 8]], 'Zumbido', 'Zumba antes de que sepas para qué.'],
    ['Campana de posta', 'taller', 'Aire', [[8, 9]], 'Eco', ''],
    ['Cantero', 'taller', 'Piedra', [[7, 9]], 'Firme', ''],
    ['Farolero', 'taller', 'Luz', [[3, 6]], 'Zumbido', 'Recorre la ciudad al atardecer, aunque ya no haga falta.'],
    ['Nervadura', 'torre', 'Piedra', [[6, 8]], 'Firme', 'Sostiene la piedra y lleva la Esencia.'],
    ['Torre de Esencia', 'torre', 'Piedra', [[4, 7]], 'Firme', ''],
    ['La ciudad encendida', 'torre', 'Luz', [[7, 7]], 'Eco', 'Toda a la vez, sin un parpadeo.'],
    ['Resonador de plaza', 'torre', 'Luz', [[5, 6]], 'Zumbido', ''],
    ['Manantial', 'torre', 'Agua', [[8, 10]], 'Eco', ''],
    ['Forja de mina', 'torre', 'Lumbre', [[11, 11]], 'Firme', ''],
    ['Tormenta', 'tormenta', 'Aire', [[9, 11]], 'Eco', 'La Esencia resonando en la frecuencia de la tormenta.'],
    ['Volcán', 'tormenta', 'Lumbre', [[11, 12]], 'Firme', ''],
    ['Crecida', 'tormenta', 'Agua', [[2, 3]], 'Zumbido', ''],
    ['Alud', 'tormenta', 'Piedra', [[3, 5]], 'Firme', ''],
    ['Escudo de linaje', 'tormenta', 'Luz', [[6, 8]], 'Reliquia', 'No se juega: se enseña.'],
    ['El Canto', 'Canto', null, [[2, 3], [11, 12]], 'Eco', 'Antes del cristal, la voz.'],
    ['Los que escuchaban', 'Canto', null, [[4, 4], [10, 10]], 'Firme', 'Hablaban con el mundo. El mundo contestaba.'],
    ['Sincoro', 'Silencio', null, D, '', 'El silencio de una melodía.'],
    ['Quietud', 'Silencio', null, D, 'Zumbido', 'El aire contiene la respiración.'],
  ];
  const CARDS = RAW.map(([n, g, t, bands, k, tx], i) => {
    const sil = bands === D;
    const ways = sil ? 6 : bands.reduce((a, [lo, hi]) => { for (let s = lo; s <= hi; s++) a += WAYS[s]; return a; }, 0);
    const f = sil ? 0 : g === 'Canto' ? 9 : Math.min(9, fuerzaTabla(ways) + GRADOS[g].bonus);
    return { id: i, n, g, t, bands, k, tx, ways, f, sil };
  });
  const card = cid => CARDS[cid];
  const byName = n => CARDS.find(c => c.n === n).id;

  const bandText = c => c.sil ? 'dobles' : c.bands.map(([lo, hi]) => lo === hi ? `${lo}` : `${lo}–${hi}`).join(' y ');
  const inBand = (c, sum) => !c.sil && c.bands.some(([lo, hi]) => sum >= lo && sum <= hi);
  const bandDist = (c, sum) => c.sil ? 99 : Math.min(...c.bands.map(([lo, hi]) => sum < lo ? lo - sum : sum > hi ? sum - hi : 0));

  const ESCUELAS = {
    Ninguna: 'Sin escuela.',
    Aldoria: 'Sus fichas de Luz y Piedra son Firmes. Reliquia y linaje.',
    Veyra: 'Puede quemar fichas del bote en vez de las suyas, una vez por latido. Todo es mercancía, incluso lo ajeno.',
    Khorval: 'Puede llevar dos fichas de Silencio. Domesticar lo que no se debe.',
    Ylthar: 'No puede quemar fichas, pero gana los empates. Renuncia y fe.',
    Oskarn: 'Una vez por partida, ve la ficha del rival antes de elegir la suya. Astucia de frontera.',
  };

  // reglas de casa.
  const REGLAS = [
    ['abierta', 'Mesa abierta', 'Las fichas se juegan boca arriba, primero quien va perdiendo. Sin farol: cálculo puro.', 'El claustro del Templo, para enseñar a los novicios.'],
    ['peso', 'Peso', 'La mano de siete no puede pasar de 14 de peso (18 con Latido largo).', 'El claustro del Templo.'],
    ['sinQuemar', 'Sin quemar', 'No hay puja: el turbio es el que sale.', 'Las casas de familia; se juega con niños.'],
    ['tonoDia', 'Tono del día', 'El dado claro del primer latido fija el tono (1 Luz, 2 Lumbre, 3 Agua, 4 Piedra, 5 Aire, 6 ninguno). Las fichas de ese tono tienen +1 de fuerza.', 'Los soportales del mercado.'],
    ['dosTurbios', 'Dos turbios', 'Los dos dados se tiran después de elegir; no hay nada a la vista.', 'Las tabernas del puente, donde se juega rápido y se bebe.'],
    ['silencioLargo', 'Silencio largo', 'En dobles, el Silencio se come también todo el bote.', 'Los muelles y los almacenes de carga.'],
    ['manoCasa', 'Mano de casa', 'Una vez por partida, quien lo pague (una ficha al bote) puede volver a tirar el claro.', 'Las casas aldorias: el privilegio de repetir la suerte.'],
    ['latidoLargo', 'Latido largo', 'Siete latidos en vez de cinco, con nueve fichas en la mano.', 'Torneos.'],
    ['silVuelve', 'Silencio que vuelve', 'La ficha de Silencio que gana un latido vuelve a la mano de su dueño y se puede jugar otra vez.', 'La costumbre del puente y de los muelles.'],
  ];
  // [nombre, reglas, texto, edición de calle, al mejor de]
  const SITIOS = [
    ['Mesa básica', {}, 'Las reglas del juego, sin costumbres de la casa.', 0, 1],
    ['Claustro del Templo', { abierta: 1, peso: 1 }, 'Mesa abierta y Peso: las manos a la vista, cálculo puro.', 0, 1],
    ['Final del torneo de la Espera', { abierta: 1, peso: 1 }, 'Mesa abierta y Peso, al mejor de tres partidas.', 0, 3],
    ['Tabernas del puente', { dosTurbios: 1, silVuelve: 1 }, 'Dos turbios y fichas de Silencio: deprisa y a ciegas.', 1, 1],
    ['Muelles y almacenes', { silencioLargo: 1, silVuelve: 1 }, 'Silencio largo: en dobles se come también el bote.', 1, 1],
    ['Soportales del mercado', { tonoDia: 1 }, 'Tono del día: el primer claro da +1 a las fichas de un tono.', 0, 1],
    ['Casa aldoria', { manoCasa: 1 }, 'Mano de casa: pagas una ficha y repites el claro.', 0, 1],
    ['Casa de familia', { sinQuemar: 1 }, 'Sin quemar: el turbio es el que sale.', 0, 1],
    ['Torneo de latido largo', { latidoLargo: 1, peso: 1 }, 'Siete latidos, nueve fichas y 18 de peso.', 0, 1],
  ];
  const APUESTAS = ['A nada', 'A la mejor', 'A lo ganado', 'A deuda'];

  const handSize = cfg => cfg.rules.latidoLargo ? 9 : 7;
  const pesoMax = cfg => cfg.rules.latidoLargo ? 18 : 14;
  const maxSil = (cfg, esc) => !cfg.calle ? 0 : esc === 'Khorval' ? 2 : 1;
  const pesoDe = cids => cids.reduce((a, c) => a + GRADOS[card(c).g].peso, 0);

  function validaMano(cfg, esc, cids) {
    const n = handSize(cfg);
    const sil = cids.filter(c => card(c).sil).length;
    if (sil > maxSil(cfg, esc)) return { ok: false, msg: cfg.calle ? `Demasiadas fichas de Silencio (máximo ${maxSil(cfg, esc)}).` : 'Sin la edición de calle no hay fichas de Silencio.' };
    if (cfg.rules.peso && pesoDe(cids) > pesoMax(cfg)) return { ok: false, msg: `Te pasas de peso (${pesoDe(cids)} de ${pesoMax(cfg)}).` };
    if (new Set(cids).size !== cids.length) return { ok: false, msg: 'No se repiten fichas.' };
    if (cids.length !== n) return { ok: false, msg: `Faltan fichas: ${cids.length} de ${n}.` };
    return { ok: true, msg: 'Mano válida.' };
  }

  function manoAlAzar(cfg, esc, rng = Math.random, base = []) {
    const n = handSize(cfg);
    for (let intento = 0; intento < 400; intento++) {
      const pool = CARDS.map(c => c.id).filter(c => !base.includes(c) && (cfg.calle || !card(c).sil));
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      const h = base.slice();
      for (const c of pool) {
        if (h.length >= n) break;
        const t = h.concat(c);
        if (t.filter(x => card(x).sil).length > maxSil(cfg, esc)) continue;
        if (cfg.rules.peso && pesoDe(t) > pesoMax(cfg)) continue;
        h.push(c);
      }
      if (h.length === n) return h;
    }
    return null;
  }
  const MANOS_APRENDER = [
    ['Mecha', 'Farol de esquina', 'Alacena fría', 'Piedra de calor', 'Cantero', 'Campana de posta', 'Manantial'],
    ['Losa de umbral', 'Lámpara de mesilla', 'Candil de mina', 'Brasero', 'Farolero', 'Noria', 'Torre de Esencia'],
  ].map(h => h.map(byName));

  // ------------------------------------------------------------------ estado
  function newGame(cfg, hands, rng = Math.random) {
    const s = {
      cfg, rng, inst: {}, bote: [], fuera: [], latido: 0, N: cfg.rules.latidoLargo ? 7 : 5,
      claro: null, turbio: null, table: [null, null], tono: null,
      thrower: rng() < 0.5 ? 0 : 1, lastLoser: null, pulso: null,
      manoCasaUsed: [false, false], oskarnUsed: [false, false], hist: [],
      P: [0, 1].map(p => ({ hand: [], monton: [], traidas: [] })),
    };
    let u = 1;
    hands.forEach((h, p) => h.forEach(cid => {
      const uid = 'u' + (u++);
      s.inst[uid] = { uid, cid, owner: p };
      s.P[p].hand.push(uid); s.P[p].traidas.push(uid);
    }));
    return s;
  }
  const cidOf = (s, uid) => uid == null ? null : s.inst[uid].cid;
  const esc = (s, p) => s.cfg.escuela[p];
  // s.forced: cola de tiradas preparadas (partida guiada). Si está vacía, dados de verdad.
  const d6 = s => s.forced && s.forced.length ? s.forced.shift() : 1 + Math.floor(s.rng() * 6);
  const tonoActivo = s => s.cfg.rules.tonoDia && s.tono != null && s.tono >= 0 ? TONOS[s.tono] : null;
  const effF = (s, cid) => { const c = card(cid); return c.f + (c.t && c.t === tonoActivo(s) ? 1 : 0); };
  const firme = (s, p, cid) => { const c = card(cid); return c.k === 'Firme' || (esc(s, p) === 'Aldoria' && (c.t === 'Luz' || c.t === 'Piedra')); };
  const score = (s, p) => s.P[p].monton.reduce((a, u) => a + effF(s, cidOf(s, u)), 0);
  const boteF = s => s.bote.reduce((a, u) => a + effF(s, cidOf(s, u)), 0);

  function isOver(s) {
    return s.latido >= s.N || (!s.P[0].hand.length && !s.P[1].hand.length);
  }
  function startLatido(s) {
    if (isOver(s)) return false;
    s.latido++;
    if (s.latido > 1) s.thrower = 1 - s.thrower;
    s.claro = s.turbio = null; s.table = [null, null]; s.pulso = null;
    return true;
  }
  function rollClaro(s) { s.claro = d6(s); }
  function rollTurbio(s) { if (s.cfg.rules.dosTurbios) s.claro = d6(s); s.turbio = d6(s); }
  function fixTono(s) {
    if (!s.cfg.rules.tonoDia || s.tono != null || s.latido !== 1 || s.claro == null) return false;
    s.tono = s.claro <= 5 ? s.claro - 1 : -1;
    return true;
  }
  // Quien va perdiendo; si empatan, quien perdió el latido anterior; si no lo hubo, quien no ha tirado.
  function behind(s) {
    const a = score(s, 0), b = score(s, 1);
    if (a < b) return { p: 0, why: 'va por detrás' };
    if (b < a) return { p: 1, why: 'va por detrás' };
    if (s.lastLoser != null) return { p: s.lastLoser, why: 'empate a puntos; perdió el latido anterior' };
    return { p: 1 - s.thrower, why: 'empate a puntos; no ha tirado los dados' };
  }
  function canManoCasa(s, p) { return s.cfg.rules.manoCasa && !s.manoCasaUsed[p] && s.claro != null && s.P[p].hand.length > 0; }
  function payManoCasa(s, p, uid) {
    const h = s.P[p].hand, i = h.indexOf(uid);
    if (!canManoCasa(s, p) || i < 0) throw new Error('Mano de casa no permitida');
    h.splice(i, 1); s.bote.push(uid); s.manoCasaUsed[p] = true; s.claro = d6(s);
  }
  function play(s, p, uid) {
    const h = s.P[p].hand, i = h.indexOf(uid);
    if (i < 0 || s.table[p]) throw new Error('Jugada ilegal');
    h.splice(i, 1); s.table[p] = uid;
  }
  function canOskarn(s, p) {
    return esc(s, p) === 'Oskarn' && !s.oskarnUsed[p] && !s.cfg.rules.abierta && s.P[p].hand.length > 0 && (s.P[1 - p].hand.length > 0 || s.table[1 - p]);
  }

  // ------------------------------------------------------------------ el pulso
  const canBurn = (s, p) => !s.cfg.rules.sinQuemar && esc(s, p) !== 'Ylthar';
  function zumbUid(s, p) {
    const u = s.table[p];
    if (!u || card(cidOf(s, u)).k !== 'Zumbido' || s.pulso.zumbUsed[u]) return null;
    return u;
  }
  const veyraOk = (s, p) => esc(s, p) === 'Veyra' && !s.pulso.veyraUsed[p] && s.bote.length > 0;
  function beginPulso(s) {
    const b = behind(s);
    s.pulso = { actor: b.p, why: b.why, passes: 0, zumbUsed: {}, veyraUsed: [false, false], moves: 0 };
    return b;
  }
  function actionsFor(s, p) {
    const acts = [{ type: 'pass' }];
    if (s.cfg.rules.sinQuemar) return acts;
    for (const dir of [-1, 1]) {
      const t = s.turbio + dir;
      if (t < 1 || t > 6) continue;
      if (canBurn(s, p)) for (const uid of s.P[p].hand) acts.push({ type: 'burn', uid, dir });
      const z = zumbUid(s, p); if (z) acts.push({ type: 'zumbido', uid: z, dir });
      if (veyraOk(s, p)) acts.push({ type: 'veyra', dir });
    }
    return acts;
  }
  function veyraPick(s) {
    let best = null;
    for (const u of s.bote) if (best == null || effF(s, cidOf(s, u)) < effF(s, cidOf(s, best))) best = u;
    return best;
  }
  function applyAction(s, p, a) {
    const P = s.pulso;
    if (P.actor !== p) throw new Error('No es su turno');
    const legal = actionsFor(s, p).some(x => x.type === a.type && x.dir === a.dir && (x.uid === a.uid || a.uid === undefined));
    if (!legal) throw new Error('Acción ilegal ' + JSON.stringify(a));
    const out = { ...a, p };
    if (a.type === 'pass') {
      P.passes++;
    } else {
      P.passes = 0; P.moves++;
      if (a.type === 'burn') { const h = s.P[p].hand; h.splice(h.indexOf(a.uid), 1); s.bote.push(a.uid); }
      if (a.type === 'zumbido') P.zumbUsed[a.uid] = true;
      if (a.type === 'veyra') { const u = veyraPick(s); s.bote.splice(s.bote.indexOf(u), 1); s.fuera.push({ uid: u, why: 'veyra' }); out.removed = u; P.veyraUsed[p] = true; }
      s.turbio += a.dir;
    }
    P.actor = 1 - p;
    out.ended = P.passes >= 2;
    return out;
  }

  // ------------------------------------------------------------------ resolución
  function resonance(s, cid, sum) {
    const c = card(cid);
    if (c.sil) return { res: false, f: 0 };
    if (inBand(c, sum)) return { res: true, f: effF(s, cid), eco: false };
    if (c.k === 'Eco' && bandDist(c, sum) === 1) return { res: true, f: 1, eco: true };
    return { res: false, f: 0 };
  }
  function resolveCore(s, cids, claro, turbio) {
    const R = s.cfg.rules, sum = claro + turbio, dob = claro === turbio;
    const out = { dob, sum, res: [null, null], winner: null, fate: [null, null], boteFate: 'stay', why: '', eatenTarget: [] };
    const present = [0, 1].filter(i => cids[i] != null);
    if (dob) {
      const sil = present.filter(i => card(cids[i]).sil);
      if (sil.length === 1) {
        const w = sil[0], o = 1 - w;
        out.winner = w; out.fate[w] = R.silVuelve ? 'hand' : 'monton';
        if (cids[o] != null) { out.fate[o] = firme(s, o, cids[o]) ? 'hand' : 'eaten'; out.eatenTarget = [o]; }
        out.boteFate = R.silencioLargo ? 'eaten' : 'winner';
        out.why = 'silencio-gana';
      } else if (sil.length === 2) {
        out.fate = ['bote', 'bote'];
        out.boteFate = R.silencioLargo ? 'eaten' : 'stay';
        out.why = 'silencio-doble';
      } else {
        const fs = present.map(i => effF(s, cids[i]));
        const mx = present.length ? Math.max(...fs) : 0;
        present.forEach((i, j) => {
          const target = fs[j] === mx;
          if (target) out.eatenTarget.push(i);
          out.fate[i] = firme(s, i, cids[i]) ? 'hand' : target ? 'eaten' : 'bote';
        });
        out.boteFate = R.silencioLargo ? 'eaten' : 'stay';
        out.why = 'silencio';
      }
      return out;
    }
    for (const i of present) out.res[i] = resonance(s, cids[i], sum);
    const ok = i => !!(out.res[i] && out.res[i].res);
    let w = null;
    if (ok(0) && !ok(1)) w = 0;
    else if (ok(1) && !ok(0)) w = 1;
    else if (ok(0) && ok(1)) {
      const f0 = out.res[0].f, f1 = out.res[1].f;
      if (f0 > f1) w = 0; else if (f1 > f0) w = 1;
      else {
        const y0 = esc(s, 0) === 'Ylthar', y1 = esc(s, 1) === 'Ylthar';
        if (y0 && !y1) { w = 0; out.why = 'ylthar'; } else if (y1 && !y0) { w = 1; out.why = 'ylthar'; } else out.why = 'empate';
      }
    } else out.why = 'nadie';
    if (w != null) { out.winner = w; present.forEach(i => out.fate[i] = 'monton'); out.boteFate = 'winner'; if (!out.why) out.why = 'gana'; }
    else { present.forEach(i => out.fate[i] = 'bote'); out.boteFate = 'stay'; }
    return out;
  }
  function previewResolve(s) {
    return resolveCore(s, [cidOf(s, s.table[0]), cidOf(s, s.table[1])], s.claro, s.turbio);
  }
  function applyResolve(s) {
    const r = previewResolve(s);
    const moved = { toMonton: [], toHand: [], eaten: [], toBote: [], boteEaten: [], boteTaken: [] };
    if (r.boteFate === 'eaten') { for (const u of s.bote) { s.fuera.push({ uid: u, why: 'silencio' }); moved.boteEaten.push(u); } s.bote = []; }
    if (r.boteFate === 'winner') { for (const u of s.bote) { s.P[r.winner].monton.push(u); moved.boteTaken.push(u); } s.bote = []; }
    [0, 1].forEach(i => {
      const u = s.table[i]; if (!u) return;
      const f = r.fate[i];
      if (f === 'monton') { s.P[r.winner].monton.push(u); moved.toMonton.push(u); }
      else if (f === 'hand') { s.P[i].hand.push(u); moved.toHand.push(u); }
      else if (f === 'eaten') { s.fuera.push({ uid: u, why: 'silencio' }); moved.eaten.push(u); }
      else { s.bote.push(u); moved.toBote.push(u); }
    });
    s.lastLoser = r.winner == null ? null : 1 - r.winner;
    s.hist.push({ latido: s.latido, claro: s.claro, turbio: s.turbio, cids: [cidOf(s, s.table[0]), cidOf(s, s.table[1])], winner: r.winner, why: r.why });
    s.table = [null, null];
    return { r, moved };
  }
  function final(s) {
    const sc = [score(s, 0), score(s, 1)], n = [s.P[0].monton.length, s.P[1].monton.length];
    let winner = null, why = '';
    if (sc[0] !== sc[1]) { winner = sc[0] > sc[1] ? 0 : 1; why = 'más puntos'; }
    else {
      const y0 = esc(s, 0) === 'Ylthar', y1 = esc(s, 1) === 'Ylthar';
      if (y0 !== y1) { winner = y0 ? 0 : 1; why = 'empate a puntos; Ylthar gana los empates'; }
      else if (n[0] !== n[1]) { winner = n[0] > n[1] ? 0 : 1; why = 'empate a puntos; más fichas'; }
      else why = 'empate total';
    }
    return { sc, n, winner, why };
  }
  // Solo informativo: el prototipo no guarda colección.
  function apuesta(s, fin) {
    const a = s.cfg.apuesta, w = fin.winner, L = [];
    const nom = u => card(cidOf(s, u)).n;
    const eatenUids = new Set(s.fuera.filter(f => f.why !== 'veyra').map(f => f.uid));
    if (a === 'A nada') return ['Se jugaba por jugar: nadie pierde nada.'];
    if (w == null) return ['Empate: nadie se lleva nada.'];
    const l = 1 - w;
    const quien = w === 0 ? 'Tú te llevas' : 'La máquina se lleva';
    if (a === 'A la mejor') {
      const cand = s.P[l].traidas.filter(u => card(cidOf(s, u)).k !== 'Reliquia');
      cand.sort((x, y) => card(cidOf(s, y)).f - card(cidOf(s, x)).f || GRADOS[card(cidOf(s, y)).g].peso - GRADOS[card(cidOf(s, x)).g].peso);
      L.push(cand.length ? `${quien} la mejor ficha del rival: ${nom(cand[0])}.` : 'Todas las fichas del perdedor son Reliquia: no se lleva nada.');
    } else if (a === 'A lo ganado') {
      for (const p of [0, 1]) {
        const aj = s.P[p].monton.filter(u => s.inst[u].owner !== p);
        const ok = aj.filter(u => card(cidOf(s, u)).k !== 'Reliquia');
        L.push(`${p === 0 ? 'Tú te quedas' : 'La máquina se queda'} ${ok.length ? ok.map(nom).join(', ') : 'nada del rival'}.`);
      }
    } else if (a === 'A deuda') {
      const ok = s.P[l].traidas.filter(u => card(cidOf(s, u)).k !== 'Reliquia' && !eatenUids.has(u));
      L.push(`${quien} las fichas del perdedor: ${ok.length ? ok.map(nom).join(', ') : 'ninguna'}.`);
      const perdidas = [...eatenUids].filter(u => card(cidOf(s, u)).k !== 'Reliquia');
      if (perdidas.length) L.push(`El Silencio no devuelve lo que se come: se pierden ${perdidas.map(nom).join(', ')}.`);
    }
    return L;
  }

  // ------------------------------------------------------------------ la máquina
  const AI = {
    keep(s, cid) { const c = card(cid); return 3 + 0.8 * effF(s, cid) + (c.k ? 0.4 : 0) + (c.sil ? 1.5 : 0); },
    valueFor(s, p, cids, claro, turbio, bF) {
      const r = resolveCore(s, cids, claro, turbio);
      let v = 0;
      if (r.winner != null) {
        let tot = r.boteFate === 'winner' ? bF : 0;
        [0, 1].forEach(i => { if (r.fate[i] === 'monton') tot += effF(s, cids[i]); });
        v += r.winner === p ? tot : -tot;
      }
      [0, 1].forEach(i => { if (r.fate[i] === 'eaten') v += (i === p ? -0.3 : 0.3) * AI.keep(s, cids[i]); });
      if (r.boteFate === 'eaten') v += 0; // el bote desaparece para los dos
      return v;
    },
    pool(s, p, knownCid) {
      const opp = 1 - p;
      if (knownCid !== undefined) return [knownCid];
      if (!s.P[opp].hand.length) return [null];
      // Con Mesa abierta las manos están a la vista. En las demás mesas la máquina
      // no mira la mano del rival: descuenta lo que ya le ha visto jugar.
      if (s.cfg.rules.abierta) return s.P[opp].hand.map(u => cidOf(s, u));
      const vistas = s.cfg.dific === 'tahur' ? new Set(s.P[opp].traidas.filter(u => !s.P[opp].hand.includes(u) && u !== s.table[opp]).map(u => cidOf(s, u))) : new Set();
      return CARDS.filter(c => (s.cfg.calle || !c.sil) && !vistas.has(c.id)).map(c => c.id);
    },
    evalCard(s, p, cid, claros, pool) {
      const opp = 1 - p, bF = boteF(s);
      let v = 0, n = 0;
      for (const cl of claros) for (let t = 1; t <= 6; t++) for (const o of pool) {
        const cids = [null, null]; cids[p] = cid; cids[opp] = o;
        v += AI.valueFor(s, p, cids, cl, t, bF); n++;
      }
      v /= n;
      if (s.latido < s.N) v -= 0.35 * AI.keep(s, cid);
      return v;
    },
    // El tahúr elige contando con el pulso que vendrá después de los dados.
    evalHondo(s, p, uid, claros, knownCid) {
      const opp = 1 - p, cid = cidOf(s, uid);
      let pool = AI.pool(s, p, knownCid);
      const cl = claros.length > 1 ? [2, 4, 5] : claros, listo = s.cfg.dific === 'tahur', tope = listo ? (claros.length > 1 ? 6 : 11) : 4;
      if (!s.cfg.rules.abierta && pool.length > tope) {
        if (!s._muestra || s._muestra.l !== s.latido) {
          const a = pool.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(s.rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
          s._muestra = { l: s.latido, a: a.slice(0, tope) };
        }
        pool = s._muestra.a;
      }
      const porRival = pool.map(o => {
        let v = 0;
        for (const c of cl) for (let t = 1; t <= 6; t++) {
          const q = { ...s, claro: c, turbio: t, inst: { ...s.inst, x: { uid: 'x', cid: o, owner: opp } }, table: [null, null], P: s.P.map(z => ({ ...z })) };
          q.table[p] = uid; q.P[p].hand = s.P[p].hand.filter(z => z !== uid);
          q.table[opp] = o == null ? null : 'x';
          if (o != null && !s.table[opp]) { const h = s.P[opp].hand; let i = h.findIndex(z => cidOf(s, z) === o); if (i < 0) i = 0; q.P[opp].hand = h.filter((_, j) => j !== i); }
          const actor = beginPulso(q).p;
          v += AI.pulsoAction(q, p, { actor, depth: listo ? 5 : 2 });
        }
        return v / (cl.length * 6);
      });
      const media = porRival.reduce((a, x) => a + x, 0) / porRival.length;
      let v = s.cfg.rules.abierta && knownCid === undefined ? 0.7 * Math.min(...porRival) + 0.3 * media : media;
      if (s.latido < s.N) v -= 0.35 * AI.keep(s, cid);
      return v;
    },
    chooseCard(s, p, opt = {}) {
      const hand = s.P[p].hand;
      if (!hand.length) return null;
      const claros = s.claro != null ? [s.claro] : [1, 2, 3, 4, 5, 6];
      let best = null, bv = -1e9;
      for (const u of hand) {
        const cid = cidOf(s, u);
        let v;
        if (s.cfg.dific === 'novicio') {
          const c = card(cid);
          let pr = 0; for (const cl of claros) for (let t = 1; t <= 6; t++) pr += (c.sil ? cl === t : inBand(c, cl + t)) ? 1 : 0;
          v = pr / (claros.length * 6) * (c.sil ? 4 : effF(s, cid)) + s.rng() * 14;
        } else if (!s.cfg.rules.sinQuemar) {
          v = AI.evalHondo(s, p, u, claros, opt.knownCid);
        } else {
          v = AI.evalCard(s, p, cid, claros, AI.pool(s, p, opt.knownCid)) + (s.rng() - 0.5) * 0.3;
        }
        if (v > bv) { bv = v; best = u; }
      }
      return best;
    },
    manoCasa(s, p) {
      if (!canManoCasa(s, p) || s.P[p].hand.length < 2) return null;
      const hand = s.P[p].hand;
      const cheapest = hand.slice().sort((a, b) => AI.keep(s, cidOf(s, a)) - AI.keep(s, cidOf(s, b)))[0];
      if (s.cfg.dific === 'novicio') return s.claro <= 1 && s.rng() < 0.5 ? cheapest : null;
      const pool = AI.pool(s, p);
      const rest = hand.filter(u => u !== cheapest).map(u => cidOf(s, u));
      const best = cl => Math.max(...rest.map(c => AI.evalCard(s, p, c, [cl], pool)));
      const cur = Math.max(...hand.map(u => AI.evalCard(s, p, cidOf(s, u), [s.claro], pool)));
      let exp = 0; for (let c = 1; c <= 6; c++) exp += best(c); exp /= 6;
      return exp - cur > 0.5 * AI.keep(s, cidOf(s, cheapest)) + 0.3 ? cheapest : null;
    },
    useOskarn(s, p) {
      if (!canOskarn(s, p) || !s.P[1 - p].hand.length) return false;
      return s.latido >= s.N - 1 || boteF(s) >= 8 || s.rng() < 0.12;
    },
    // Búsqueda minimax del pulso. Se quema siempre la ficha que menos vale conservar.
    // Con opt devuelve solo el valor esperado del pulso para p.
    pulsoAction(s, p, opt) {
      const acts = actionsFor(s, p);
      if (!opt && acts.length === 1) return acts[0];
      const lvl = s.cfg.dific, opp = 1 - p;
      const depth = opt ? opt.depth : lvl === 'tahur' ? 9 : lvl === 'jugador' ? 4 : 1;
      const cids = [cidOf(s, s.table[0]), cidOf(s, s.table[1])];
      // Quemar una ficha sobrante cuesta poco; quemar una que hará falta para
      // jugar un latido posterior cuesta un latido entero.
      const quedan = s.N - s.latido;
      const L = [0, 1].map(q => {
        const list = (q === p || s.cfg.rules.abierta)
          ? s.P[q].hand.map(u => ({ u, keep: AI.keep(s, cidOf(s, u)), f: effF(s, cidOf(s, u)) })).sort((a, b) => a.keep - b.keep)
          : s.P[q].hand.map(() => ({ u: null, keep: 1.5, f: 3 }));
        const sobran = s.P[q].hand.length - quedan;
        list.forEach((x, i) => { if (i >= sobran) x.keep += 6; });
        return list;
      });
      const cb = [canBurn(s, 0), canBurn(s, 1)];
      const z0 = [!!zumbUid(s, 0), !!zumbUid(s, 1)];
      const vy0 = [esc(s, 0) === 'Veyra' && !s.pulso.veyraUsed[0], esc(s, 1) === 'Veyra' && !s.pulso.veyraUsed[1]];
      const bote0 = s.bote.map(u => effF(s, cidOf(s, u))).sort((a, b) => a - b);
      const memo = new Map();
      const term = (t, b, bote) => {
        let v = AI.valueFor(s, p, cids, s.claro, t, bote.reduce((a, x) => a + x, 0));
        for (let i = 0; i < b[p]; i++) v -= L[p][i].keep;
        for (let i = 0; i < b[opp]; i++) v += L[opp][i].keep;
        return v;
      };
      const ins = (arr, x) => { const a = arr.slice(); let i = 0; while (i < a.length && a[i] < x) i++; a.splice(i, 0, x); return a; };
      function rec(t, b, z, vy, bote, passes, actor, d) {
        if (passes >= 2 || d === 0) return term(t, b, bote);
        const key = [t, b[0], b[1], +z[0], +z[1], +vy[0], +vy[1], bote.join('.'), passes, actor, d].join(',');
        if (memo.has(key)) return memo.get(key);
        const max = actor === p;
        let best = rec(t, b, z, vy, bote, passes + 1, 1 - actor, d - 1);
        const see = v => { if (max ? v > best : v < best) best = v; };
        for (const dir of [-1, 1]) {
          const nt = t + dir; if (nt < 1 || nt > 6) continue;
          if (cb[actor] && b[actor] < L[actor].length) {
            const nb = b.slice(); nb[actor]++;
            see(rec(nt, nb, z, vy, ins(bote, L[actor][b[actor]].f), 0, 1 - actor, d - 1));
          }
          if (z[actor]) { const nz = z.slice(); nz[actor] = false; see(rec(nt, b, nz, vy, bote, 0, 1 - actor, d - 1)); }
          if (vy[actor] && bote.length) { const nv = vy.slice(); nv[actor] = false; see(rec(nt, b, z, nv, bote.slice(1), 0, 1 - actor, d - 1)); }
        }
        memo.set(key, best);
        return best;
      }
      const b0 = [0, 0], t0 = s.turbio, ps = s.pulso.passes;
      if (opt) return rec(t0, b0, z0, vy0, bote0, 0, opt.actor, depth);
      let bestA = { type: 'pass' }, bestV = rec(t0, b0, z0, vy0, bote0, ps + 1, opp, depth - 1) + 0.05;
      for (const dir of [-1, 1]) {
        const nt = t0 + dir; if (nt < 1 || nt > 6) continue;
        const cand = [];
        if (cb[p] && L[p].length) { const nb = b0.slice(); nb[p]++; cand.push([{ type: 'burn', uid: L[p][0].u, dir }, rec(nt, nb, z0, vy0, ins(bote0, L[p][0].f), 0, opp, depth - 1)]); }
        if (z0[p]) { const nz = z0.slice(); nz[p] = false; cand.push([{ type: 'zumbido', uid: s.table[p], dir }, rec(nt, b0, nz, vy0, bote0, 0, opp, depth - 1) + 0.02]); }
        if (vy0[p] && bote0.length) { const nv = vy0.slice(); nv[p] = false; cand.push([{ type: 'veyra', dir }, rec(nt, b0, z0, nv, bote0.slice(1), 0, opp, depth - 1)]); }
        for (const [a, v] of cand) if (v > bestV) { bestV = v; bestA = a; }
      }
      if (lvl === 'novicio' && bestA.type !== 'pass' && s.rng() < 0.75) return { type: 'pass' };
      return bestA;
    },
  };

  return {
    TONOS, WAYS, TABLA, GRADOS, CLAVES, CARDS, ESCUELAS, REGLAS, SITIOS, APUESTAS, MANOS_APRENDER,
    card, byName, bandText, inBand, bandDist, handSize, pesoMax, maxSil, pesoDe, validaMano, manoAlAzar,
    newGame, cidOf, effF, firme, score, boteF, isOver, startLatido, rollClaro, rollTurbio, fixTono, behind,
    canManoCasa, payManoCasa, play, canOskarn, canBurn, zumbUid, veyraOk, beginPulso, actionsFor, applyAction,
    resonance, resolveCore, previewResolve, applyResolve, final, apuesta, tonoActivo, AI,
  };
})();
export default Pulso;
