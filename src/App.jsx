import { Navigate, Routes, Route } from 'react-router-dom'
import Layout from './Layout.jsx'
import Inicio from './pages/Inicio.jsx'
import Libros from './pages/Libros.jsx'
import Apps from './pages/Apps.jsx'
import Seccion from './pages/Seccion.jsx'
import { ListaBlog, EntradaBlog } from './pages/Blog.jsx'
import SobreMi from './pages/SobreMi.jsx'
import NoEncontrada from './pages/NoEncontrada.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="libros" element={<Libros />} />
        <Route path="apps" element={<Apps />} />
        <Route path="fotografia" element={<Seccion titulo="Fotografía" />} />
        <Route path="blog" element={<ListaBlog />} />
        <Route path="blog/:id" element={<EntradaBlog />} />
        <Route path="sobre-mi" element={<SobreMi />} />
        {/* La antigua sección «Opiniones» ahora es el blog. */}
        <Route path="opiniones" element={<Navigate to="/blog" replace />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  )
}
