// Catálogo de Experiencias: juegos, simuladores y demás piezas interactivas.
//
// Cada una vive entera en su carpeta, /public/apps/<id>/, con su propio
// index.html, y no comparte código con la web. Aquí solo está su ficha:
//   id        Nombre de la carpeta y final de la dirección: /experiencias/<id>.
//   titulo    Título.
//   tipo      Qué es, en pocas palabras («Juego de mesa»).
//   resumen   Una o dos frases, para la lista.
//   texto     Lista de párrafos, para su página.
//   detalles  Lista de líneas cortas: cómo se juega, duración, requisitos.
//   imagen    Captura de 1280 × 720 px en /public/capturas/.
//   alt       Descripción de la captura.
//   accion    Texto del botón que la abre.
//   libro     Opcional. id del libro con el que está vinculada (src/libros.js).
//             Hace que aparezca también en la ficha de ese libro.
//   enLibro   Opcional. Frase que la presenta dentro de la ficha del libro.
export const experiencias = [
  {
    id: 'pulso',
    titulo: 'Pulso',
    tipo: 'Juego de mesa',
    resumen:
      'El juego de fichas y dados que se echa en Thalenor. Treinta y dos ' +
      'fichas, dos dados y un rival que también sabe contar.',
    texto: [
      'En Thalenor, la ciudad del Templo, se juega a Pulso. Rueda un dado, eliges una ficha a escondidas y rueda el segundo. Gana la ficha que resuena con la suma. Pero antes de cerrar la cuenta puedes quemar otra de tu mano para torcer los dados, y tu rival también.',
      'Si los dados salen iguales, llega el Silencio y se come la ficha más fuerte de la mesa.',
      'Pulso no se juega solo en Thalenor, y en cada sitio las fichas se tallan con lo que hay a mano. Elige las tuyas: cinco bordes y cinco dorsos, de piedra, orfebrería, metal colado, pergamino o cristal, en la combinación que quieras. El rival traerá las suyas.',
      'Se juega contra la máquina, con tres niveles y nueve mesas con sus propias costumbres. Si es tu primera vez, empieza por la partida guiada: son cuatro latidos.',
    ],
    detalles: [
      'Gratis y sin registro',
      'Móvil, tableta u ordenador',
      'Una partida dura unos cinco minutos',
      'Mejor con sonido',
    ],
    imagen: '/capturas/pulso.jpg',
    alt: 'Mesa de Pulso: tapete verde con borde dorado, dos dados de hueso, una regla de latón con los números del 2 al 12 y una mano de fichas ilustradas con marco de piedra tallada.',
    accion: 'Jugar a Pulso',
    libro: 'las-raices-del-silencio',
    enLibro:
      'En Thalenor, la ciudad del Templo, se juega a Pulso. Ahora también puedes echar una partida tú.',
  },
]

// Dirección de la experiencia en sí (fuera de React).
export const rutaApp = (e) => `/apps/${e.id}/`

export const experienciasDe = (idLibro) => experiencias.filter((e) => e.libro === idLibro)
