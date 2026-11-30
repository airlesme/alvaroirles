import useTitulo from '../components/useTitulo.js'

// PENDIENTE: biografía larga, en primera persona. La escribe Álvaro.
const texto = []

export default function SobreMi() {
  useTitulo('Sobre mí')

  return (
    <section className="seccion sobre-mi">
      <h1>Sobre mí</h1>
      {texto.length > 0 ? (
        texto.map((parrafo, i) => <p key={i}>{parrafo}</p>)
      ) : (
        <p className="marcador">Texto en preparación.</p>
      )}
    </section>
  )
}
