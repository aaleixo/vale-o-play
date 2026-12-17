// Busca por nome, gênero e tipo na lista de fichas. Os três filtros valem juntos.
import { combina, resumoDaBusca } from '../lib/busca.js';
import { comTransicao } from './pintar.js';

export function iniciarBusca(vitrine) {
  const form = document.querySelector('[data-busca]');
  const campo = form?.querySelector('[data-busca-texto]');
  const genero = form?.querySelector('[data-busca-genero]');
  const tipos = document.querySelector('[data-filtro-tipo]');
  const resultado = document.querySelector('[data-busca-resultado]');
  const frase = resultado?.querySelector('[data-busca-frase]');

  const cartoes = [...vitrine.querySelectorAll(':scope > [data-titulo]')].map((no) => ({
    no,
    busca: no.dataset.busca ?? '',
    generos: (no.dataset.generos ?? '').split('|').filter(Boolean),
    tipo: no.dataset.tipo,
  }));

  const filtro = () => ({
    texto: campo?.value ?? '',
    genero: genero?.value ?? '',
    tipo: tipos?.querySelector('[aria-pressed="true"]')?.dataset.tipo ?? 'todos',
  });

  function aplicar() {
    const f = filtro();
    let visiveis = 0;
    for (const c of cartoes) {
      c.no.hidden = !combina(c, f);
      if (!c.no.hidden) visiveis += 1;
    }
    if (!resultado) return;
    const filtrando = f.texto.trim() !== '' || f.genero !== '' || f.tipo !== 'todos';
    resultado.hidden = !filtrando;
    frase.textContent = filtrando ? resumoDaBusca(visiveis, cartoes.length) : '';
  }

  // Digitar filtra na hora, sem animação: a lista não pode dançar a cada letra.
  campo?.addEventListener('input', aplicar);
  genero?.addEventListener('change', () => comTransicao(aplicar));
  form?.addEventListener('submit', (evento) => {
    evento.preventDefault();
    campo?.blur(); // no celular, "buscar" no teclado só precisa fechar o teclado
  });

  tipos?.addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-tipo]');
    if (!botao) return;
    for (const b of tipos.querySelectorAll('[data-tipo]')) b.setAttribute('aria-pressed', String(b === botao));
    comTransicao(aplicar);
  });

  resultado?.addEventListener('click', (evento) => {
    if (!evento.target.closest('[data-busca-limpar]')) return;
    if (campo) campo.value = '';
    if (genero) genero.value = '';
    for (const b of tipos?.querySelectorAll('[data-tipo]') ?? []) b.setAttribute('aria-pressed', String(b.dataset.tipo === 'todos'));
    comTransicao(aplicar);
    campo?.focus();
  });

  // O navegador pode devolver o campo preenchido ao voltar para a página.
  aplicar();
}
