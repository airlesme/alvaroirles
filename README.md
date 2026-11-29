# alvaroirles.com

Página personal de Álvaro Irles. React + Vite, publicada en GitHub Pages con dominio propio.

## Desarrollo

```bash
npm install
npm run dev      # servidor local
npm run build    # genera dist/ (incluye 404.html para las rutas)
```

## Publicación

Cada push a `main` construye el sitio y lo publica con `.github/workflows/deploy.yml`.
El dominio está en `public/CNAME` (`alvaroirles.com`).

Pendiente de contenido: contacto (`src/Layout.jsx`), el contenido de Apps, Fotografía y Opiniones, y en Libros las sinopsis y los enlaces de Amazon de `src/libros.js` (portadas en `public/portadas/`, JPG 500 × 750 px). El formulario de correo de Libros aún no está conectado a ningún servicio.
