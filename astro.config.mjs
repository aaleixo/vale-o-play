import { defineConfig } from 'astro/config';

// Publicado em https://aaleixo.github.io/vale-o-play/
// Ao ligar um domínio próprio, troque `site` e apague `base`.
export default defineConfig({
  site: 'https://aaleixo.github.io',
  base: '/vale-o-play',
  trailingSlash: 'always',
});
