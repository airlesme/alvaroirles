import { useEffect } from 'react'

const PREDETERMINADO = 'Álvaro Irles · Narrador de historias'

// Pone el título de la pestaña mientras la página está abierta.
export default function useTitulo(titulo) {
  useEffect(() => {
    document.title = titulo ? `${titulo} · Álvaro Irles` : PREDETERMINADO
    return () => { document.title = PREDETERMINADO }
  }, [titulo])
}
