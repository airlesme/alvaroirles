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
- Experiencias: `src/experiencias.js` (ver abajo).
- Blog: `src/blog.js` (título, fecha `AAAA-MM-DD` y párrafos; sin texto, la entrada sale «En preparación»). La antigua ruta `/opiniones` redirige a `/blog`.
- Sobre mí: `src/pages/SobreMi.jsx`.

Pendiente de contenido: contacto (`src/Layout.jsx`), el texto y la fecha de la primera entrada del blog, la Fotografía, y el enlace de Amazon de Las raíces del silencio. El formulario de correo de Libros aún no está conectado a ningún servicio.

## Experiencias

Juegos y otras piezas interactivas. Cada una es una página independiente en su propia carpeta y no comparte código con la web, así que se puede hacer con lo que convenga y ninguna rompe a las demás.

```text
public/apps/
  comun/three-0.180.0/   librerías compartidas, con la versión en el nombre
  pulso/                 una carpeta por experiencia, con su index.html
public/capturas/         una captura de 1280 × 720 px por experiencia
src/experiencias.js      las fichas que muestra la web
```

- `/experiencias` es la lista y `/experiencias/pulso` la ficha de cada una.
- `/apps/pulso/` es la experiencia en sí. Es la dirección que conviene compartir: lleva su propia imagen para redes.

Las fichas de Pulso (`public/apps/pulso/fichas/`) son imágenes generadas: 32 fichas en cinco bordes, más cinco dorsos. No se editan a mano. Los diseños están en `herramientas/pulso-fichas/estilos.js` y las ilustraciones originales en `herramientas/pulso-fichas/arte/`; `python hornear.py` las vuelve a generar.

Para añadir otra:

1. Copiar la experiencia, ya construida, en `public/apps/<id>/`. Debe cargar sus archivos con rutas relativas.
2. Guardar una captura en `public/capturas/<id>.jpg`.
3. Añadir su ficha en `src/experiencias.js`. Con `libro: '<id del libro>'` sale también en la página de Libros.

`three.js` se distribuye con licencia MIT (`public/apps/comun/three-0.180.0/LICENSE`).
