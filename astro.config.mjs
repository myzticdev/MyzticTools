import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://myzticdev.github.io',
  base: '/MyztictTools',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory'
  }
});
