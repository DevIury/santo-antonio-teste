// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://hospitalsantoantonio.org.br',
  output: 'static',
  compressHTML: true,
  build: {
    assets: 'assets',
  },
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
