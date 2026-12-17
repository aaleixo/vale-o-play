import { defineConfig } from 'astro/config';

// Publicado em https://aaleixo.github.io/vale-o-play/
// Ao ligar um domínio próprio, troque `site` e apague `base`.
export default defineConfig({
  site: 'https://aaleixo.github.io',
  base: '/vale-o-play',
  trailingSlash: 'always',
  // CSS e scripts sempre em arquivos próprios, para a política de segurança (CSP) proibir código embutido.
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});
