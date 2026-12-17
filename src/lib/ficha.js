// Rótulos que dependem do estado da ficha. Usado pelas páginas na hora do build.

export const STATUS = {
  compilado: {
    curto: 'Compilada',
    longo: 'Compilada de fontes públicas, ainda não assistida por nós',
  },
  rascunho: { curto: 'Rascunho', longo: 'Rascunho, ainda sem segunda conferência' },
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

const NOMES = {
  'commonsensemedia.org': 'Common Sense Media',
  'pluggedin.com': 'Plugged In',
  'kids-in-mind.com': 'Kids-In-Mind',
  'movieguide.org': 'Movieguide',
  'raisingchildren.net.au': 'Raising Children',
  'lezwatchtv.com': 'LezWatch.TV',
  'news.northeastern.edu': 'Northeastern University',
  'gameoverdrive.com.br': 'Game Overdrive',
  'einerd.com': 'Ei Nerd',
  'omelete.com.br': 'Omelete',
  'netflix.com': 'Netflix',
  'screenwiseapp.com': 'Screenwise',
  'airdroid.com': 'AirDroid',
  'en.wikipedia.org': 'Wikipedia',
};

// Nome legível de uma fonte a partir do endereço. Endereço inválido vira texto vazio.
export function nomeDaFonte(endereco) {
  try {
    const host = new URL(endereco).hostname.replace(/^www\./, '');
    return NOMES[host] ?? host;
  } catch {
    return '';
  }
}

// Só endereços https viram link na página.
export const linkSeguro = (endereco) => (/^https:\/\//.test(endereco ?? '') ? endereco : null);
