// Monta links respeitando o `base` do astro.config.mjs.
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const url = (caminho = '/') => base + caminho;
