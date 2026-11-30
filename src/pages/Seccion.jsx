import useTitulo from '../components/useTitulo.js'

export default function Seccion({ titulo }) {
  useTitulo(titulo)

  return (
    <section className="seccion">
      <h1>{titulo}</h1>
      {/* PENDIENTE: contenido de la sección. */}
    </section>
  )
}
