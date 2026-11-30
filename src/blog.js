// Entradas del blog, de la más reciente a la más antigua.
//
// Cada entrada admite estos campos:
//   id       Parte final de la dirección: /blog/<id>.
//   titulo   Título de la entrada.
//   fecha    Fecha de publicación, 'AAAA-MM-DD'. null = sin fecha todavía.
//   texto    Lista de párrafos. Mientras esté vacía, la entrada sale en la
//            lista como «En preparación» y no se puede abrir.
export const entradas = [
  {
    id: 'la-ia-y-el-error-barato',
    titulo: 'La IA y el error barato', // PENDIENTE: título definitivo.
    fecha: null, // PENDIENTE: fecha de publicación.
    texto: [], // PENDIENTE: texto de la entrada.
  },
]

const formato = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

// «2026-11-30» → «30 de noviembre de 2026».
export function fechaLarga(fecha) {
  return fecha ? formato.format(new Date(`${fecha}T00:00:00Z`)) : null
}
