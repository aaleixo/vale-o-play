// Atualiza na página tudo o que depende do perfil escolhido.
// Só usa textContent e createElement: nenhum texto vira HTML.
import {
  PERFIL_PADRAO,
  calcular,
  veredicto,
  compararParaVitrine,
  destaques,
  linhasDaConta,
  resumoDaConta,
  motivoDaNota,
  motivoDoBloqueio,
  rotuloDaNota,
  mudancas,
  deslocamento,
} from '../lib/nota.js';
import { ID_MINHA_REGUA } from '../lib/regua.js';
import { reguasPorIdade } from '../lib/quiz.js';
import { D, nomeDaTag, familia, minhaRegua, perfilAtual } from './estado.js';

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
      ? 'Fora do perfil'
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

function pintarResumos(resultados, perfil) {
  for (const no of document.querySelectorAll('[data-conta-resumo]')) {
    const { r } = resultados[no.dataset.contaResumo] ?? {};
    if (r) no.textContent = resumoDaConta(r, nomeDaTag, perfil);
  }
  for (const no of document.querySelectorAll('[data-motivo]')) {
    const { r } = resultados[no.dataset.motivo] ?? {};
    if (!r) continue;
    no.hidden = r.bloqueado;
    no.textContent = motivoDaNota(r, nomeDaTag);
  }
  for (const no of document.querySelectorAll('[data-bloqueio]')) {
    const id = no.dataset.bloqueio;
    const { r } = resultados[id] ?? {};
    if (!r) continue;
    const ondeDaTag = (tag) => D.titulos[id].tags.find((t) => t.tag === tag)?.onde ?? '';
    no.hidden = !r.bloqueado;
    no.querySelector('[data-bloqueio-texto]').textContent = motivoDoBloqueio(r, nomeDaTag, perfil, ondeDaTag);
  }
}

// ---- O que mudou
// A promessa do site é "a nota muda conforme quem assiste". Sem isto, a mudança acontece fora da vista.
const CHAVE_VISTAS = 'vop:notas-vistas';
let anteriores = null; // rótulos da última pintura nesta página

function lerVistas() {
  try {
    const guardado = JSON.parse(sessionStorage.getItem(CHAVE_VISTAS));
    return guardado && typeof guardado === 'object' && !Array.isArray(guardado) ? guardado : null;
  } catch {
    return null;
  }
}

function pintarMudancas(resultados, perfil) {
  const agora = Object.fromEntries(Object.entries(resultados).map(([id, { r }]) => [id, rotuloDaNota(r)]));
  const naLista = Boolean(document.querySelector('[data-vitrine]'));
  const porAcao = anteriores !== null; // troca de perfil ou quiz nesta página, e não a carga dela
  // Na carga da lista, compara com a última vez em que a lista foi vista: é assim que a volta de Minha régua mostra efeito.
  const antes = anteriores ?? (naLista ? lerVistas() : null);
  const mudou = mudancas(antes, agora);
  anteriores = agora;
  if (naLista) {
    try {
      sessionStorage.setItem(CHAVE_VISTAS, JSON.stringify(agora));
    } catch {}
  }

  for (const no of document.querySelectorAll('[data-obs]')) {
    const { r } = resultados[no.dataset.obs] ?? {};
    if (!r) continue;
    const partes = [];
    if (mudou[no.dataset.obs]) partes.push(`era ${mudou[no.dataset.obs]}`);
    if (r.bloqueado) partes.push(`sem o bloqueio: ${r.nota}`);
    no.textContent = partes.join(' · ');
    no.hidden = partes.length === 0;
    no.classList.toggle('bilhete__obs--mudou', Boolean(mudou[no.dataset.obs]));
  }

  const comQue = perfil.id === ID_MINHA_REGUA ? 'a sua régua' : `o perfil ${perfil.nome}`;
  const ficha = document.querySelector('[data-ficha]')?.dataset.ficha;
  for (const no of document.querySelectorAll('[data-efeito]')) {
    const texto = no.querySelector('[data-efeito-texto]');
    const link = no.querySelector('[data-efeito-link]');
    let frase = '';
    let mostrarLink = false;
    if (naLista) {
      const quantas = Object.keys(mudou).length;
      if (quantas > 0) {
        // Na carga da página a causa pode ser a régua ou um perfil trocado em outra tela: diz só o que é certo.
        frase = `${quantas === 1 ? '1 nota mudou' : `${quantas} notas mudaram`} ${porAcao ? `com ${comQue}` : 'desde a última vez que você viu a lista'}.`;
        mostrarLink = true;
      } else if (porAcao) frase = `Nenhuma nota mudou com ${comQue}.`;
    } else if (ficha && resultados[ficha] && porAcao) {
      const { r, v } = resultados[ficha];
      const atual = r.bloqueado ? 'fora do perfil' : `${r.nota}, ${v.nome.toLowerCase()}`;
      frase = mudou[ficha] ? `Com ${comQue}: ${atual} (era ${mudou[ficha]}).` : `Com ${comQue} a nota continua: ${atual}.`;
    }
    texto.textContent = frase;
    link.hidden = !mostrarLink;
    no.hidden = frase === '';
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

// Quem marcou mais de uma idade no quiz vê, na ficha, a nota de cada uma.
function pintarPorIdade(perfil) {
  const caixas = document.querySelectorAll('[data-por-idade]');
  if (caixas.length === 0) return;
  const fam = perfil.id === ID_MINHA_REGUA ? familia() : null;
  const reguas = fam && fam.idades.length > 1 && fam.idades.includes(perfil.base) ? reguasPorIdade(fam, D.perfis, D.tags, PERFIL_PADRAO, perfil) : [];
  for (const no of caixas) {
    const titulo = D.titulos[no.dataset.porIdade];
    no.hidden = !titulo || reguas.length === 0;
    if (no.hidden) continue;
    no.querySelector('[data-por-idade-lista]').replaceChildren(
      ...reguas.map(({ id, nome, regua }) => {
        const r = calcular(titulo, regua);
        const v = veredicto(r, D.veredictos);
        const item = el('li', `por-idade__item v-${v.id}`);
        const texto = el('span', 'por-idade__texto');
        texto.append(el('strong', 'por-idade__nome', nome));
        texto.append(el('span', 'por-idade__veredicto', r.bloqueado ? `${v.nome} (sem o bloqueio: ${r.nota})` : v.nome));
        if (id === perfil.base) texto.append(el('span', 'por-idade__marca', 'é a nota desta página'));
        item.append(el('span', 'por-idade__nota', r.bloqueado ? '×' : String(r.nota)), texto);
        if (r.bloqueado) item.firstChild.setAttribute('aria-hidden', 'true');
        return item;
      }),
    );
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
  pintarResumos(resultados, perfil);
  pintarEtiquetas(perfil);
  pintarPorIdade(perfil);
  ordenarVitrine(resultados);
  pintarMudancas(resultados, perfil);
}

/** Roda uma mudança de tela com transição quando o navegador oferece e a pessoa aceita movimento. */
export function comTransicao(mudanca) {
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.startViewTransition && !semMovimento) document.startViewTransition(mudanca);
  else mudanca();
}

export const atualizar = () => comTransicao(pintar);
