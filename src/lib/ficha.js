// Rótulos que dependem do estado da ficha. Usado pelas páginas na hora do build.

export const STATUS = {
  compilado: {
    curto: 'Ainda não assistimos',
    longo: 'Reunida de fontes públicas, ainda não assistida por nós',
  },
  assistido: { curto: 'Assistida', longo: 'Assistida por uma pessoa, ainda sem segunda conferência' },
  verificado: { curto: 'Verificada', longo: 'Verificada por uma segunda pessoa' },
};

export const ehCompilada = (ficha) => ficha.status === 'compilado';

// Na linha de dados do cartão e da ficha. Sem fonte confirmada, não mostra nada:
// "a confirmar" repetido em quase todo cartão só passava ideia de site inacabado.
export function classindCurta(valor) {
  if (valor === 'a confirmar') return null;
  return valor === 'L' ? 'Classificação livre' : `Classificação ${valor} anos`;
}

export function classindLonga(valor) {
  if (valor === 'L') return 'Livre';
  if (valor === 'a confirmar') return 'A confirmar na consulta do Ministério da Justiça';
  return `Não recomendado para menores de ${valor} anos`;
}

// Quem são as fontes. Um pai que nunca ouviu falar delas precisa saber o que está abrindo.
const FONTES = {
  'commonsensemedia.org': { nome: 'Common Sense Media', sobre: 'ONG americana que avalia mídia para famílias', ingles: true },
  'pluggedin.com': { nome: 'Plugged In', sobre: 'guia de entretenimento de uma organização cristã americana', ingles: true },
  'kids-in-mind.com': { nome: 'Kids-In-Mind', sobre: 'site americano que lista o conteúdo de filmes por categoria', ingles: true },
  'movieguide.org': { nome: 'Movieguide', sobre: 'guia cristão americano de filmes e séries', ingles: true },
  'raisingchildren.net.au': { nome: 'Raising Children', sobre: 'site australiano de orientação a pais', ingles: true },
  'lezwatchtv.com': { nome: 'LezWatch.TV', sobre: 'banco de dados de personagens LGBT na TV, mantido por fãs', ingles: true },
  'news.northeastern.edu': { nome: 'Northeastern University', sobre: 'notícia de uma universidade americana', ingles: true },
  'screenwiseapp.com': { nome: 'Screenwise', sobre: 'guia de mídia para pais', ingles: true },
  'en.wikipedia.org': { nome: 'Wikipedia', sobre: 'enciclopédia aberta, usada só para dados da obra', ingles: true },
  'netflix.com': { nome: 'Netflix', sobre: 'página da obra no catálogo', ingles: true },
  'gameoverdrive.com.br': { nome: 'Game Overdrive', sobre: 'imprensa brasileira, usada só para dados da obra' },
  'einerd.com': { nome: 'Ei Nerd', sobre: 'imprensa brasileira, usada só para dados da obra' },
  'omelete.com.br': { nome: 'Omelete', sobre: 'imprensa brasileira, usada só para dados da obra' },
  'airdroid.com': { nome: 'AirDroid', sobre: 'blog de um aplicativo de controle parental' },
};

const hostDe = (endereco) => {
  try {
    return new URL(endereco).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

// Nome legível de uma fonte a partir do endereço. Endereço inválido vira texto vazio.
export function nomeDaFonte(endereco) {
  const host = hostDe(endereco);
  return FONTES[host]?.nome ?? host;
}

// Uma linha sobre a fonte: quem é e em que língua está.
export function sobreAFonte(endereco) {
  const fonte = FONTES[hostDe(endereco)];
  if (!fonte) return '';
  return fonte.ingles ? `${fonte.sobre}, em inglês` : fonte.sobre;
}

// As bolinhas de intensidade, em palavras.
export const INTENSIDADE = { 1: 'aparece pouco', 2: 'aparece', 3: 'é central' };

// Selo da ficha: o estado dela dito do jeito que um visitante entende.
export function seloDaFicha(ficha) {
  if (ficha.nota_pendente) return 'Na fila para assistir';
  return ficha.status === 'compilado' ? STATUS.compilado.curto : null;
}

// Só endereços https viram link na página.
export const linkSeguro = (endereco) => (/^https:\/\//.test(endereco ?? '') ? endereco : null);
