// @ts-check
import { defineConfig } from 'astro/config';


// Dónde se publica el sitio. Por omisión, Cloudflare Pages en
// https://demos.farfanlab.uk/. Para publicarlo en otra dirección o dentro de
// una subcarpeta, define SITE_URL y BASE_PATH al construir — ver README.
// `||` y no `??`: en CI una variable sin definir llega como cadena vacía.
const site = process.env.SITE_URL || 'https://demos.farfanlab.uk';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  build: { format: 'directory' },

  // Los bloques de código de los casos se estilizan con los tokens del sitio.
  markdown: { syntaxHighlight: false },

});
