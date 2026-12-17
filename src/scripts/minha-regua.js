// Página "Minha régua": edita pesos, bônus, bloqueios e k, e salva no navegador.
import { PERFIL_PADRAO } from '../lib/nota.js';
import { D, apagarFamilia, apagarMinhaRegua, escolherPerfil, idDoPerfilSalvo, minhaRegua, salvarMinhaRegua } from './estado.js';

const copiar = (perfil, base) => ({
  base,
  k: perfil.k,
  pesos: { ...perfil.pesos },
  bonus: { ...perfil.bonus },
  bloqueios: [...perfil.bloqueios],
});

export function iniciarMinhaRegua(pagina) {
  const seletorBase = pagina.querySelector('[data-regua-base]');
  const controleK = pagina.querySelector('[data-regua-k]');
  const valorK = pagina.querySelector('[data-regua-k-valor]');
  const estadoTexto = pagina.querySelector('[data-regua-estado]');
  const pe = pagina.querySelector('[data-regua-pe]');

  const salva = minhaRegua();
  // Sem régua salva, parte do perfil que a pessoa já estava usando.
  const escolhido = idDoPerfilSalvo();
  const partida = typeof escolhido === 'string' && Object.hasOwn(D.perfis, escolhido) ? escolhido : PERFIL_PADRAO;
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
      for (const botao of linha.querySelectorAll('[data-nivel]')) {
        botao.setAttribute('aria-pressed', String(botao.dataset.nivel === atual));
      }
    }
    estadoTexto.textContent = ativa
      ? 'Minha régua está ativa e salva neste navegador.'
      : 'Usando um perfil de partida. Mude qualquer peso para criar a sua régua.';
    estadoTexto.classList.toggle('ativa', ativa);
    pe.textContent = ativa ? 'Salvo neste navegador.' : 'Nada mudou ainda.';
  }

  function salvar() {
    ativa = true;
    salvarMinhaRegua(estado);
    mostrar();
  }

  pagina.addEventListener('click', (evento) => {
    const nivel = evento.target.closest('[data-nivel]');
    if (nivel) {
      const linha = nivel.closest('[data-regua-tag]');
      const tag = linha.dataset.reguaTag;
      estado.bloqueios = estado.bloqueios.filter((t) => t !== tag);
      if (nivel.dataset.nivel === 'bloqueio') estado.bloqueios.push(tag);
      else if (linha.dataset.polaridade === 'positivo') estado.bonus[tag] = Number(nivel.dataset.nivel);
      else estado.pesos[tag] = Number(nivel.dataset.nivel);
      salvar();
      return;
    }
    if (evento.target.closest('[data-regua-limpar]')) {
      apagarMinhaRegua(estado.base);
      estado = copiar(D.perfis[estado.base], estado.base);
      ativa = false;
      mostrar();
    }
  });

  seletorBase.addEventListener('change', () => {
    if (!Object.hasOwn(D.perfis, seletorBase.value)) return;
    estado = copiar(D.perfis[seletorBase.value], seletorBase.value);
    apagarFamilia(); // o ponto de partida mudou à mão: as idades do quiz não descrevem mais esta régua
    if (ativa) salvar();
    else {
      escolherPerfil(seletorBase.value);
      mostrar();
    }
  });

  controleK.addEventListener('input', () => {
    estado.k = Number(controleK.value);
    salvar();
  });

  // O quiz pode gravar uma régua nova com esta página aberta.
  document.addEventListener('vop:regua-mudou', () => {
    const nova = minhaRegua();
    if (!nova) return;
    estado = copiar(nova, nova.base);
    ativa = true;
    mostrar();
  });

  mostrar();
}
