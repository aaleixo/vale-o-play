// Estado do navegador: dados enviados pelo build e a escolha de perfil da pessoa.
import { PERFIL_PADRAO } from '../lib/nota.js';
import { ID_MINHA_REGUA, resolverPerfil, sanitizarRegua } from '../lib/regua.js';
import { sanitizarFamilia } from '../lib/quiz.js';

/** Taxonomia, perfis e tags dos títulos, embutidos na página pelo build. */
export const D = JSON.parse(document.getElementById('vop-dados').textContent);

export const nomeDaTag = (id) => (Object.hasOwn(D.tags, id) ? D.tags[id].nome : id);

const CHAVE_PERFIL = 'vop:perfil';
const CHAVE_REGUA = 'vop:minha-regua';
const CHAVE_QUIZ = 'vop:quiz';
const CHAVE_FAMILIA = 'vop:familia';

// localStorage pode falhar (modo privado, bloqueio do navegador). A memória cobre a visita.
const memoria = new Map();
const guarda = {
  ler(chave) {
    try {
      const valor = localStorage.getItem(chave);
      if (valor !== null) return valor;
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

/** Régua personalizada salva, já validada, ou null. */
export function minhaRegua() {
  let bruto = null;
  try {
    bruto = JSON.parse(guarda.ler(CHAVE_REGUA));
  } catch {}
  const limpa = sanitizarRegua(bruto, D.tags, Object.keys(D.perfis), PERFIL_PADRAO);
  return limpa && { id: ID_MINHA_REGUA, nome: 'Minha régua', ...limpa };
}

/** Respostas do quiz (idades, ajustes e bloqueios), já validadas, ou null. */
export function familia() {
  let bruto = null;
  try {
    bruto = JSON.parse(guarda.ler(CHAVE_FAMILIA));
  } catch {}
  return sanitizarFamilia(bruto, D.perfis, D.tags);
}

export function salvarFamilia(respostas) {
  guarda.gravar(CHAVE_FAMILIA, JSON.stringify(respostas));
}

export function apagarFamilia() {
  guarda.apagar(CHAVE_FAMILIA);
}

export const idDoPerfilSalvo = () => guarda.ler(CHAVE_PERFIL);

export const perfilAtual = () => resolverPerfil(idDoPerfilSalvo(), D.perfis, minhaRegua(), PERFIL_PADRAO);

/** Verdadeiro se a pessoa já respondeu ou pulou o quiz neste navegador. */
export const quizRespondido = () => ['feito', 'pulou'].includes(guarda.ler(CHAVE_QUIZ));

/** Verdadeiro só se a pessoa respondeu o quiz até o fim. */
export const quizFeito = () => guarda.ler(CHAVE_QUIZ) === 'feito';

export function marcarQuiz(situacao) {
  guarda.gravar(CHAVE_QUIZ, situacao);
}

export function escolherPerfil(id) {
  guarda.gravar(CHAVE_PERFIL, id);
}

export function salvarMinhaRegua(regua) {
  guarda.gravar(CHAVE_REGUA, JSON.stringify(regua));
  guarda.gravar(CHAVE_PERFIL, ID_MINHA_REGUA);
}

export function apagarMinhaRegua(perfilDeVolta) {
  guarda.apagar(CHAVE_REGUA);
  guarda.apagar(CHAVE_FAMILIA); // sem régua, as respostas do quiz não valem mais
  guarda.gravar(CHAVE_PERFIL, perfilDeVolta);
}
