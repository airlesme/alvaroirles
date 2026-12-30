import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { secciones } from './secciones.js'

export default function Layout() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    // Con #ancla (p. ej. /libros#abilene-o-nada) se baja hasta ese elemento.
    const destino = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
    if (destino) destino.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <div className="pagina">
      <header className="cabecera">
        <Link to="/" className="firma">Álvaro Irles</Link>
        <nav aria-label="Secciones">
          {secciones.map((s) => (
            <NavLink key={s.ruta} to={`/${s.ruta}`}>{s.titulo}</NavLink>
          ))}
        </nav>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="pie">
        <div>
          <p className="pie-titulo">Contacto</p>
          {/* PENDIENTE: forma de contacto (sin correo público de momento). */}
          <p className="marcador">Próximamente</p>
        </div>
        <p className="pie-firma">© {new Date().getFullYear()} Álvaro Irles</p>
      </footer>
    </div>
  )
}
