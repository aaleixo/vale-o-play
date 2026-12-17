// Quiz de primeira visita: transforma poucas respostas em uma régua completa.
// Regras puras, sem navegador, para poderem ser testadas.
//
// Cada resposta desloca em um ponto os pesos de uma categoria inteira, a partir do
// perfil da idade escolhida. O ajuste fino, tag por tag, fica na página Minha régua.
//
// A família pode marcar mais de uma idade. A régua da lista parte da idade mais nova;
// a ficha mostra também a nota de cada idade marcada (reguasPorIdade).

/** Perguntas de ajuste, uma por categoria da taxonomia. */
export const AJUSTES = [
  { id: 'violencia_medo', titulo: 'Violência e sustos', ajuda: 'Brigas, armas, sangue, monstros e cenas de medo.' },
  { id: 'linguagem', titulo: 'Palavrões e xingamentos', ajuda: 'Palavrões, insultos e piadas de pum e arroto.' },
  { id: 'sexualidade_romance', titulo: 'Romance e sexualidade', ajuda: 'Beijos, namoro, casais, nudez e piadas de duplo sentido.' },
  { id: 'comportamento_exemplo', titulo: 'Comportamento e exemplo', ajuda: 'Desobediência, desrespeito, mentira e birra que dão certo.' },
  { id: 'substancias', titulo: 'Álcool, fumo e drogas', ajuda: 'Personagens que bebem, fumam ou usam drogas.' },
  { id: 'religiao_espiritualidade', titulo: 'Magia e ocultismo', ajuda: 'Feitiços, bruxaria, espíritos e deboche com a fé.' },
];

export const NIVEIS = [
  { valor: -1, rotulo: 'Mais tranquilo', ajuda: 'Isso me preocupa pouco: tira menos pontos.' },
  { valor: 0, rotulo: 'Equilibrado', ajuda: 'Fico com o padrão do site para a idade.' },
  { valor: 1, rotulo: 'Mais rigoroso', ajuda: 'Prefiro evitar: tira mais pontos.' },
];

/** Tags que o quiz oferece para bloqueio. As demais podem ser bloqueadas em Minha régua. */
export const BLOQUEAVEIS = [
  'nudez',
  'insinuacao_sexual',
  'beijo_mesmo_sexo',
  'casal_mesmo_sexo',
  'identidade_genero',
  'drogas',
  'ocultismo_espiritos',
  'palavroes',
  'sangue_ferimentos',
];

/** Peso dado a uma tag que o perfil bloqueava e a pessoa decidiu não bloquear. */
const PESO_AO_DESBLOQUEAR = 3;

const limitar = (n) => Math.max(0, Math.min(3, n));

/**
 * Idades marcadas, sem repetição, só perfis que existem, da mais nova para a mais velha.
 *
 * @param {unknown} marcadas
 * @param {Record<string, {ordem?: number}>} perfis
 * @returns {string[]}
 */
export function idadesValidas(marcadas, perfis) {
  if (!Array.isArray(marcadas)) return [];
  const validas = [...new Set(marcadas.filter((id) => typeof id === 'string' && Object.hasOwn(perfis, id)))];
  return validas.sort((a, b) => (perfis[a].ordem ?? 0) - (perfis[b].ordem ?? 0));
}

/** "A", "A e B", "A, B e C". */
export function listar(nomes) {
  if (nomes.length <= 1) return nomes.join('');
  return `${nomes.slice(0, -1).join(', ')} e ${nomes.at(-1)}`;
}

/**
 * Monta a régua a partir das respostas.
 *
 * Com várias idades em `bases`, a régua parte da mais nova.
 *
 * @param {{base?: string, bases?: string[], ajustes?: Record<string, number>, bloqueios?: string[]}} respostas
 * @param {Record<string, {k: number, pesos: object, bonus: object, bloqueios: string[]}>} perfis
 * @param {Record<string, {pol: string, cat: string}>} tags
 * @param {string} perfilPadrao
 */
export function montarRegua(respostas, perfis, tags, perfilPadrao) {
  const maisNova = idadesValidas(respostas.bases, perfis)[0];
  const base = maisNova ?? (typeof respostas.base === 'string' && Object.hasOwn(perfis, respostas.base) ? respostas.base : perfilPadrao);
  const perfil = perfis[base];
  const ajustes = respostas.ajustes ?? {};
  const pesos = { ...perfil.pesos };

  for (const [tag, meta] of Object.entries(tags)) {
    if (meta.pol !== 'preocupacao') continue;
    const delta = Object.hasOwn(ajustes, meta.cat) ? Math.sign(Number(ajustes[meta.cat]) || 0) : 0;
    if (delta !== 0) pesos[tag] = limitar((pesos[tag] ?? 0) + delta);
  }

  const escolhidos = Array.isArray(respostas.bloqueios) ? respostas.bloqueios : perfil.bloqueios;
  const bloqueios = BLOQUEAVEIS.filter((tag) => escolhidos.includes(tag) && Object.hasOwn(tags, tag));

  // Bloqueio retirado não pode virar "não conta": passa a pesar muito.
  for (const tag of perfil.bloqueios) {
    if (!bloqueios.includes(tag) && !pesos[tag]) pesos[tag] = PESO_AO_DESBLOQUEAR;
  }

  return { base, k: perfil.k, pesos, bonus: { ...perfil.bonus }, bloqueios };
}

/**
 * Respostas do quiz guardadas no navegador, já limpas, ou null.
 * Servem para calcular a nota de cada idade marcada.
 */
export function sanitizarFamilia(bruto, perfis, tags) {
  if (bruto === null || typeof bruto !== 'object' || Array.isArray(bruto)) return null;
  const idades = idadesValidas(bruto.idades, perfis);
  if (idades.length === 0) return null;
  const dados = bruto.ajustes !== null && typeof bruto.ajustes === 'object' && !Array.isArray(bruto.ajustes) ? bruto.ajustes : {};
  const ajustes = {};
  for (const a of AJUSTES) ajustes[a.id] = Object.hasOwn(dados, a.id) ? Math.sign(Number(dados[a.id]) || 0) : 0;
  const marcados = Array.isArray(bruto.bloqueios) ? bruto.bloqueios : [];
  const bloqueios = BLOQUEAVEIS.filter((tag) => marcados.includes(tag) && Object.hasOwn(tags, tag));
  return { idades, ajustes, bloqueios };
}

/**
 * Uma régua para cada idade marcada, da mais nova para a mais velha.
 * Os ajustes e os bloqueios do quiz valem para todas. A idade que serve de base à régua
 * salva usa a própria régua salva, que pode ter sido mexida item por item.
 *
 * @returns {{id: string, nome: string, regua: object}[]}
 */
export function reguasPorIdade(familia, perfis, tags, perfilPadrao, reguaSalva = null) {
  return familia.idades.map((id) => ({
    id,
    nome: perfis[id].nome,
    regua:
      reguaSalva && reguaSalva.base === id
        ? reguaSalva
        : montarRegua({ base: id, ajustes: familia.ajustes, bloqueios: familia.bloqueios }, perfis, tags, perfilPadrao),
  }));
}

/** Frases do resumo mostrado no fim do quiz. */
export function resumir(respostas, regua, nomeDoPerfil, nomeDaTag, nomesDasIdades = []) {
  const ajustes = respostas.ajustes ?? {};
  const titulos = (valor) => AJUSTES.filter((a) => Math.sign(Number(ajustes[a.id]) || 0) === valor).map((a) => a.titulo);
  const linhas =
    nomesDasIdades.length > 1
      ? [`Idades: ${listar(nomesDasIdades)}. A lista usa a régua de ${nomeDoPerfil}, a idade mais nova. A ficha mostra a nota de cada idade.`]
      : [`Ponto de partida: ${nomeDoPerfil}.`];
  if (titulos(1).length) linhas.push(`Mais rigoroso em: ${titulos(1).join(', ')}.`);
  if (titulos(-1).length) linhas.push(`Mais tranquilo em: ${titulos(-1).join(', ')}.`);
  linhas.push(regua.bloqueios.length ? `Bloqueios: ${regua.bloqueios.map(nomeDaTag).join(', ')}.` : 'Nenhum bloqueio.');
  return linhas;
}
