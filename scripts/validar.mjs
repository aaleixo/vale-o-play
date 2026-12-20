// Valida a pasta guia/: fichas contra o schema, tags contra a taxonomia e perfis.
// Uso: npm run validate
import Ajv2020 from 'ajv/dist/2020.js';
import { lerTaxonomia, lerPerfis, lerTitulos, lerSchema } from '../src/lib/dados.js';

const Ajv = Ajv2020.default ?? Ajv2020;
const ajv = new Ajv({ allErrors: true, strict: false, validateFormats: false });
const validarFicha = ajv.compile(lerSchema());

const tax = lerTaxonomia();
const erros = [];
const erro = (onde, msg) => erros.push(`${onde}: ${msg}`);

// Taxonomia: ids únicos e polaridade conhecida.
const vistos = new Set();
for (const cat of tax.categorias) {
  for (const tag of cat.tags) {
    if (vistos.has(tag.id)) erro('taxonomia.yaml', `tag duplicada "${tag.id}"`);
    vistos.add(tag.id);
    if (!['preocupacao', 'positivo'].includes(tag.polaridade)) {
      erro('taxonomia.yaml', `polaridade inválida em "${tag.id}"`);
    }
    if (!tag.nome || !tag.definicao) erro('taxonomia.yaml', `"${tag.id}" sem nome ou definição`);
  }
}

// Perfis: só tags existentes, pesos de 0 a 3, polaridade coerente.
const perfis = lerPerfis();
for (const p of perfis) {
  const onde = `perfis/${p.id}.yaml`;
  if (typeof p.k !== 'number' || p.k <= 0) erro(onde, 'k precisa ser um número maior que zero');
  for (const [campo, polaridade] of [['pesos', 'preocupacao'], ['bonus', 'positivo']]) {
    for (const [tag, valor] of Object.entries(p[campo] ?? {})) {
      if (!tax.tags[tag]) erro(onde, `${campo}: tag desconhecida "${tag}"`);
      else if (tax.tags[tag].polaridade !== polaridade) erro(onde, `${campo}: "${tag}" não é tag de ${polaridade}`);
      if (!Number.isInteger(valor) || valor < 0 || valor > 3) erro(onde, `${campo}: "${tag}" fora de 0 a 3`);
    }
  }
  for (const tag of p.bloqueios ?? []) {
    if (!tax.tags[tag]) erro(onde, `bloqueios: tag desconhecida "${tag}"`);
    else if (tax.tags[tag].polaridade !== 'preocupacao') erro(onde, `bloqueios: "${tag}" não é tag de preocupação`);
  }
}

// Fichas: schema, id igual ao arquivo, tags existentes e sem repetição.
const titulos = lerTitulos();
for (const t of titulos) {
  const { _arquivo, ...ficha } = t;
  const onde = `titulos/${_arquivo}`;
  if (!validarFicha(ficha)) {
    for (const e of validarFicha.errors) erro(onde, `${e.instancePath || '(raiz)'} ${e.message}`);
    continue;
  }
  if (`${ficha.id}.yaml` !== _arquivo) erro(onde, `id "${ficha.id}" diferente do nome do arquivo`);
  if (!ficha.id.startsWith(`${ficha.ano}-`)) erro(onde, 'id precisa começar com o ano de estreia');
  if (ficha.exemplo && ficha.tmdb_poster) erro(onde, 'ficha de exemplo (título fictício) não pode ter pôster de obra real');
  if (ficha.exemplo && ficha.tmdb_id) erro(onde, 'ficha de exemplo (título fictício) não pode ter tmdb_id de obra real');
  if (ficha.tmdb_poster && !ficha.tmdb_id) erro(onde, 'tmdb_poster pede tmdb_id, para dar para conferir de que obra é o pôster');
  if (ficha.nota_pendente && ficha.status !== 'compilado') erro(onde, 'nota_pendente só vale para ficha compilada');
  if (ficha.nota_pendente && ficha.tags.length > 0) erro(onde, 'ficha com nota_pendente não pode ter tags: ou tem evidência, ou fica sem nota');
  if (!ficha.nota_pendente && ficha.tags.length === 0) erro(onde, 'ficha sem tags precisa de nota_pendente: true, para o site não dar 100 a quem ninguém avaliou');
  if (ficha.status === 'compilado') {
    if (ficha.exemplo) erro(onde, 'ficha de exemplo não pode ser compilada: compilação é de título real');
    if (ficha.qualidade) erro(onde, 'ficha compilada não leva estrelas de qualidade: ninguém assistiu');
    const fontes = new Set(ficha.fontes);
    for (const item of ficha.tags) {
      for (const ev of item.evidencias) {
        if (!fontes.has(ev.fonte)) erro(onde, `evidência de "${item.tag}" aponta fonte que não está em fontes: ${ev.fonte}`);
      }
    }
  }
  const usadas = new Set();
  for (const item of ficha.tags) {
    if (!tax.tags[item.tag]) erro(onde, `tag desconhecida "${item.tag}"`);
    if (usadas.has(item.tag)) erro(onde, `tag repetida "${item.tag}"`);
    usadas.add(item.tag);
  }
}

if (erros.length) {
  console.error(`\n${erros.length} problema(s) na pasta guia/:\n`);
  for (const e of erros) console.error('  ✗ ' + e);
  console.error('');
  process.exit(1);
}

console.log(`✓ guia/ válido: ${vistos.size} tags, ${perfis.length} perfis, ${titulos.length} fichas`);
