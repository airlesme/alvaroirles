import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Las experiencias son páginas estáticas de /public/apps/<id>/. GitHub Pages sirve
// solo su index.html; el servidor de desarrollo necesita que se le diga.
const apps = {
  name: 'apps-estaticas',
  configureServer(servidor) {
    servidor.middlewares.use((req, _res, siguiente) => {
      req.url = req.url.replace(/^(\/apps\/[^/?]+\/)(?=\?|$)/, '$1index.html')
      siguiente()
    })
  },
}

// Dominio propio en la raíz (alvaroirles.com), por eso base es '/'.
export default defineConfig({
  base: '/',
  plugins: [react(), apps],
})
