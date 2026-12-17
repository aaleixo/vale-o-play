// Atualiza na página tudo o que depende do perfil escolhido.
// Só usa textContent e createElement: nenhum texto vira HTML.
import { calcular, veredicto, compararParaVitrine, destaques, linhasDaConta, resumoDaConta, motivoDoBloqueio, deslocamento } from '../lib/nota.js';
import { D, nomeDaTag, minhaRegua, perfilAtual } from './estado.js';

const el = (tag, classe, texto) => {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  if (texto !== undefined) no.textContent = texto;
  return no;
};

const iconeDeBloqueio = () => {
  const stop = el('i', 'stop');
  stop.setAttribute('role', 'img');
  stop.setAttribute('aria-label', 'bloqueio');
  return stop;
};

const trocarVeredicto = (no, id) => {
  for (const classe of [...no.classList]) if (classe.startsWith('v-')) no.classList.remove(classe);
  no.classList.add(`v-${id}`);
};

function calcularTudo(perfil) {
  const resultados = {};
  for (const [id, titulo] of Object.entries(D.titulos)) {
    const r = calcular(titulo, perfil);
    resultados[id] = { r, v: veredicto(r, D.veredictos) };
  }
  return resultados;
}

function pintarSeletor(perfil) {
  const temMinha = Boolean(minhaRegua());
  for (const botao of document.querySelectorAll('[data-seletor-perfil] [data-perfil]')) {
    botao.setAttribute('aria-pressed', String(botao.dataset.perfil === perfil.id));
    if (botao.dataset.perfil === 'minha') botao.hidden = !temMinha;
  }
  for (const no of document.querySelectorAll('[data-perfil-nome]')) no.textContent = perfil.nome;
}

function pintarMostradores(resultados) {
  for (const no of document.querySelectorAll('[data-nota]')) {
    const { r, v } = resultados[no.dataset.nota] ?? {};
    if (!r) continue;
    trocarVeredicto(no, v.id);
    no.querySelector('.mostrador__arco').setAttribute('stroke-dashoffset', deslocamento(r.nota));
    no.querySelector('[data-numero]').textContent = r.nota;
    no.querySelector('[data-leitura]').textContent = r.bloqueado
      ? 'Fora do perfil escolhido'
      : `Nota ${r.nota} de 100: ${v.nome}`;
  }
  for (const no of document.querySelectorAll('[data-veredicto]')) {
    const { v } = resultados[no.dataset.veredicto] ?? {};
    if (!v) continue;
    trocarVeredicto(no, v.id);
    no.textContent = v.nome;
  }
}

function pintarDestaques(resultados) {
  for (const no of document.querySelectorAll('[data-destaques]')) {
    const { r } = resultados[no.dataset.destaques] ?? {};
    if (!r) continue;
    no.replaceChildren(...destaques(r, nomeDaTag).map((c) => el('li', `chip chip--${c.tipo}`, c.texto)));
  }
}

function pintarConta(resultados) {
  for (const no of document.querySelectorAll('[data-conta]')) {
    const { r } = resultados[no.dataset.conta] ?? {};
    if (!r) continue;
    const { linhas, obs } = linhasDaConta(r, nomeDaTag);
    const lista = el('ol', 'conta__linhas');
    for (const linha of linhas) {
      const item = el('li', `conta__linha conta__linha--${linha.tipo}`);
      const rotulo = el('span', 'conta__rotulo', linha.rotulo);
      if (linha.detalhe) rotulo.append(el('small', '', linha.detalhe));
      const valor = el('span', 'conta__valor');
      if (linha.valor === 'stop') valor.append(iconeDeBloqueio());
      else valor.textContent = linha.valor;
      item.append(rotulo, valor);
      lista.append(item);
    }
    const total = el('p', 'conta__total');
    total.append(el('span', '', 'Nota'), el('span', '', r.bloqueado ? 'Fora do perfil' : String(r.nota)));
    no.replaceChildren(lista, total);
    if (obs) no.append(el('p', 'conta__obs', obs));
  }
}

function pintarResumos(resultados) {
  for (const no of document.querySelectorAll('[data-conta-resumo]')) {
    const { r } = resultados[no.dataset.contaResumo] ?? {};
    if (r) no.textContent = resumoDaConta(r, nomeDaTag);
  }
  for (const no of document.querySelectorAll('[data-bloqueio]')) {
    const { r } = resultados[no.dataset.bloqueio] ?? {};
    if (!r) continue;
    no.hidden = !r.bloqueado;
    no.querySelector('[data-bloqueio-texto]').textContent = motivoDoBloqueio(r, nomeDaTag);
  }
}

function pintarEtiquetas(perfil) {
  for (const no of document.querySelectorAll('[data-etiqueta]')) {
    const tag = no.dataset.etiqueta;
    let tipo = 'neutro';
    let texto = 'não conta';
    if (perfil.bloqueios.includes(tag)) [tipo, texto] = ['bloqueio', 'bloqueio'];
    else if (perfil.pesos[tag]) [tipo, texto] = ['preocupacao', `peso ${perfil.pesos[tag]}`];
    else if (perfil.bonus[tag]) [tipo, texto] = ['positivo', `bônus ${perfil.bonus[tag]}`];
    no.className = `etiqueta etiqueta--${tipo}`;
    no.textContent = texto;
  }
}

function ordenarVitrine(resultados) {
  const vitrine = document.querySelector('[data-vitrine]');
  if (!vitrine) return;
  const cartoes = [...vitrine.children].filter((c) => resultados[c.dataset.titulo]);
  const semNota = [...vitrine.children].filter((c) => !resultados[c.dataset.titulo]);
  cartoes.sort((a, b) => compararParaVitrine(resultados[a.dataset.titulo].r, resultados[b.dataset.titulo].r));
  vitrine.append(...cartoes, ...semNota);
}

export function pintar() {
  const perfil = perfilAtual();
  const resultados = calcularTudo(perfil);
  pintarSeletor(perfil);
  pintarMostradores(resultados);
  pintarDestaques(resultados);
  pintarConta(resultados);
  pintarResumos(resultados);
  pintarEtiquetas(perfil);
  ordenarVitrine(resultados);
}

/** Roda uma mudança de tela com transição quando o navegador oferece e a pessoa aceita movimento. */
export function comTransicao(mudanca) {
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.startViewTransition && !semMovimento) document.startViewTransition(mudanca);
  else mudanca();
}

export const atualizar = () => comTransicao(pintar);
