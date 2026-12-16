// Recalcula as notas no navegador quando o perfil muda.
import {
  calcular,
  veredicto,
  compararParaVitrine,
  destaques,
  linhasDaConta,
  deslocamento,
  PERFIL_PADRAO,
} from '../lib/nota.js';

const D = JSON.parse(document.getElementById('vop-dados').textContent);
const nomeDaTag = (id) => D.tags[id]?.nome ?? id;

const CHAVE_PERFIL = 'vop:perfil';
const CHAVE_REGUA = 'vop:minha-regua';

// localStorage pode falhar (modo privado, bloqueio do navegador). A memória cobre a visita.
const memoria = new Map();
const guarda = {
  ler(chave) {
    try {
      const v = localStorage.getItem(chave);
      if (v !== null) return v;
    } catch {}
    return memoria.get(chave) ?? null;
  },
  gravar(chave, valor) {
    memoria.set(chave, valor);
    try {
      localStorage.setItem(chave, valor);
    } catch {}
  },
  apagar(chave) {
    memoria.delete(chave);
    try {
      localStorage.removeItem(chave);
    } catch {}
  },
};

function minhaRegua() {
  try {
    const r = JSON.parse(guarda.ler(CHAVE_REGUA));
    if (r && typeof r === 'object' && r.pesos) {
      return {
        id: 'minha',
        nome: 'Minha régua',
        base: r.base ?? PERFIL_PADRAO,
        k: Number(r.k) || 3,
        pesos: r.pesos,
        bonus: r.bonus ?? {},
        bloqueios: r.bloqueios ?? [],
      };
    }
  } catch {}
  return null;
}

function perfilAtual() {
  const id = guarda.ler(CHAVE_PERFIL) ?? PERFIL_PADRAO;
  if (id === 'minha') {
    const minha = minhaRegua();
    if (minha) return minha;
  }
  return D.perfis[id] ?? D.perfis[PERFIL_PADRAO];
}

const el = (tag, classe, texto) => {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  if (texto !== undefined) no.textContent = texto;
  return no;
};

const trocarVeredicto = (no, id) => {
  for (const c of [...no.classList]) if (c.startsWith('v-')) no.classList.remove(c);
  no.classList.add(`v-${id}`);
};

function pintar() {
  const perfil = perfilAtual();
  const temMinha = Boolean(minhaRegua());

  for (const botao of document.querySelectorAll('[data-seletor-perfil] [data-perfil]')) {
    botao.setAttribute('aria-pressed', String(botao.dataset.perfil === perfil.id));
    if (botao.dataset.perfil === 'minha') botao.hidden = !temMinha;
  }
  for (const no of document.querySelectorAll('[data-perfil-nome]')) no.textContent = perfil.nome;

  const resultados = {};
  for (const [id, titulo] of Object.entries(D.titulos)) {
    const r = calcular(titulo, perfil);
    resultados[id] = { r, v: veredicto(r, D.veredictos) };
  }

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

  for (const no of document.querySelectorAll('[data-destaques]')) {
    const { r } = resultados[no.dataset.destaques] ?? {};
    if (!r) continue;
    no.replaceChildren(...destaques(r, nomeDaTag).map((c) => el('li', `chip chip--${c.tipo}`, c.texto)));
  }

  for (const no of document.querySelectorAll('[data-conta]')) {
    const { r } = resultados[no.dataset.conta] ?? {};
    if (!r) continue;
    const { linhas, obs } = linhasDaConta(r, nomeDaTag);
    const lista = el('ol', 'conta__linhas');
    for (const l of linhas) {
      const li = el('li', `conta__linha conta__linha--${l.tipo}`);
      const rotulo = el('span', 'conta__rotulo', l.rotulo);
      if (l.detalhe) rotulo.append(el('small', '', l.detalhe));
      const valor = el('span', 'conta__valor');
      if (l.valor === 'stop') {
        const stop = el('i', 'stop');
        stop.setAttribute('aria-label', 'bloqueio');
        valor.append(stop);
      } else valor.textContent = l.valor;
      li.append(rotulo, valor);
      lista.append(li);
    }
    const total = el('p', 'conta__total');
    total.append(el('span', '', 'Nota'), el('span', '', r.bloqueado ? 'Fora do perfil' : String(r.nota)));
    no.replaceChildren(lista, total);
    if (obs) no.append(el('p', 'conta__obs', obs));
  }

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

  const vitrine = document.querySelector('[data-vitrine]');
  if (vitrine) {
    const cartoes = [...vitrine.children];
    cartoes.sort((a, b) => compararParaVitrine(resultados[a.dataset.titulo].r, resultados[b.dataset.titulo].r));
    vitrine.append(...cartoes);
  }
}

// Reordena a vitrine com transição quando o navegador oferece.
function atualizar() {
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.startViewTransition && !semMovimento) document.startViewTransition(pintar);
  else pintar();
}

for (const cartao of document.querySelectorAll('[data-vitrine] > [data-titulo]')) {
  cartao.style.viewTransitionName = `bilhete-${cartao.dataset.titulo}`;
}

document.addEventListener('click', (evento) => {
  const botao = evento.target.closest('[data-seletor-perfil] [data-perfil]');
  if (botao) {
    guarda.gravar(CHAVE_PERFIL, botao.dataset.perfil);
    atualizar();
    return;
  }

  const filtro = evento.target.closest('[data-filtro-tipo] [data-tipo]');
  if (filtro) {
    const tipo = filtro.dataset.tipo;
    for (const b of filtro.parentElement.children) b.setAttribute('aria-pressed', String(b === filtro));
    const aplicar = () => {
      for (const cartao of document.querySelectorAll('[data-vitrine] > [data-titulo]')) {
        cartao.hidden = tipo !== 'todos' && cartao.dataset.tipo !== tipo;
      }
    };
    const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !semMovimento) document.startViewTransition(aplicar);
    else aplicar();
  }
});

// ---------- Página "Minha régua" ----------
const pagina = document.querySelector('[data-minha-regua]');
if (pagina) {
  const seletorBase = pagina.querySelector('[data-regua-base]');
  const controleK = pagina.querySelector('[data-regua-k]');
  const valorK = pagina.querySelector('[data-regua-k-valor]');
  const estadoTexto = pagina.querySelector('[data-regua-estado]');

  const copiar = (perfil, base) => ({
    base,
    k: perfil.k,
    pesos: { ...perfil.pesos },
    bonus: { ...perfil.bonus },
    bloqueios: [...perfil.bloqueios],
  });

  const salva = minhaRegua();
  // Sem régua salva, parte do perfil que a pessoa já estava usando.
  const escolhido = guarda.ler(CHAVE_PERFIL);
  const partida = D.perfis[escolhido] ? escolhido : PERFIL_PADRAO;
  let estado = salva ? copiar(salva, salva.base) : copiar(D.perfis[partida], partida);
  let ativa = Boolean(salva);

  const nivelDe = (tag, polaridade) => {
    if (estado.bloqueios.includes(tag)) return 'bloqueio';
    return String((polaridade === 'positivo' ? estado.bonus[tag] : estado.pesos[tag]) ?? 0);
  };

  function mostrar() {
    seletorBase.value = estado.base;
    controleK.value = estado.k;
    valorK.textContent = estado.k;
    for (const linha of pagina.querySelectorAll('[data-regua-tag]')) {
      const atual = nivelDe(linha.dataset.reguaTag, linha.dataset.polaridade);
      for (const b of linha.querySelectorAll('[data-nivel]')) {
        b.setAttribute('aria-pressed', String(b.dataset.nivel === atual));
      }
    }
    estadoTexto.textContent = ativa
      ? 'Minha régua está ativa e salva neste navegador.'
      : 'Usando um perfil de partida. Mude qualquer peso para criar a sua régua.';
    estadoTexto.classList.toggle('ativa', ativa);
  }

  function salvar() {
    ativa = true;
    guarda.gravar(CHAVE_REGUA, JSON.stringify(estado));
    guarda.gravar(CHAVE_PERFIL, 'minha');
    mostrar();
  }

  pagina.addEventListener('click', (evento) => {
    const nivel = evento.target.closest('[data-nivel]');
    if (nivel) {
      const linha = nivel.closest('[data-regua-tag]');
      const tag = linha.dataset.reguaTag;
      const positivo = linha.dataset.polaridade === 'positivo';
      estado.bloqueios = estado.bloqueios.filter((t) => t !== tag);
      if (nivel.dataset.nivel === 'bloqueio') estado.bloqueios.push(tag);
      else if (positivo) estado.bonus[tag] = Number(nivel.dataset.nivel);
      else estado.pesos[tag] = Number(nivel.dataset.nivel);
      salvar();
      return;
    }
    if (evento.target.closest('[data-regua-limpar]')) {
      guarda.apagar(CHAVE_REGUA);
      guarda.gravar(CHAVE_PERFIL, estado.base);
      estado = copiar(D.perfis[estado.base], estado.base);
      ativa = false;
      mostrar();
    }
  });

  seletorBase.addEventListener('change', () => {
    estado = copiar(D.perfis[seletorBase.value], seletorBase.value);
    if (ativa) salvar();
    else {
      guarda.gravar(CHAVE_PERFIL, seletorBase.value);
      mostrar();
    }
  });

  controleK.addEventListener('input', () => {
    estado.k = Number(controleK.value);
    salvar();
  });

  mostrar();
}

pintar();
