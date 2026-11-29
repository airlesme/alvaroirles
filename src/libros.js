// Catálogo de la página de Libros.
//
// Cada ficha admite estos campos. Lo que valga null sale en la página como
// «pendiente» y no enlaza a ninguna parte:
//   titulo      Título del libro.
//   serie       Lugar en la serie (p. ej. «Libro I de la trilogía de Maeren»).
//   portada     Ruta de la imagen en /public (p. ej. '/portadas/raices.jpg').
//               Proporción recomendada 2:3 (1.600 × 2.400 px, JPG).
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
      portada: null, // PENDIENTE: archivo de portada.
      sinopsis: [
        'En Zenvar todo canta. La Esencia mana del suelo y se guarda en cristales, y de esos cristales cuelgan la luz de las ciudades, el agua que sube a los pisos altos y el frío que conserva la carne. Funciona tan bien y desde hace tanto que ya nadie la escucha. Por eso, la mañana en que la torre nueva de Dorhavn se rompe delante de cinco mil personas y la ciudad se queda a oscuras, todo el mundo tiene preguntas y ninguna es la que importa: se pregunta cuántos han quedado debajo, y quién responderá, y cuánto va a costar. Nadie pregunta por qué ha caído. Nadie salvo una chica de quince años que estaba en la tribuna y que, mucho antes de que se rompiera nada, oyó algo que no oyó nadie más.',
        'Lo que le ocurre después no se parece a una aventura. Hay un precio, y los precios se cobran. Hay un viaje que no termina donde debía terminar, y en mitad de ese viaje un lugar tranquilo y soleado, sin heridos y sin sangre, donde el mundo sencillamente deja de contestar. Cien días más tarde, en un pueblo donde nadie conoce su apellido, la misma chica lleva las cuentas de una posada de ruta, escucha a los carreteros y va reuniendo, renglón a renglón, lo que nadie quiso averiguar. Pero la respuesta que busca no está en ningún camino ni en ninguna posada: está guardada, con su fecha y su firma, dentro del único edificio del mundo en el que no debería poner un pie. La pregunta no es si conseguirá entrar. Es qué tendrá que entregar a cambio.',
      ],
      amazon: null, // PENDIENTE: enlace de Amazon/KDP.
    },
    {
      id: 'zenvar-2',
      titulo: null, // PENDIENTE: título.
      serie: null,
      portada: null,
      sinopsis: [],
      amazon: null,
    },
    {
      id: 'zenvar-3',
      titulo: null, // PENDIENTE: título.
      serie: null,
      portada: null,
      sinopsis: [],
      amazon: null,
    },
  ],
}

export const costumbristas = {
  titulo: 'Novelas cortas',
  entrada: null, // PENDIENTE: una o dos líneas de presentación.
  libros: [
    { id: 'costumbrista-1', titulo: null, serie: null, portada: null, sinopsis: [], amazon: null },
    { id: 'costumbrista-2', titulo: null, serie: null, portada: null, sinopsis: [], amazon: null },
  ],
}
