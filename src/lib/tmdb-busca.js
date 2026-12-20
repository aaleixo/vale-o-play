// Funções puras usadas por scripts/posteres-tmdb.mjs para achar o título no TMDB
// e gravar `tmdb_id` e `tmdb_poster` na ficha. Ficam aqui para os testes alcançarem.
// O site não importa este arquivo.

// Tira acento, caixa e pontuação para comparar nomes.
export function normalizar(texto = '') {
  return texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

const anoDe = (data) => (data ? Number(String(data).slice(0, 4)) : null);

// Resume um resultado de busca do TMDB (filme ou série) no que importa para casar com a ficha.
export function resumirResultado(r) {
  return {
    id: r.id,
    nomes: [r.title, r.original_title, r.name, r.original_name].filter(Boolean),
    ano: anoDe(r.release_date ?? r.first_air_date),
  };
}

// Escolhe o resultado que é a obra da ficha: mesmo ano de estreia e mesmo nome,
// original ou em português. Só aceita quando sobra exatamente um. Na dúvida, não escolhe.
export function escolherCandidato(ficha, resultados) {
  const nomesDaFicha = new Set([ficha.titulo_original, ficha.titulo_br].filter(Boolean).map(normalizar));
  const candidatos = new Map();
  for (const r of resultados.map(resumirResultado)) {
    if (r.ano !== ficha.ano) continue;
    if (!r.nomes.some((n) => nomesDaFicha.has(normalizar(n)))) continue;
    candidatos.set(r.id, r);
  }
  return candidatos.size === 1 ? [...candidatos.values()][0].id : null;
}

// Grava `tmdb_id` e `tmdb_poster` no texto YAML da ficha sem reformatar o resto.
// Substitui a linha que já existe; se não existir, insere logo depois de `ano:`.
export function gravarCampos(texto, campos) {
  let linhas = texto.split('\n');
  for (const [campo, valor] of Object.entries(campos)) {
    if (valor == null) continue;
    const linha = `${campo}: ${valor}`;
    const atual = linhas.findIndex((l) => l.startsWith(`${campo}:`));
    if (atual >= 0) {
      linhas[atual] = linha;
      continue;
    }
    const ancora = Math.max(
      linhas.findIndex((l) => l.startsWith('ano:')),
      linhas.findIndex((l) => l.startsWith('tmdb_id:')),
    );
    if (ancora < 0) throw new Error('ficha sem campo "ano:" para servir de referência');
    linhas = [...linhas.slice(0, ancora + 1), linha, ...linhas.slice(ancora + 1)];
  }
  return linhas.join('\n');
}
