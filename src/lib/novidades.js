// Página de novidades: lançamentos que já têm ficha e as fichas publicadas por último.

const porData = (a, b) =>
  String(b.avaliado_em ?? '').localeCompare(String(a.avaliado_em ?? '')) ||
  b.ano - a.ano ||
  a.titulo_br.localeCompare(b.titulo_br, 'pt-BR');

/**
 * @param {object[]} titulos fichas publicadas
 * @param {number} anoAtual ano em que o site foi gerado
 * @param {number} limite quantas fichas recentes mostrar
 * @returns {{lancamentos: object[], recentes: object[]}}
 *   lancamentos: títulos lançados neste ano ou no anterior, do mais novo para o mais antigo.
 *   recentes: as últimas fichas publicadas que não estão entre os lançamentos.
 */
export function separarNovidades(titulos, anoAtual, limite = 8) {
  const lancamentos = titulos.filter((t) => t.ano >= anoAtual - 1).sort((a, b) => b.ano - a.ano || porData(a, b));
  const jaListados = new Set(lancamentos.map((t) => t.id));
  const recentes = titulos
    .filter((t) => !jaListados.has(t.id))
    .sort(porData)
    .slice(0, limite);
  return { lancamentos, recentes };
}

/** "2026-12-17" vira "17/12/2026". */
export function dataCurta(iso) {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? ''));
  return partes ? `${partes[3]}/${partes[2]}/${partes[1]}` : '';
}
