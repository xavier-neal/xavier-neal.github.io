import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://xavierneal.dev',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
