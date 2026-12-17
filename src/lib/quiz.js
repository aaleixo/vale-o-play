// Quiz de primeira visita: transforma poucas respostas em uma régua completa.
// Regras puras, sem navegador, para poderem ser testadas.
//
// Cada resposta desloca em um ponto os pesos de uma categoria inteira, a partir do
// perfil da idade escolhida. O ajuste fino, tag por tag, fica na página Minha régua.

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
 * Monta a régua a partir das respostas.
 *
 * @param {{base?: string, ajustes?: Record<string, number>, bloqueios?: string[]}} respostas
 * @param {Record<string, {k: number, pesos: object, bonus: object, bloqueios: string[]}>} perfis
 * @param {Record<string, {pol: string, cat: string}>} tags
 * @param {string} perfilPadrao
 */
export function montarRegua(respostas, perfis, tags, perfilPadrao) {
  const base = typeof respostas.base === 'string' && Object.hasOwn(perfis, respostas.base) ? respostas.base : perfilPadrao;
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

/** Frases do resumo mostrado no fim do quiz. */
export function resumir(respostas, regua, nomeDoPerfil, nomeDaTag) {
  const ajustes = respostas.ajustes ?? {};
  const titulos = (valor) => AJUSTES.filter((a) => Math.sign(Number(ajustes[a.id]) || 0) === valor).map((a) => a.titulo);
  const linhas = [`Ponto de partida: ${nomeDoPerfil}.`];
  if (titulos(1).length) linhas.push(`Mais rigoroso em: ${titulos(1).join(', ')}.`);
  if (titulos(-1).length) linhas.push(`Mais tranquilo em: ${titulos(-1).join(', ')}.`);
  linhas.push(regua.bloqueios.length ? `Bloqueios: ${regua.bloqueios.map(nomeDaTag).join(', ')}.` : 'Nenhum bloqueio.');
  return linhas;
}
