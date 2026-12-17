// Quiz que monta a régua. Não abre sozinho: a primeira visita mostra as fichas e um convite.
// Ao concluir, grava a régua resultante e repinta as notas.
import { PERFIL_PADRAO, calcular, rotuloDaNota } from '../lib/nota.js';
import { AJUSTES, idadesValidas, montarRegua, resumir } from '../lib/quiz.js';
import { D, nomeDaTag, familia, minhaRegua, perfilAtual, marcarQuiz, quizFeito, quizRespondido, salvarFamilia, salvarMinhaRegua } from './estado.js';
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
  let marcadoAoEntrar = null; // resposta que a pergunta já tinha quando apareceu

  const premarcados = dialog.querySelector('[data-quiz-premarcados]');

  // O convite aparece só para quem ainda não respondeu, não dispensou e não tem régua própria.
  const ajustarConvite = () => {
    const mostrar = !quizRespondido() && !minhaRegua();
    for (const convite of document.querySelectorAll('[data-convite-quiz]')) {
      convite.hidden = !mostrar;
      // Com o convite na tela, o link "Ajustar minha régua" sai: um caminho só de cada vez.
      const ajustar = convite.closest('[data-seletor-perfil]')?.querySelector('.seletor__ajustar');
      if (ajustar) ajustar.hidden = mostrar;
    }
    // Quem nunca fez o quiz lê "Fazer", não "Refazer".
    const rotulo = quizFeito() || minhaRegua() ? 'Refazer o quiz' : 'Fazer o quiz';
    for (const botao of document.querySelectorAll('[data-rotulo-quiz]')) botao.textContent = rotulo;
  };

  const passo = () => PASSOS[atual];
  const marcado = (nome) => form.querySelector(`input[name="${nome}"]:checked`);

  // O botão de avançar fica desligado até haver resposta. Nas perguntas de uma escolha só,
  // o toque numa opção já avança, e assim um segundo toque por reflexo não pula a pergunta seguinte.
  // Na pergunta das idades cabe mais de uma resposta: ali só o botão avança.
  const campoDoPasso = () => (passo() === 'base' ? 'base' : AJUSTES.some((a) => a.id === passo()) ? `ajuste-${passo()}` : null);
  const ajustarBotao = () => {
    const campo = campoDoPasso();
    avancar.disabled = Boolean(campo) && !marcado(campo);
  };

  // Idades marcadas, da mais nova para a mais velha. A régua parte da primeira.
  const basesEscolhidas = () => {
    const marcadas = [...form.querySelectorAll('input[name="base"]:checked')].map((c) => c.value);
    const validas = idadesValidas(marcadas, D.perfis);
    return validas.length ? validas : [PERFIL_PADRAO];
  };
  const baseEscolhida = () => basesEscolhidas()[0];

  function respostas() {
    const ajustes = {};
    for (const a of AJUSTES) ajustes[a.id] = Number(marcado(`ajuste-${a.id}`)?.value ?? 0);
    const bloqueios = [...form.querySelectorAll('input[name="bloqueio"]:checked')].map((c) => c.value);
    return { bases: basesEscolhidas(), ajustes, bloqueios };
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
    marcadoAoEntrar = campoDoPasso() ? (marcado(campoDoPasso())?.value ?? null) : null;

    // Os bloqueios começam como no perfil da idade escolhida, até a pessoa mexer neles.
    if (passo() === 'bloqueios') {
      const doPerfil = D.perfis[baseEscolhida()].bloqueios;
      premarcados.hidden = doPerfil.length === 0;
      premarcados.textContent =
        basesEscolhidas().length > 1
          ? 'Os itens já marcados são o padrão para a idade mais nova. O que ficar marcado vale para todas as idades. Desmarque o que não vale para a sua casa.'
          : 'Os itens já marcados são o padrão para a idade que você escolheu. Desmarque o que não vale para a sua casa.';
      if (!bloqueiosTocados) {
        for (const caixa of form.querySelectorAll('input[name="bloqueio"]')) caixa.checked = doPerfil.includes(caixa.value);
      }
    }

    if (noFim) dialog.querySelector('[data-quiz-fim-titulo]').focus();
    else {
      // A resposta já marcada recebe o foco; sem resposta, a primeira opção. (Uma lista de seletores
      // devolveria sempre a primeira opção da página, marcada ou não.)
      const secao = dialog.querySelector(`[data-passo="${passo()}"]`);
      (secao.querySelector('input:checked') ?? secao.querySelector('input') ?? avancar).focus();
    }
  }

  function concluir() {
    const dadas = respostas();
    const regua = montarRegua(dadas, D.perfis, D.tags, PERFIL_PADRAO);
    salvarMinhaRegua(regua);
    salvarFamilia({ idades: dadas.bases, ajustes: dadas.ajustes, bloqueios: regua.bloqueios });
    marcarQuiz('feito');
    ajustarConvite();
    pintar();
    document.dispatchEvent(new CustomEvent('vop:regua-mudou'));
    // Quem respondeu tudo no meio-termo precisa saber que nada mudou, em vez de procurar a diferença.
    const padrao = D.perfis[regua.base];
    const titulos = Object.values(D.titulos);
    const mudaram = titulos.filter((t) => rotuloDaNota(calcular(t, padrao)) !== rotuloDaNota(calcular(t, regua))).length;
    const efeito =
      mudaram === 0
        ? `Ficou igual ao padrão de ${padrao.nome}: nenhuma nota mudou.`
        : `${mudaram} de ${titulos.length} notas mudaram em relação ao padrão de ${padrao.nome}.`;
    const idades = dadas.bases.map((id) => D.perfis[id].nome);
    const linhas = [efeito, ...resumir(dadas, regua, padrao.nome, nomeDaTag, idades)];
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
      // "Ver as notas" leva até elas: no celular a lista começa depois da abertura.
      const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById('lista')?.scrollIntoView({ behavior: semMovimento ? 'auto' : 'smooth', block: 'start' });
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
    // A idade já escolhida na página vem marcada: o quiz não pergunta do zero o que a pessoa acabou de dizer.
    // Quem já respondeu com várias idades reencontra todas marcadas.
    const perfil = perfilAtual();
    const salvas = minhaRegua() ? (familia()?.idades ?? []) : [];
    const idades = Object.hasOwn(D.perfis, perfil.id) ? [perfil.id] : salvas.includes(perfil.base) ? salvas : [perfil.base];
    for (const caixa of form.querySelectorAll('input[name="base"]')) caixa.checked = idades.includes(caixa.value);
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
    // Tocar na resposta que já estava marcada não gera "change": confirma e segue do mesmo jeito.
    const opcao = evento.target.closest('.opcao');
    const radio = opcao?.querySelector('input[type="radio"]');
    if (porPonteiro && radio && evento.target !== radio && radio.value === marcadoAoEntrar) {
      evento.preventDefault();
      porPonteiro = false;
      seguir();
    }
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
