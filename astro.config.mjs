import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://myzticdev.github.io',
  base: '/MyzticTools',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory'
  }
});
