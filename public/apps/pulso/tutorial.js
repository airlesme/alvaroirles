// Partida guiada: cuatro latidos con dados preparados.
import P from './motor.js';
export const TUT_MANOS = [
  ['Cantero', 'Noria', 'Mecha', 'Farol de esquina', 'Tormenta', 'Brasero', 'Sincoro'],
  ['Pozo afinado', 'Candil de mina', 'Losa de umbral', 'Resonador de bolsillo', 'Volcán'],
];
export const TUT_DADOS = [5, 3, 2, 3, 4, 5, 6, 5];
export async function guion(tk, K) {
  const { s, tut, tutLatido, tutDado, tutMaquinaJuega, tutElige, tutDescubre, tutMaquina, tutTu, resolvePhase, HL, cardR, U0, U1 } = K;
  await tut(tk, 'Bienvenido a la mesa. Vamos a echar una partida corta, con los dados preparados para que veas todo lo que puede pasar. Tú juegas con las fichas de abajo; la máquina, con las de arriba.');
  await tut(tk, 'Esta es tu mano: siete fichas. En cada latido juegas una, y las que te sobran sirven para torcer los dados en el pulso. Esta partida dura cuatro latidos, y la máquina lleva cinco fichas para que sea corta.', [HL.mano]);
  await tut(tk, 'Así se lee una ficha. Arriba, el nombre. En medio, la banda: las sumas de los dos dados con las que resuena. El Cantero resuena con 7, 8 o 9, y las once muescas del borde marcan esas sumas entre el 2 y el 12.', [cardR(U0('Cantero'))]);
  await tut(tk, 'Abajo a la izquierda, la fuerza: desempata y es lo que puntúa. No se elige, se calcula: la Mecha, de 4 a 10, resuena casi siempre y vale 1. Abajo a la derecha, el tono y, en las fichas buenas, una palabra clave.', [cardR(U0('Mecha'))]);

  // LATIDO 1: resonar y ganar la mesa
  await tutLatido(tk);
  await tutDado(tk, 'claro');
  await tut(tk, 'Primero se tira el dado claro, y lo veis los dos. Ha salido un 5, así que la suma de los dados estará entre 6 y 11.', [HL.claro]);
  await tut(tk, 'La regla de latón lo enseña: se iluminan las posibles. Y encima de cada ficha de tu mano ves con cuántos de los seis turbios resonaría.', [HL.strip, HL.mano]);
  await tutMaquinaJuega(tk, 'Pozo afinado');
  await tut(tk, 'La máquina ya ha elegido, boca abajo. Tú eliges también a ciegas: aquí se farolea.', [HL.mesa1]);
  await tutElige(tk, 'Cantero', 'Toca el Cantero dos veces, o arrástralo a la mesa. Con el claro en 5 resuena si el turbio sale 2, 3 o 4: la mitad de las veces.');
  await tutDescubre(tk);
  await tut(tk, 'Se descubren las fichas. Ella ha jugado el Pozo afinado: 6 y 7, fuerza 5. Resuena si el turbio sale 1 o 2. En la regla, su banda va arriba en violeta y la tuya abajo en dorado.', [HL.mesa1, HL.strip]);
  await tutDado(tk, 'turbio');
  await tut(tk, 'Ahora el dado turbio: un 3. La suma de los dos, el pulso, es 8.', [HL.dados]);
  P.beginPulso(s); P.applyAction(s, s.pulso.actor, { type: 'pass' }); P.applyAction(s, s.pulso.actor, { type: 'pass' });
  await tut(tk, 'Aquí vendría el pulso, que verás en el latido siguiente. Esta vez nadie toca el dado.');
  await resolvePhase(tk);
  await tut(tk, 'Con 8 solo resuena el Cantero: ganas el latido y te llevas las dos fichas a tu montón. Tus puntos son la fuerza de las fichas del montón: 4 + 5 = 9.', [HL.monton0]);

  // LATIDO 2: Eco, el pulso y el bote
  await tutLatido(tk);
  await tutDado(tk, 'claro');
  await tutMaquinaJuega(tk, 'Candil de mina');
  await tutElige(tk, 'Noria', 'Claro 2: la suma irá de 3 a 8. Juega la Noria (6 a 8). Su palabra clave es Eco: si la suma se queda a un punto de su banda, también resuena, pero con fuerza 1.');
  await tutDescubre(tk);
  await tut(tk, 'La máquina juega el Candil de mina: 4 y 5, fuerza 6.', [HL.mesa1]);
  await tutDado(tk, 'turbio');
  await tut(tk, 'Turbio 3: suma 5. El Candil resuena con fuerza 6. Tu Noria también, por Eco (el 5 está a un punto del 6), pero con fuerza 1. Resuenan las dos y gana la de más fuerza: ahora mismo gana la máquina.', [HL.strip, HL.mesa0, HL.mesa1]);
  P.beginPulso(s);
  await tut(tk, 'Ahora sí: el pulso. Por turnos, cada uno puede quemar una ficha de la mano para mover el dado turbio un punto arriba o abajo. La ficha quemada va al bote, el cubo de cobre. Empieza quien va por detrás: la máquina.', [HL.turbio, HL.bote]);
  await tutMaquina(tk, { type: 'pass' });
  await tut(tk, 'La máquina va ganando, así que pasa. En este aviso verás siempre qué pasaría si nadie moviera el dado.', [HL.aviso]);
  await tutTu(tk, { type: 'burn', uid: U0('Mecha'), dir: 1 }, 'Quema la Mecha, que vale poco, para subir el turbio a 4: tócala y luego «Subir». Con suma 6, el Candil deja de resonar y tu Noria resuena de lleno.', [cardR(U0('Mecha'))]);
  await tutMaquina(tk, { type: 'burn', uid: U1('Losa de umbral'), dir: -1 });
  await tut(tk, 'La máquina contesta: quema la Losa de umbral y baja el turbio a 3. Vuelve a ganar ella. Eso es echar un pulso.', [HL.turbio, HL.bote]);
  await tutTu(tk, { type: 'burn', uid: U0('Farol de esquina'), dir: 1 }, 'Súbelo otra vez: quema el Farol de esquina (toca la ficha y «Subir»).', [cardR(U0('Farol de esquina'))]);
  await tutMaquina(tk, { type: 'pass' });
  await tutTu(tk, { type: 'pass' }, 'La máquina pasa: ya no le compensa quemar más. Pasa tú también; cuando los dos pasáis seguidos, el pulso se acaba.', [HL.botones]);
  await resolvePhase(tk);
  await tut(tk, 'Ganas el latido y te llevas la mesa y todo el bote: las fichas quemadas también puntúan para quien gana. Ese es el riesgo de quemar: si gana el otro, se lleva lo que tú has quemado.', [HL.monton0]);

  // LATIDO 3: Zumbido, dobles y el Silencio
  await tutLatido(tk);
  await tutDado(tk, 'claro');
  await tutMaquinaJuega(tk, 'Resonador de bolsillo');
  await tutElige(tk, 'Tormenta', 'Claro 4: suma de 5 a 10. Juega la Tormenta (9 a 11), fuerza 8. Resuena si el turbio sale 5 o 6.');
  await tutDescubre(tk);
  await tut(tk, 'La máquina juega el Resonador de bolsillo. Su palabra clave es Zumbido: mientras está en la mesa, puede mover el turbio un punto una vez sin quemar nada.', [HL.mesa1]);
  await tutDado(tk, 'turbio');
  await tut(tk, 'Turbio 5: suma 9. Resuena tu Tormenta y la máquina no. De momento ganas tú.', [HL.dados, HL.strip]);
  P.beginPulso(s);
  await tutMaquina(tk, { type: 'zumbido', uid: s.table[1], dir: -1 });
  await tut(tk, 'La máquina usa el Zumbido y baja el turbio a 4. Claro 4, turbio 4: ¡dobles!', [HL.dados]);
  await tutTu(tk, { type: 'pass' }, 'Con dobles no se mira la banda: llega el Silencio y se come la ficha más fuerte de la mesa, que es tu Tormenta. Podrías quemar una ficha para romper los dobles, pero esta vez pasa, para verlo.', [HL.botones]);
  await tutMaquina(tk, { type: 'pass' });
  await resolvePhase(tk);
  await tut(tk, 'El Silencio se ha comido la Tormenta: sale de la partida. El Resonador va al bote, que se llevará quien gane el siguiente latido. Si la Tormenta hubiera sido Firme, habría vuelto a tu mano.', [HL.fuera, HL.bote]);

  // LATIDO 4: una ficha de Silencio y Firme
  await tutLatido(tk);
  await tutDado(tk, 'claro');
  await tutMaquinaJuega(tk, 'Volcán');
  await tutElige(tk, 'Sincoro', 'Último latido. Claro 6: suma de 7 a 12. Juega el Sincoro, una ficha de Silencio: no tiene banda; solo gana si salen dobles, y entonces se lleva el bote.');
  await tutDescubre(tk);
  await tut(tk, 'La máquina juega el Volcán: 11 y 12, fuerza 9. Y es Firme.', [HL.mesa1]);
  await tutDado(tk, 'turbio');
  await tut(tk, 'Turbio 5: suma 11. Resuena el Volcán; tu Sincoro, sin dobles, no.', [HL.dados, HL.strip]);
  P.beginPulso(s);
  await tutMaquina(tk, { type: 'pass' });
  await tutTu(tk, { type: 'burn', uid: U0('Brasero'), dir: 1 }, 'La máquina va ganando y pasa. Te queda el Brasero: quémalo para subir el turbio a 6. Claro 6, turbio 6… dobles.', [cardR(U0('Brasero')), HL.dados]);
  await tutMaquina(tk, { type: 'pass' });
  await tutTu(tk, { type: 'pass' }, 'A la máquina no le quedan fichas: no puede romper los dobles. Pasa y que llegue el Silencio.', [HL.botones]);
  await resolvePhase(tk);
  await tut(tk, 'Gana tu Sincoro y te llevas el bote. El Volcán es Firme: el Silencio no se lo come y vuelve a la mano de la máquina. Una ficha de Silencio no puntúa; sirve para cazar botes y castigar las fichas fuertes.', [HL.monton0, HL.monton1]);
  await tut(tk, 'Fin: cada uno suma la fuerza de las fichas de su montón. Lo que quede en el bote no es de nadie.', [HL.monton0, HL.monton1]);
}
