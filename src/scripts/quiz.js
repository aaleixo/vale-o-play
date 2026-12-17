// Quiz que monta a régua. Não abre sozinho: a primeira visita mostra as fichas e um convite.
// Ao concluir, grava a régua resultante e repinta as notas.
import { PERFIL_PADRAO } from '../lib/nota.js';
import { AJUSTES, montarRegua, resumir } from '../lib/quiz.js';
import { D, nomeDaTag, minhaRegua, marcarQuiz, quizRespondido, salvarMinhaRegua } from './estado.js';
import { pintar } from './pintar.js';

const PASSOS = ['inicio', 'base', ...AJUSTES.map((a) => a.id), 'bloqueios', 'fim'];
const PERGUNTAS = PASSOS.length - 2; // sem a abertura e o fim

export function iniciarQuiz(dialog) {
  const form = dialog.querySelector('[data-quiz-form]');
  const progresso = dialog.querySelector('[data-quiz-progresso]');
  const barra = dialog.querySelector('[data-quiz-barra]');
  const voltar = dialog.querySelector('[data-quiz-voltar]');
  const pular = dialog.querySelector('[data-quiz-pular]');
  const avancar = dialog.querySelector('[data-quiz-avancar]');
  const resumo = dialog.querySelector('[data-quiz-resumo]');

  let atual = 0;
  let bloqueiosTocados = false;

  const premarcados = dialog.querySelector('[data-quiz-premarcados]');

  // O convite aparece só para quem ainda não respondeu, não dispensou e não tem régua própria.
  const ajustarConvite = () => {
    const mostrar = !quizRespondido() && !minhaRegua();
    for (const convite of document.querySelectorAll('[data-convite-quiz]')) convite.hidden = !mostrar;
  };

  const passo = () => PASSOS[atual];
  const marcado = (nome) => form.querySelector(`input[name="${nome}"]:checked`);

  // Nas perguntas de uma escolha só, o botão de avançar fica desligado até haver resposta.
  // Como o toque numa opção já avança, um segundo toque por reflexo não pula a pergunta seguinte.
  const campoDoPasso = () => (passo() === 'base' ? 'base' : AJUSTES.some((a) => a.id === passo()) ? `ajuste-${passo()}` : null);
  const ajustarBotao = () => {
    const campo = campoDoPasso();
    avancar.disabled = Boolean(campo) && !marcado(campo);
  };

  const baseEscolhida = () => {
    const valor = marcado('base')?.value;
    return valor && Object.hasOwn(D.perfis, valor) ? valor : PERFIL_PADRAO;
  };

  function respostas() {
    const ajustes = {};
    for (const a of AJUSTES) ajustes[a.id] = Number(marcado(`ajuste-${a.id}`)?.value ?? 0);
    const bloqueios = [...form.querySelectorAll('input[name="bloqueio"]:checked')].map((c) => c.value);
    return { base: baseEscolhida(), ajustes, bloqueios };
  }

  function mostrar() {
    for (const secao of dialog.querySelectorAll('[data-passo]')) secao.hidden = secao.dataset.passo !== passo();

    const noInicio = passo() === 'inicio';
    const noFim = passo() === 'fim';
    progresso.textContent = noInicio || noFim ? '' : `Pergunta ${atual} de ${PERGUNTAS}`;
    barra.style.width = `${Math.round((Math.min(atual, PERGUNTAS) / PERGUNTAS) * 100)}%`;

    voltar.hidden = noInicio || noFim;
    pular.hidden = noFim;
    avancar.textContent = noInicio ? 'Começar' : noFim ? 'Ver as notas' : passo() === 'bloqueios' ? 'Concluir' : 'Continuar';

    ajustarBotao();

    // Os bloqueios começam como no perfil da idade escolhida, até a pessoa mexer neles.
    if (passo() === 'bloqueios') {
      const doPerfil = D.perfis[baseEscolhida()].bloqueios;
      premarcados.hidden = doPerfil.length === 0;
      if (!bloqueiosTocados) {
        for (const caixa of form.querySelectorAll('input[name="bloqueio"]')) caixa.checked = doPerfil.includes(caixa.value);
      }
    }

    if (noFim) dialog.querySelector('[data-quiz-fim-titulo]').focus();
    else (dialog.querySelector(`[data-passo="${passo()}"] input:checked, [data-passo="${passo()}"] input`) ?? avancar).focus();
  }

  function concluir() {
    const dadas = respostas();
    const regua = montarRegua(dadas, D.perfis, D.tags, PERFIL_PADRAO);
    salvarMinhaRegua(regua);
    marcarQuiz('feito');
    ajustarConvite();
    pintar();
    document.dispatchEvent(new CustomEvent('vop:regua-mudou'));
    const linhas = resumir(dadas, regua, D.perfis[regua.base].nome, nomeDaTag);
    resumo.replaceChildren(
      ...linhas.map((texto) => {
        const item = document.createElement('li');
        item.textContent = texto;
        return item;
      }),
    );
  }

  function seguir() {
    if (passo() === 'fim') {
      dialog.close();
      return;
    }
    if (passo() === 'bloqueios') concluir();
    atual += 1;
    mostrar();
  }

  function abrir() {
    form.reset();
    atual = 0;
    bloqueiosTocados = false;
    // Abre antes de mostrar: só com o diálogo aberto o foco vai para "Começar".
    // Sem isso o navegador foca o primeiro botão, que é "Pular", e um Enter pularia o quiz.
    if (!dialog.open) dialog.showModal();
    mostrar();
  }

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (!avancar.disabled) seguir();
  });

  voltar.addEventListener('click', () => {
    atual = Math.max(0, atual - 1);
    mostrar();
  });

  // Escolher uma opção com clique ou toque já leva à próxima pergunta.
  // Com o teclado não: as setas trocam de opção, e avançar sozinho tiraria o controle da pessoa.
  let porPonteiro = false;
  form.addEventListener('click', (evento) => {
    porPonteiro = evento.detail > 0 && Boolean(evento.target.closest('.opcao'));
  });
  form.addEventListener('change', (evento) => {
    if (evento.target.name === 'bloqueio') bloqueiosTocados = true;
    else if (evento.target.type === 'radio' && porPonteiro) seguir();
    else ajustarBotao();
    porPonteiro = false;
  });

  // Fechar o quiz no meio não dispensa o convite: só "Agora não" faz isso.
  pular.addEventListener('click', () => dialog.close());

  document.addEventListener('click', (evento) => {
    if (evento.target.closest('[data-abrir-quiz]')) {
      abrir();
      return;
    }
    const dispensar = evento.target.closest('[data-convite-dispensar]');
    if (dispensar) {
      const vizinho = dispensar.closest('[data-seletor-perfil]')?.querySelector('.seletor__ajustar');
      marcarQuiz('pulou');
      ajustarConvite();
      vizinho?.focus(); // o botão sumiu: o foco vai para o link ao lado, não para o topo da página
    }
  });

  ajustarConvite();
}
