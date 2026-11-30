import { apps } from '../apps.js'
import useTitulo from '../components/useTitulo.js'

function Captura({ app }) {
  return (
    <figure className="app-captura">
      {app.captura ? (
        <img
          src={app.captura}
          alt={`Captura de pantalla de ${app.nombre}`}
          loading="lazy"
        />
      ) : (
        <div className="app-captura-vacia" aria-hidden="true">
          <span>Captura pendiente</span>
        </div>
      )}
    </figure>
  )
}

export default function Apps() {
  useTitulo('Apps')

  return (
    <div className="apps">
      <section className="seccion apps-cabecera">
        <h1>Apps</h1>
        <p className="apps-entrada">Pequeñas herramientas para Android.</p>
      </section>
      {apps.map((app) => (
        <article key={app.id} id={app.id} className="app">
          <Captura app={app} />
          <div className="app-texto">
            <h2>{app.nombre}</h2>
            {app.problema ? (
              <p className="app-problema">{app.problema}</p>
            ) : (
              <p className="marcador">Descripción pendiente.</p>
            )}
            {app.playStore ? (
              <a className="boton" href={app.playStore} target="_blank" rel="noopener noreferrer">
                Ver en Google Play
              </a>
            ) : (
              <button type="button" className="boton" disabled>
                Próximamente en Google Play
              </button>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}
