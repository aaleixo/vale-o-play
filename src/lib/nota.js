// Conta da nota. Roda igual no build e no navegador.
//
//   nota = 100 − k × soma(peso × intensidade) + soma(bônus × intensidade), entre 0 e 100
//
// Tag bloqueada com intensidade acima de 0 marca o título como "fora do perfil",
// qualquer que seja a nota.

import { ID_MINHA_REGUA } from './regua.js';

export const PERFIL_PADRAO = 'crianca';

export function calcular(titulo, perfil) {
  const k = perfil.k ?? 3;
  const pesos = perfil.pesos ?? {};
  const bonus = perfil.bonus ?? {};
  const bloqueios = perfil.bloqueios ?? [];

  let pontos = 0;
  let bonusTotal = 0;
  const itens = [];
  const bloqueadas = [];

  for (const { tag, intensidade } of titulo.tags) {
    if (!intensidade) continue;
    if (bloqueios.includes(tag)) {
      bloqueadas.push(tag);
      continue;
    }
    const peso = pesos[tag] ?? 0;
    const bon = bonus[tag] ?? 0;
    if (peso > 0) {
      pontos += peso * intensidade;
      itens.push({ tag, tipo: 'preocupacao', peso, intensidade, valor: -k * peso * intensidade });
    } else if (bon > 0) {
      bonusTotal += bon * intensidade;
      itens.push({ tag, tipo: 'positivo', peso: bon, intensidade, valor: bon * intensidade });
    }
  }

  const bruta = 100 - k * pontos + bonusTotal;
  const nota = Math.max(0, Math.min(100, Math.round(bruta)));
  itens.sort((a, b) => a.valor - b.valor);

  return { nota, bruta, k, pontos, bonusTotal, itens, bloqueadas, bloqueado: bloqueadas.length > 0 };
}

export function veredicto(resultado, veredictos) {
  if (resultado.bloqueado) return { id: 'fora', nome: 'Fora do perfil' };
  const faixa = [...veredictos].sort((a, b) => b.minimo - a.minimo).find((v) => resultado.nota >= v.minimo);
  return { id: faixa.id, nome: faixa.nome };
}

// Ordem da vitrine: maior nota primeiro, fora do perfil por último.
export function compararParaVitrine(a, b) {
  if (a.bloqueado !== b.bloqueado) return a.bloqueado ? 1 : -1;
  return b.nota - a.nota;
}

export function formatarValor(valor) {
  if (valor === 0) return '0';
  return (valor > 0 ? '+' : '−') + Math.abs(valor);
}

// O que mais pesa na nota, para os cartões da vitrine.
export function destaques(resultado, nomeDaTag, limite = 3) {
  const lista = resultado.bloqueadas.map((tag) => ({ tipo: 'bloqueio', texto: `Bloqueio: ${nomeDaTag(tag)}` }));
  const resto = [...resultado.itens].sort((a, b) => Math.abs(b.valor) - Math.abs(a.valor));
  for (const item of resto) {
    if (lista.length >= limite) break;
    lista.push({ tipo: item.tipo, texto: nomeDaTag(item.tag) });
  }
  return lista;
}

const juntar = (nomes) => (nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')} e ${nomes.at(-1)}` : (nomes[0] ?? ''));

// De quem é a regra que tirou o título: do padrão do site para a idade, ou da régua da própria pessoa.
const donoDaRegra = (perfil) =>
  perfil?.id === ID_MINHA_REGUA ? 'Sua régua bloqueia' : `O padrão do perfil ${perfil?.nome ?? 'escolhido'} bloqueia`;

const bloqueadasPorExtenso = (resultado, nomeDaTag, ondeDaTag) =>
  juntar(
    resultado.bloqueadas.map((tag) => {
      const onde = ondeDaTag(tag);
      return onde ? `${nomeDaTag(tag)} (${onde})` : nomeDaTag(tag);
    }),
  );

// A nota em uma frase, para quem não vai ler a conta inteira.
export function resumoDaConta(resultado, nomeDaTag, perfil) {
  if (resultado.bloqueado) {
    return `Fora do perfil. ${donoDaRegra(perfil)}: ${juntar(resultado.bloqueadas.map(nomeDaTag))}.`;
  }
  const perdas = resultado.itens.filter((i) => i.valor < 0).slice(0, 2);
  if (perdas.length === 0) return 'Nada nesta ficha tira pontos neste perfil.';
  return `O que mais tirou pontos: ${juntar(perdas.map((i) => `${nomeDaTag(i.tag)} (${formatarValor(i.valor)})`))}.`;
}

// O motivo, para ficar colado na nota no topo da ficha. Título bloqueado usa motivoDoBloqueio.
export function motivoDaNota(resultado, nomeDaTag) {
  return resultado.bloqueado ? '' : resumoDaConta(resultado, nomeDaTag);
}

// Motivo do bloqueio: de quem é a regra, qual tag, em que trecho, e quanto daria sem ela.
export function motivoDoBloqueio(resultado, nomeDaTag, perfil, ondeDaTag = () => '') {
  if (!resultado.bloqueado) return '';
  return `${donoDaRegra(perfil)}: ${bloqueadasPorExtenso(resultado, nomeDaTag, ondeDaTag)}. Sem o bloqueio, a nota seria ${resultado.nota}.`;
}

// O que mudou de uma pintura para a outra. Recebe e devolve só rótulos ("62", "fora do perfil").
export const rotuloDaNota = (resultado) => (resultado.bloqueado ? 'fora do perfil' : String(resultado.nota));
const ROTULO_VALIDO = /^(100|\d{1,2}|fora do perfil)$/;
export function mudancas(antes, agora) {
  const lista = {};
  if (!antes || typeof antes !== 'object') return lista;
  for (const [id, atual] of Object.entries(agora)) {
    const anterior = Object.hasOwn(antes, id) ? antes[id] : null;
    if (typeof anterior === 'string' && ROTULO_VALIDO.test(anterior) && anterior !== atual) lista[id] = anterior;
  }
  return lista;
}

// Linhas do "recibo" da nota na página do título.
export function linhasDaConta(resultado, nomeDaTag) {
  const linhas = [{ tipo: 'base', rotulo: 'Ponto de partida', detalhe: '', valor: '100' }];
  for (const item of resultado.itens) {
    linhas.push({
      tipo: item.tipo,
      rotulo: nomeDaTag(item.tag),
      detalhe:
        item.tipo === 'preocupacao'
          ? `intensidade ${item.intensidade} × peso ${item.peso} × rigor ${resultado.k}`
          : `intensidade ${item.intensidade} × bônus ${item.peso}`,
      valor: formatarValor(item.valor),
    });
  }
  for (const tag of resultado.bloqueadas) {
    linhas.push({ tipo: 'bloqueio', rotulo: nomeDaTag(tag), detalhe: 'bloqueada neste perfil', valor: 'stop' });
  }

  let obs = '';
  if (resultado.bloqueado) obs = `Sem o bloqueio, a nota seria ${resultado.nota}.`;
  else if (resultado.bruta > 100) obs = `A soma deu ${resultado.bruta}; a nota para em 100.`;
  else if (resultado.bruta < 0) obs = `A soma deu ${formatarValor(resultado.bruta)}; a nota para em 0.`;
  else if (resultado.itens.length === 0) obs = 'Nenhuma tag deste título conta neste perfil.';

  return { linhas, obs };
}

export const CIRCUNFERENCIA = 226.19; // 2π × raio 36 do mostrador
export const deslocamento = (nota) => +(CIRCUNFERENCIA * (1 - nota / 100)).toFixed(2);
