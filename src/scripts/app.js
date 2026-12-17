// Ponto de entrada do navegador: liga os eventos e pinta a página com o perfil salvo.
import { escolherPerfil } from './estado.js';
import { atualizar, pintar } from './pintar.js';
import { iniciarBusca } from './busca.js';
import { iniciarMinhaRegua } from './minha-regua.js';
import { iniciarQuiz } from './quiz.js';

// Pôster que falha ao carregar sai da frente e deixa o cartaz gerado aparecer.
// Feito aqui, e não com onerror no HTML, para a política de segurança barrar script embutido.
const removerSeFalhou = (img) => {
  if (img.matches?.('.cartaz__img')) img.remove();
};
document.addEventListener('error', (evento) => removerSeFalhou(evento.target), true);
for (const img of document.querySelectorAll('.cartaz__img')) {
  if (img.complete && img.naturalWidth === 0) img.remove();
}

// Cada cartão ganha um nome de transição para a vitrine reordenar com movimento.
for (const cartao of document.querySelectorAll('[data-vitrine] > [data-titulo]')) {
  cartao.style.viewTransitionName = `bilhete-${cartao.dataset.titulo}`;
}

document.addEventListener('click', (evento) => {
  const botao = evento.target.closest('[data-seletor-perfil] [data-perfil]');
  if (botao) {
    escolherPerfil(botao.dataset.perfil);
    atualizar();
  }
});

const paginaDaRegua = document.querySelector('[data-minha-regua]');
if (paginaDaRegua) iniciarMinhaRegua(paginaDaRegua);

pintar();

const vitrine = document.querySelector('[data-vitrine]');
if (vitrine) iniciarBusca(vitrine);

const quiz = document.querySelector('[data-quiz]');
if (quiz) iniciarQuiz(quiz);
