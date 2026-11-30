import { Link } from 'react-router-dom'
import { secciones } from '../secciones.js'
import { zenvar } from '../libros.js'
import Portada3D from '../components/Portada3D.jsx'

// Libro destacado en la portada: el primero de Zenvar (Las raíces del silencio).
const destacado = zenvar.libros[0]

export default function Inicio() {
  const puertas = secciones.filter((s) => s.puerta)

  return (
    <>
      <section className="presentacion">
        <div className="presentacion-texto">
          <h1>
            Álvaro Irles.
            <span>Narrador de historias.</span>
          </h1>
          <p className="lema">
            Observo el mundo con mirada crítica y lo cuento con palabras,
            imágenes y código.
          </p>
          <p className="presentacion-mas">
            <Link to="/sobre-mi" className="enlace">Más sobre mí</Link>
          </p>
        </div>
        <figure className="retrato">
          <picture>
            <source srcSet="/retrato.webp" type="image/webp" />
            <img
              src="/retrato.jpg"
              alt="Retrato de Álvaro Irles con jersey negro de cuello alto y una pipa"
              width="640"
              height="800"
              fetchpriority="high"
            />
          </picture>
        </figure>
      </section>

      <section className="destacado" aria-labelledby="destacado-titulo">
        <Link to="/libros" className="destacado-portada" tabIndex={-1} aria-hidden="true">
          <Portada3D libro={destacado} />
        </Link>
        <div className="destacado-texto">
          <p className="destacado-etiqueta">Novelas</p>
          <p className="ficha-serie">{destacado.serie}</p>
          <h2 id="destacado-titulo">{destacado.titulo}</h2>
          <p className="destacado-entrada">{zenvar.entrada}</p>
          <Link to="/libros" className="enlace">Ver todos los libros</Link>
        </div>
      </section>

      <section className="puertas" aria-label="Secciones">
        {puertas.map((s) => (
          <Link key={s.ruta} to={`/${s.ruta}`} className="puerta">
            <span className="puerta-titulo">{s.titulo}</span>
            <span className="puerta-flecha" aria-hidden="true">→</span>
          </Link>
        ))}
      </section>
    </>
  )
}
