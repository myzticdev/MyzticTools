import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://myzticdev.github.io',
  base: '/Myzticttools',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory'
  }
});
