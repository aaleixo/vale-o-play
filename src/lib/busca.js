// Busca e filtros da lista de fichas. Regras puras, usadas no build e no navegador.

/** Minúsculas, sem acento e sem pontuação: "Gêmeos Tuttle" vira "gemeos tuttle". */
export const normalizar = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Texto de busca de uma ficha: título no Brasil e título original. */
export const textoDeBusca = (titulo) => normalizar(`${titulo.titulo_br} ${titulo.titulo_original ?? ''}`);

/**
 * Diz se uma ficha passa pelos filtros. Todas as palavras digitadas precisam aparecer.
 *
 * @param {{busca: string, generos: string[], tipo: string}} item
 * @param {{texto?: string, genero?: string, tipo?: string}} filtro
 */
export function combina(item, filtro) {
  const palavras = normalizar(filtro.texto).split(' ').filter(Boolean);
  if (!palavras.every((p) => item.busca.includes(p))) return false;
  if (filtro.genero && !item.generos.includes(filtro.genero)) return false;
  if (filtro.tipo && filtro.tipo !== 'todos' && item.tipo !== filtro.tipo) return false;
  return true;
}

/** Gêneros que aparecem nas fichas, do mais comum para o menos comum. */
export function generosDaLista(titulos) {
  const contagem = new Map();
  for (const t of titulos) for (const g of t.generos ?? []) contagem.set(g, (contagem.get(g) ?? 0) + 1);
  return [...contagem]
    .map(([nome, quantos]) => ({ nome, quantos }))
    .sort((a, b) => b.quantos - a.quantos || a.nome.localeCompare(b.nome, 'pt-BR'));
}

/** Frase com o resultado da busca. */
export function resumoDaBusca(visiveis, total) {
  if (visiveis === 0) return 'Nenhuma ficha encontrada.';
  return visiveis === 1 ? `1 de ${total} fichas.` : `${visiveis} de ${total} fichas.`;
}
