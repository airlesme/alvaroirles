import { Link, useParams } from 'react-router-dom'
import { experiencias, rutaApp } from '../experiencias.js'
import { zenvar, oeste, costumbristas } from '../libros.js'
import Portada3D from '../components/Portada3D.jsx'
import useTitulo from '../components/useTitulo.js'
import NoEncontrada from './NoEncontrada.jsx'

const libros = [zenvar, oeste, costumbristas].flatMap((g) => g.libros)

function Captura({ experiencia, carga = 'lazy' }) {
  return (
    <img
      className="captura"
      src={experiencia.imagen}
      alt={experiencia.alt}
      width="1280"
      height="720"
      loading={carga}
    />
  )
}

export function ListaExperiencias() {
  useTitulo('Experiencias')

  return (
    <section className="seccion">
      <h1>Experiencias</h1>
      <p className="grupo-entrada experiencias-entrada">
        Historias que se tocan: juegos y otras piezas hechas con código.
      </p>
      {experiencias.map((e) => (
        <article key={e.id} className="experiencia">
          <Link to={`/experiencias/${e.id}`} tabIndex={-1} aria-hidden="true">
            <Captura experiencia={e} carga="eager" />
          </Link>
          <div>
            <p className="ficha-serie">{e.tipo}</p>
            <h2><Link to={`/experiencias/${e.id}`}>{e.titulo}</Link></h2>
            <p>{e.resumen}</p>
            {/* Enlace normal: la experiencia no forma parte de la aplicación de React. */}
            <a className="boton" href={rutaApp(e)}>{e.accion}</a>
          </div>
        </article>
      ))}
    </section>
  )
}

export function FichaExperiencia() {
  const { id } = useParams()
  const e = experiencias.find((x) => x.id === id)
  useTitulo(e?.titulo ?? 'Experiencias')

  if (!e) return <NoEncontrada />

  const libro = libros.find((l) => l.id === e.libro)

  return (
    <article className="seccion experiencia-ficha">
      <p className="ficha-serie">{e.tipo}</p>
      <h1>{e.titulo}</h1>
      <a href={rutaApp(e)} tabIndex={-1} aria-hidden="true"><Captura experiencia={e} carga="eager" /></a>
      <div className="experiencia-cuerpo">
        <div className="experiencia-texto">
          {e.texto.map((parrafo, i) => <p key={i}>{parrafo}</p>)}
          <a className="boton" href={rutaApp(e)}>{e.accion}</a>
        </div>
        <ul className="experiencia-detalles">
          {e.detalles.map((d) => <li key={d}>{d}</li>)}
        </ul>
      </div>
      {libro && (
        <aside className="experiencia-libro">
          <Link to={`/libros#${libro.id}`} tabIndex={-1} aria-hidden="true"><Portada3D libro={libro} /></Link>
          <div>
            <p className="ficha-serie">Del mismo mundo</p>
            <h2>{libro.titulo}</h2>
            <p>{libro.serie}</p>
            <Link to={`/libros#${libro.id}`} className="enlace">Ver el libro</Link>
          </div>
        </aside>
      )}
      <Link to="/experiencias" className="enlace">Todas las experiencias</Link>
    </article>
  )
}
