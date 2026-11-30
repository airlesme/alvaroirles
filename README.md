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

## Dónde se edita el contenido

- Libros: `src/libros.js` (portadas en `public/portadas/`, JPG 500 × 750 px).
- Blog: `src/blog.js` (título, fecha `AAAA-MM-DD` y párrafos; sin texto, la entrada sale «En preparación»). La antigua ruta `/opiniones` redirige a `/blog`.
- Apps: `src/apps.js` (captura vertical en `public/apps/`, frase del problema y enlace de Google Play).
- Sobre mí: `src/pages/SobreMi.jsx`.

Pendiente de contenido: contacto (`src/Layout.jsx`), la biografía de Sobre mí, el texto y la fecha de la primera entrada del blog, la captura y el enlace de Google Play de Cuarto Oscuro, la Fotografía, y el enlace de Amazon de Las raíces del silencio. El formulario de correo de Libros aún no está conectado a ningún servicio.
