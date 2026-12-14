import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Base relativa: funciona em qualquer repositório do GitHub Pages
  // (usuario.github.io/qualquer-nome/) sem precisar editar este arquivo.
  base: './',
  plugins: [tailwindcss()],
})
