// Regras da régua personalizada, sem depender do navegador (testável em Node).
// Tudo o que vem do localStorage é tratado como dado não confiável.

export const K_MIN = 1;
export const K_MAX = 6;
export const K_PADRAO = 2;
export const ID_MINHA_REGUA = 'minha';

const ehObjeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const ehNivel = (v) => Number.isInteger(v) && v >= 0 && v <= 3;

/**
 * Devolve uma régua limpa ou null quando o dado salvo não serve.
 * Descarta tags desconhecidas, pesos fora de 0 a 3 e polaridade trocada.
 *
 * @param {unknown} bruto valor lido do armazenamento do navegador, já passado por JSON.parse
 * @param {Record<string, {pol: 'preocupacao' | 'positivo'}>} tags taxonomia enviada ao navegador
 * @param {string[]} idsDePerfis perfis de partida existentes
 * @param {string} perfilPadrao perfil usado quando a base salva não existe mais
 */
export function sanitizarRegua(bruto, tags, idsDePerfis, perfilPadrao) {
  if (!ehObjeto(bruto) || !ehObjeto(bruto.pesos)) return null;

  const daPolaridade = (tag, polaridade) => Object.hasOwn(tags, tag) && tags[tag].pol === polaridade;

  const filtrar = (origem, polaridade) => {
    const limpo = {};
    if (!ehObjeto(origem)) return limpo;
    for (const [tag, valor] of Object.entries(origem)) {
      if (daPolaridade(tag, polaridade) && ehNivel(valor)) limpo[tag] = valor;
    }
    return limpo;
  };

  const k = Number(bruto.k);
  const bloqueios = Array.isArray(bruto.bloqueios)
    ? [...new Set(bruto.bloqueios.filter((t) => typeof t === 'string' && daPolaridade(t, 'preocupacao')))]
    : [];

  return {
    base: idsDePerfis.includes(bruto.base) ? bruto.base : perfilPadrao,
    k: Number.isInteger(k) && k >= K_MIN && k <= K_MAX ? k : K_PADRAO,
    pesos: filtrar(bruto.pesos, 'preocupacao'),
    bonus: filtrar(bruto.bonus, 'positivo'),
    bloqueios,
  };
}

/**
 * Decide qual perfil vale: a régua personalizada, um perfil de partida ou o padrão.
 * Usa Object.hasOwn para um id salvo como "__proto__" não virar um perfil.
 */
export function resolverPerfil(idSalvo, perfis, minhaRegua, perfilPadrao) {
  if (idSalvo === ID_MINHA_REGUA && minhaRegua) return minhaRegua;
  if (typeof idSalvo === 'string' && Object.hasOwn(perfis, idSalvo)) return perfis[idSalvo];
  return perfis[perfilPadrao];
}
