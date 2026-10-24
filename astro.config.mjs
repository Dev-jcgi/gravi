// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages con el dominio propio: el sitio vive en https://jcgi.lat/gravi/
// (repositorio "gravi" de Dev-jcgi). El juego está aparte en https://jcgi.lat/gravi-vacio/.
const SITE_URL = process.env.SITE_URL ?? 'https://jcgi.lat';
const BASE_PATH = process.env.BASE_PATH ?? '/gravi';

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  trailingSlash: 'ignore',
  vite: {
    plugins: [tailwindcss()],
  },
});
