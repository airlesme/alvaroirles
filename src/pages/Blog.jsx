import { Link, useParams } from 'react-router-dom'
import { entradas, fechaLarga } from '../blog.js'
import useTitulo from '../components/useTitulo.js'
import NoEncontrada from './NoEncontrada.jsx'

function Fecha({ fecha }) {
  const larga = fechaLarga(fecha)
  return larga ? (
    <time className="entrada-fecha" dateTime={fecha}>{larga}</time>
  ) : (
    <span className="entrada-fecha marcador">Sin fecha</span>
  )
}

export function ListaBlog() {
  useTitulo('Blog')

  return (
    <section className="seccion blog">
      <h1>Blog</h1>
      <ol className="entradas">
        {entradas.map((e) => {
          const lista = e.texto.length > 0
          return (
            <li key={e.id} className="entradas-fila">
              <Fecha fecha={e.fecha} />
              {lista ? (
                <Link to={`/blog/${e.id}`} className="entradas-titulo">{e.titulo}</Link>
              ) : (
                <span className="entradas-titulo entradas-titulo-pendiente">
                  {e.titulo}
                  <span className="marcador"> · En preparación</span>
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export function EntradaBlog() {
  const { id } = useParams()
  const entrada = entradas.find((e) => e.id === id && e.texto.length > 0)
  useTitulo(entrada?.titulo ?? 'Blog')

  if (!entrada) return <NoEncontrada />

  return (
    <article className="seccion entrada">
      <Fecha fecha={entrada.fecha} />
      <h1>{entrada.titulo}</h1>
      {entrada.texto.map((parrafo, i) => <p key={i}>{parrafo}</p>)}
      <Link to="/blog" className="enlace">Volver al blog</Link>
    </article>
  )
}
