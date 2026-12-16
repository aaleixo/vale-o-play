// Lê a régua, os perfis e as fichas da pasta guia/.
// Usado pelo site na hora do build e pelo script de validação.
import fs from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';

const RAIZ = path.join(process.cwd(), 'guia');

function lerYaml(arquivo) {
  return normalizar(load(fs.readFileSync(arquivo, 'utf8')));
}

// Datas do YAML viram texto AAAA-MM-DD, para o schema e para a página.
function normalizar(valor) {
  if (valor instanceof Date) return valor.toISOString().slice(0, 10);
  if (Array.isArray(valor)) return valor.map(normalizar);
  if (valor && typeof valor === 'object') {
    return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, normalizar(v)]));
  }
  return valor;
}

function listarYaml(pasta) {
  return fs
    .readdirSync(pasta)
    .filter((f) => f.endsWith('.yaml'))
    .sort()
    .map((f) => ({ arquivo: f, dados: lerYaml(path.join(pasta, f)) }));
}

export function lerTaxonomia() {
  const tax = lerYaml(path.join(RAIZ, 'taxonomia.yaml'));
  const tags = {};
  for (const cat of tax.categorias) {
    for (const tag of cat.tags) {
      tags[tag.id] = { ...tag, categoria: cat.id, categoriaNome: cat.nome };
    }
  }
  return { ...tax, tags };
}

export function lerPerfis() {
  return listarYaml(path.join(RAIZ, 'perfis'))
    .map((p) => p.dados)
    .sort((a, b) => a.ordem - b.ordem);
}

export function lerTitulos() {
  return listarYaml(path.join(RAIZ, 'titulos')).map((t) => ({ ...t.dados, _arquivo: t.arquivo }));
}

// Verdadeiro quando alguma ficha mostra pôster do TMDB: liga o crédito obrigatório no site.
export function usaTmdb() {
  return lerTitulos().some((t) => Boolean(t.tmdb_poster));
}

export function lerSchema() {
  return JSON.parse(fs.readFileSync(path.join(RAIZ, 'schema', 'titulo.schema.json'), 'utf8'));
}

// Pacote enxuto que vai para o navegador recalcular as notas.
export function dadosParaCliente() {
  const tax = lerTaxonomia();
  return {
    veredictos: tax.veredictos,
    tags: Object.fromEntries(
      Object.values(tax.tags).map((t) => [t.id, { nome: t.nome, pol: t.polaridade, cat: t.categoria }]),
    ),
    perfis: Object.fromEntries(
      lerPerfis().map((p) => [
        p.id,
        { id: p.id, nome: p.nome, k: p.k, pesos: p.pesos ?? {}, bonus: p.bonus ?? {}, bloqueios: p.bloqueios ?? [] },
      ]),
    ),
    titulos: Object.fromEntries(
      lerTitulos().map((t) => [t.id, { tags: t.tags.map((x) => ({ tag: x.tag, intensidade: x.intensidade })) }]),
    ),
  };
}
