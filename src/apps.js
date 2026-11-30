// Apps para Android, en el orden en que salen en la página.
//
// Cada app admite estos campos. Lo que valga null sale como pendiente:
//   id         Ancla de la ficha: /apps#<id>.
//   nombre     Nombre de la app.
//   problema   Una frase: qué problema resuelve, contada desde quien la usa.
//   captura    Ruta de la captura en /public (p. ej. '/apps/cuarto-oscuro.png').
//              Vertical, como sale en el móvil (unos 1080 × 2340 px).
//   playStore  Enlace a la ficha de Google Play.
export const apps = [
  {
    id: 'cuarto-oscuro',
    nombre: 'Cuarto Oscuro',
    // BORRADOR a partir del README de la app: pendiente de que Álvaro lo apruebe.
    problema:
      'Las fotos del móvil se acumulan y nadie las vuelve a mirar. Cuarto ' +
      'Oscuro las revela como un carrete: copias, hoja de contactos y notas ' +
      'del laboratorio, sin que salgan del teléfono.',
    captura: null, // PENDIENTE: captura de pantalla.
    playStore: null, // PENDIENTE: la app aún no está en Google Play.
  },
]
