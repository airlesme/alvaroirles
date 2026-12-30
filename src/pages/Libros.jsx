import { zenvar, oeste, costumbristas, perfilAmazon } from '../libros.js'
import { Link } from 'react-router-dom'
import { experienciasDe } from '../experiencias.js'
import Portada3D from '../components/Portada3D.jsx'
import useTitulo from '../components/useTitulo.js'

function Ficha({ libro }) {
  return (
    <article className="ficha" id={libro.id}>
      <Portada3D libro={libro} />
      <div className="ficha-texto">
        {libro.serie && <p className="ficha-serie">{libro.serie}</p>}
        <h3>{libro.titulo ?? <span className="marcador">Título pendiente</span>}</h3>
        {libro.sinopsis.length > 0 ? (
          libro.sinopsis.map((parrafo, i) => <p key={i}>{parrafo}</p>)
        ) : (
          <p className="marcador">Sinopsis pendiente.</p>
        )}
        {libro.amazon ? (
          <a className="boton" href={libro.amazon} target="_blank" rel="noopener noreferrer">
            Ver en Amazon
          </a>
        ) : (
          <button type="button" className="boton" disabled>
            Próximamente
          </button>
        )}
        {libro.album && (
          <div className="ficha-album">
            <p>{libro.album.nota}</p>
            <a className="enlace" href={libro.album.enlace} target="_blank" rel="noopener noreferrer">
              Escuchar el álbum en YouTube
            </a>
          </div>
        )}
        {experienciasDe(libro.id).map((e) => (
          <div key={e.id} className="ficha-album">
            <p>{e.enLibro ?? e.resumen}</p>
            <Link className="enlace" to={`/experiencias/${e.id}`}>{e.accion}</Link>
          </div>
        ))}
      </div>
    </article>
  )
}

function Grupo({ grupo, clase }) {
  return (
    <section className={clase ? `grupo-libros ${clase}` : 'grupo-libros'}>
      <header className="grupo-cabecera">
        <h2>{grupo.titulo}</h2>
        {grupo.entrada && <p className="grupo-entrada">{grupo.entrada}</p>}
      </header>
      {grupo.libros.map((libro) => (
        <Ficha key={libro.id} libro={libro} />
      ))}
    </section>
  )
}

// PENDIENTE: conectar a un servicio de correo. Hoy el formulario no envía nada.
function Suscripcion() {
  return (
    <section className="suscripcion" aria-labelledby="suscripcion-titulo">
      <h2 id="suscripcion-titulo">Un relato de Zenvar, gratis</h2>
      <p>
        Deja tu correo y te lo enviaré cuando esté listo.
      </p>
      <form className="formulario" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="correo">Correo electrónico</label>
        <div className="formulario-fila">
          <input id="correo" name="correo" type="email" autoComplete="email" disabled />
          <button type="submit" className="boton" disabled>Próximamente</button>
        </div>
      </form>
    </section>
  )
}

export default function Libros() {
  useTitulo('Libros')

  return (
    <div className="libros">
      <section className="seccion libros-cabecera">
        <h1>Libros</h1>
        <p className="libros-perfil">
          <a className="enlace" href={perfilAmazon} target="_blank" rel="noopener noreferrer">
            Todos mis libros en Amazon
          </a>
        </p>
      </section>
      <Grupo grupo={zenvar} />
      <Suscripcion />
      <Grupo grupo={oeste} />
      <Grupo grupo={costumbristas} clase="grupo-relatos" />
    </div>
  )
}
