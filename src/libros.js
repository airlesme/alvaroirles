// Catálogo de la página de Libros.
//
// Cada ficha admite estos campos. Lo que valga null sale en la página como
// «pendiente» y no enlaza a ninguna parte:
//   titulo      Título del libro.
//   serie       Lugar en la serie (p. ej. «Libro I de la trilogía de Maeren»).
//   portada     Ruta de la imagen en /public (p. ej. '/portadas/raices.jpg').
//               JPG a 500 × 750 px (2:3). Se muestra como un libro en 3D.
//   lomo        Color del lomo (el tono del borde izquierdo de la portada).
//   sinopsis    Lista de párrafos.
//   amazon      Enlace a la ficha de Amazon/KDP.

export const zenvar = {
  titulo: 'Zenvar',
  entrada:
    'En Zenvar todo canta. La trilogía de Maeren cuenta lo que ocurre cuando ' +
    'una civilización entera depende del canto del mundo y ha olvidado cómo ' +
    'escucharlo.',
  libros: [
    {
      id: 'las-raices-del-silencio',
      titulo: 'Las raíces del silencio',
      serie: 'Libro I de la trilogía de Maeren',
      portada: '/portadas/las-raices-del-silencio.jpg',
      lomo: '#3e3629',
      sinopsis: [
        'En Zenvar todo canta. La Esencia mana del suelo y se guarda en cristales, y de esos cristales cuelgan la luz de las ciudades, el agua que sube a los pisos altos y el frío que conserva la carne. Funciona tan bien y desde hace tanto que ya nadie la escucha. Por eso, la mañana en que la torre nueva de Dorhavn se rompe delante de cinco mil personas y la ciudad se queda a oscuras, todo el mundo tiene preguntas y ninguna es la que importa: se pregunta cuántos han quedado debajo, y quién responderá, y cuánto va a costar. Nadie pregunta por qué ha caído. Nadie salvo una chica de quince años que estaba en la tribuna y que, mucho antes de que se rompiera nada, oyó algo que no oyó nadie más.',
        'Lo que le ocurre después no se parece a una aventura. Hay un precio, y los precios se cobran. Hay un viaje que no termina donde debía terminar, y en mitad de ese viaje un lugar tranquilo y soleado, sin heridos y sin sangre, donde el mundo sencillamente deja de contestar. Cien días más tarde, en un pueblo donde nadie conoce su apellido, la misma chica lleva las cuentas de una posada de ruta, escucha a los carreteros y va reuniendo, renglón a renglón, lo que nadie quiso averiguar. Pero la respuesta que busca no está en ningún camino ni en ninguna posada: está guardada, con su fecha y su firma, dentro del único edificio del mundo en el que no debería poner un pie. La pregunta no es si conseguirá entrar. Es qué tendrá que entregar a cambio.',
      ],
      amazon: null, // PENDIENTE: enlace de Amazon/KDP.
    },
    {
      id: 'el-canto-del-mundo',
      titulo: 'El canto del mundo',
      serie: 'Una historia de Zenvar',
      portada: '/portadas/el-canto-del-mundo.jpg',
      lomo: '#2f5b66',
      sinopsis: [], // PENDIENTE: sinopsis.
      amazon: null, // PENDIENTE: enlace de Amazon/KDP.
    },
  ],
}

export const costumbristas = {
  titulo: 'Relatos cortos',
  entrada: null, // PENDIENTE: una o dos líneas de presentación.
  libros: [
    {
      id: 'donde-aun-cabemos-todos',
      titulo: 'Donde aún cabemos todos',
      serie: null,
      portada: '/portadas/donde-aun-cabemos-todos.jpg',
      lomo: '#807369',
      sinopsis: [], // PENDIENTE: sinopsis.
      amazon: null, // PENDIENTE: enlace de Amazon/KDP.
    },
    {
      id: 'la-casa-no-olvida',
      titulo: 'La casa no olvida',
      serie: null,
      portada: '/portadas/la-casa-no-olvida.jpg',
      lomo: '#756a52',
      sinopsis: [], // PENDIENTE: sinopsis.
      amazon: null, // PENDIENTE: enlace de Amazon/KDP.
    },
  ],
}
