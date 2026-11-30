// Catálogo de la página de Libros.
//
// Cada ficha admite estos campos. Lo que valga null sale en la página como
// «pendiente» y no enlaza a ninguna parte:
//   titulo      Título del libro.
//   serie       Lugar en la serie (p. ej. «Libro I de la trilogía de Maeren»).
//   portada     Ruta de la imagen en /public (p. ej. '/portadas/raices.jpg').
//               JPG a 500 × 750 px (2:3). Se muestra como un libro en 3D.
//   sinopsis    Lista de párrafos.
//   amazon      Enlace a la ficha de Amazon/KDP.

// Perfil de autor en Amazon, enlazado arriba de la página de Libros.
export const perfilAmazon =
  'https://www.amazon.es/stores/%C3%81lvaro-Irles-Melgarejo/author/B0GC563JH6'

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
      sinopsis: [
        'En Zenvar todo canta. La Esencia mana del suelo y se guarda en cristales que dan luz a las ciudades y agua a los pisos altos. Funciona tan bien que nadie la escucha. Cuando la torre nueva de Dorhavn se rompe delante de cinco mil personas, todos preguntan cuántos han quedado debajo y quién pagará. Nadie pregunta por qué cayó. Nadie, salvo una chica de quince años que, antes de que nada se rompiera, oyó algo que nadie más oyó.',
        'Cien días después, en un pueblo donde nadie conoce su apellido, empieza a reunir lo que nadie quiso averiguar. La respuesta está en el único lugar del mundo donde no debería entrar. La pregunta no es si conseguirá entrar, sino qué tendrá que entregar a cambio.',
      ],
      amazon: null, // PENDIENTE: enlace de Amazon/KDP.
    },
    {
      id: 'el-canto-del-mundo',
      titulo: 'El canto del mundo',
      serie: 'Una historia de Zenvar',
      portada: '/portadas/el-canto-del-mundo.jpg',
      sinopsis: [
        'Los manantiales se apagan y el silencio cubre las montañas de Zenvar. Lira, una campesina que oye lo que otros han olvidado, emprende un viaje junto a Maeren, una cristalista marcada por la culpa, hacia el Manantial del Corazón, donde aún vibra la última nota del mundo. Por el camino hay templos donde se adora el silencio y bosques donde los ecos guardan memoria.',
        'Una fantasía épica sobre un mundo agotado y sobre la responsabilidad que compartimos con el planeta. Si te interesa, puedes leerlo en Amazon.',
      ],
      amazon: 'https://www.amazon.es/El-Canto-del-Mundo-historia-ebook/dp/B0G4VZW4MD',
    },
  ],
}

export const costumbristas = {
  titulo: 'Novelas cortas',
  entrada: null, // PENDIENTE: una o dos líneas de presentación.
  libros: [
    {
      id: 'la-casa-no-olvida',
      titulo: 'La casa no olvida',
      serie: null,
      portada: '/portadas/la-casa-no-olvida.jpg',
      sinopsis: [
        'Claudia creyó haber dejado atrás el pasado: el pueblo, la casa, el pozo. Pero una llamada la devuelve a San Xusto de Bréamo, donde alguien desapareció y algo quedó enterrado. A medida que la realidad se resquebraja, tendrá que responder a una pregunta que lleva años evitando: qué ocurrió realmente aquella noche.',
        'Un thriller psicológico sobre la culpa, la memoria y los secretos que persiguen. Si quieres saber la respuesta, la encontrarás en Amazon.',
      ],
      amazon: 'https://www.amazon.es/casa-olvida-%C3%81lvaro-Irles-Melgarejo-ebook/dp/B0H2SNNWH3',
    },
    {
      id: 'donde-aun-cabemos-todos',
      titulo: 'Donde aún cabemos todos',
      serie: null,
      portada: '/portadas/donde-aun-cabemos-todos.jpg',
      sinopsis: [
        'Miguel Ortega lleva treinta y siete años con el mismo coche. A sus sesenta y cinco tiene que cambiarlo, y descubre que aquel coche era el único sitio donde su familia, la que tiene y la que perdió, todavía cabía.',
        'Una historia de humor seco y ternura cotidiana sobre lo que guardamos sin darnos cuenta, y sobre lo que, tarde o temprano, hay que aprender a soltar. Si te reconoces en él, puedes leerla en Amazon.',
      ],
      amazon: 'https://www.amazon.es/Donde-a%C3%BAn-cabemos-todos-familia-ebook/dp/B0HM888N4N',
    },
  ],
}
