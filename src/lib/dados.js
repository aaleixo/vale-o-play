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

// Fichas que o site publica. As de exemplo (títulos fictícios) saem de cena
// assim que existe ao menos uma ficha de título real; continuam na pasta como modelo e para os testes.
export function lerTitulosDoSite() {
  const todas = lerTitulos();
  const reais = todas.filter((t) => !t.exemplo);
  return reais.length > 0 ? reais : todas;
}

// Logo aprovado do TMDB, exigido junto ao aviso. Só aparece se o arquivo estiver em public/.
export const LOGO_TMDB = 'tmdb-logo.svg';
export function temLogoTmdb() {
  return fs.existsSync(path.join(process.cwd(), 'public', LOGO_TMDB));
}

// Verdadeiro quando alguma ficha mostra pôster do TMDB: liga o crédito obrigatório no site.
export function usaTmdb() {
  return lerTitulosDoSite().some((t) => Boolean(t.tmdb_poster));
}

// Resumo do que está publicado, para os avisos do site.
export function situacaoDoSite() {
  const fichas = lerTitulosDoSite();
  return {
    total: fichas.length,
    soExemplos: fichas.every((t) => t.exemplo),
    compiladas: fichas.filter((t) => t.status === 'compilado').length,
    pendentes: fichas.filter((t) => t.nota_pendente).length,
  };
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
        { id: p.id, nome: p.nome, ordem: p.ordem, k: p.k, pesos: p.pesos ?? {}, bonus: p.bonus ?? {}, bloqueios: p.bloqueios ?? [] },
      ]),
    ),
    titulos: Object.fromEntries(
      lerTitulosDoSite()
        .filter((t) => !t.nota_pendente) // ficha sem nota não entra na conta do navegador
        .map((t) => [
          t.id,
          {
            tags: t.tags.map((x) => {
              // "T5 · E22" ou o minuto: só o que for mais específico que "Geral".
              const onde = [...new Set(x.evidencias.map((e) => e.onde).filter((o) => o && o !== 'Geral'))].join('; ');
              return onde ? { tag: x.tag, intensidade: x.intensidade, onde } : { tag: x.tag, intensidade: x.intensidade };
            }),
          },
        ]),
    ),
  };
}
