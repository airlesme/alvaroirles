import useTitulo from '../components/useTitulo.js'

// Biografía larga, en primera persona.
const texto = [
  'Soy de Alicante. Desde niño me atrajeron las nuevas tecnologías, y pronto descubrí que un programa podía ser una obra de arte: cada línea que escribía decía algo de mí. Durante años fui informático, y ese oficio me dio la disciplina y la lógica con las que hoy construyo historias.',
  'Hubo un tiempo en que el trabajo se volvió pesado. Un proyecto difícil, muchas horas, y la motivación fue apagándose. Entonces decidí imaginar algo. Me inventé un mundo, Zenvar, y lo puse en manos de quienes trabajaban conmigo: cada uno encarnaba un personaje, y cada hito conseguido se convertía en una carta coleccionable que luego podíamos usar para jugar entre nosotros. Muchos se motivaron con la imaginación; otros siguieron a los primeros. Aquel mundo creció gracias al esfuerzo de todos.',
  'Más tarde, un curso de fotografía en Udemy me enseñó que una imagen también puede contar una historia. De ahí a la literatura hubo un paso natural: era la misma búsqueda, con otras herramientas. Decidí contar la historia de Zenvar en una novela, y así nacieron sus primeros libros.',
  'Hoy encuentro en los pequeños momentos el lugar donde expandir mis ideas y crear mundos nuevos. Mientras el humo de mi pipa se eleva, me lleva lejos.',
]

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
