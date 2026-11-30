// Portada como libro en 3D (tapa, lomo y cantos). La usan Libros y la portada.
export default function Portada3D({ libro, carga = 'lazy' }) {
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
            loading={carga}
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
