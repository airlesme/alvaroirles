import { useEffect } from 'react'
import { zenvar, costumbristas, perfilAmazon } from '../libros.js'

function Portada({ libro }) {
  if (libro.portada) {
    return (
      <div className="libro3d" style={libro.lomo ? { '--lomo': libro.lomo } : undefined}>
        <div className="libro3d-cuerpo">
          <img
            className="libro3d-tapa"
            src={libro.portada}
            alt={`Portada de ${libro.titulo}`}
            width="500"
            height="750"
            loading="lazy"
          />
          <div className="libro3d-lomo" aria-hidden="true">
            <span>{libro.titulo}</span>
          </div>
          <div className="libro3d-cantos" aria-hidden="true" />
        </div>
      </div>
    )
  }
  return (
    <div className="ficha-portada ficha-portada-vacia" aria-hidden="true">
      <span>{libro.titulo ?? ''}</span>
    </div>
  )
}

function Ficha({ libro }) {
  return (
    <article className="ficha" id={libro.id}>
      <Portada libro={libro} />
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
  useEffect(() => {
    document.title = 'Libros · Álvaro Irles'
    return () => { document.title = 'Álvaro Irles · Narrador de historias' }
  }, [])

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
      <Grupo grupo={costumbristas} clase="grupo-relatos" />
    </div>
  )
}
