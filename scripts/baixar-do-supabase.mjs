// Baixa taxonomia, perfis e fichas do Supabase e grava em guia/ como YAML,
// antes da validação e do build. O Supabase é a fonte das fichas desde 20/12/2026.
//
// Usa só a URL do projeto e a chave pública (publishable), lidas das variáveis
// PUBLIC_SUPABASE_URL e PUBLIC_SUPABASE_PUBLISHABLE_KEY. A chave de serviço nunca entra aqui.
// Sem as variáveis, não faz nada e o site usa os YAML que já estão no repositório.
// O público só enxerga fichas reais fora do status `novo` (regras de acesso do banco).
import fs from 'node:fs';
import path from 'node:path';
import { dump } from 'js-yaml';

const RAIZ = path.join(process.cwd(), 'guia');

const CAMPOS = [
  'id', 'titulo_br', 'titulo_original', 'tipo', 'ano', 'wikidata_id', 'tmdb_id', 'tmdb_poster', 'sinopse',
  'direcao', 'criacao', 'elenco', 'generos', 'pais', 'duracao_min', 'temporadas', 'classind', 'escopo',
  'avaliado_por', 'avaliado_em', 'status',
];

const semVazio = (v) => v !== null && v !== undefined && !(Array.isArray(v) && v.length === 0);

/** Converte uma linha de `obras` (com fontes e tags embutidas) no formato de ficha do schema. */
export function montarFicha(linha) {
  const ficha = {};
  for (const c of CAMPOS) if (semVazio(linha[c])) ficha[c] = linha[c];
  if (linha.qualidade_nota != null) ficha.qualidade = { nota: linha.qualidade_nota, resumo: linha.qualidade_resumo };
  ficha.tags = [...(linha.obra_tags ?? [])]
    .sort((a, b) => a.tag_id.localeCompare(b.tag_id))
    .map((t) => ({
      tag: t.tag_id,
      intensidade: t.intensidade,
      evidencias: [...(t.evidencias ?? [])]
        .sort((a, b) => a.id - b.id)
        .map((e) => {
          const ev = { onde: e.onde, descricao: e.descricao };
          if (e.fonte_url) ev.fonte = e.fonte_url;
          return ev;
        }),
    }));
  if (semVazio(linha.conversa)) ficha.conversa = linha.conversa;
  const fontes = (linha.fontes ?? []).map((f) => f.url).sort();
  if (fontes.length) ficha.fontes = fontes;
  if (linha.nota_pendente) ficha.nota_pendente = true;
  return ficha;
}

/** Monta perfis no formato dos YAML de guia/perfis/. */
export function montarPerfil(perfil, linhas) {
  const doPerfil = linhas.filter((l) => l.perfil_id === perfil.id).sort((a, b) => a.tag_id.localeCompare(b.tag_id));
  return {
    id: perfil.id,
    nome: perfil.nome,
    publico: perfil.publico,
    ordem: perfil.ordem,
    k: perfil.k,
    pesos: Object.fromEntries(doPerfil.filter((l) => l.peso != null).map((l) => [l.tag_id, l.peso])),
    bonus: Object.fromEntries(doPerfil.filter((l) => l.bonus != null).map((l) => [l.tag_id, l.bonus])),
    bloqueios: doPerfil.filter((l) => l.bloqueada).map((l) => l.tag_id),
  };
}

/** Monta taxonomia.yaml a partir das tabelas escala, veredictos, categorias e tags. */
export function montarTaxonomia({ escala, veredictos, categorias, tags }) {
  return {
    escala: [...escala].sort((a, b) => a.valor - b.valor),
    veredictos: [...veredictos].sort((a, b) => b.minimo - a.minimo),
    categorias: [...categorias]
      .sort((a, b) => a.ordem - b.ordem)
      .map((c) => ({
        id: c.id,
        nome: c.nome,
        tags: tags
          .filter((t) => t.categoria === c.id)
          .map((t) => ({ id: t.id, nome: t.nome, polaridade: t.polaridade, definicao: t.definicao })),
      })),
  };
}

async function buscar(base, chave, caminho) {
  const r = await fetch(`${base}/rest/v1/${caminho}`, { headers: { apikey: chave, Accept: 'application/json' } });
  if (!r.ok) throw new Error(`Supabase respondeu ${r.status} em ${caminho.split('?')[0]}: ${await r.text()}`);
  return r.json();
}

const gravar = (arquivo, cabecalho, dados) =>
  fs.writeFileSync(arquivo, `${cabecalho}\n${dump(dados, { lineWidth: -1, noRefs: true })}`);

export async function main() {
  const base = process.env.PUBLIC_SUPABASE_URL?.replace(/\/+$/, '');
  const chave = process.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!base || !chave) {
    console.log('Supabase não configurado: usando os YAML do repositório.');
    return;
  }

  const [escala, veredictos, categorias, tags, perfis, perfilTags, obras] = await Promise.all([
    buscar(base, chave, 'escala?select=*'),
    buscar(base, chave, 'veredictos?select=*'),
    buscar(base, chave, 'categorias?select=*'),
    buscar(base, chave, 'tags?select=*&order=id'),
    buscar(base, chave, 'perfis?select=*'),
    buscar(base, chave, 'perfil_tags?select=*'),
    buscar(
      base,
      chave,
      'obras?select=*,fontes(url),obra_tags(tag_id,intensidade,evidencias(id,onde,descricao,fonte_url))&order=id',
    ),
  ]);
  if (obras.length === 0) throw new Error('O Supabase não devolveu nenhuma ficha. Build interrompido para não publicar o site vazio.');

  gravar(
    path.join(RAIZ, 'taxonomia.yaml'),
    '# Gerado a partir do Supabase por scripts/baixar-do-supabase.mjs. Edite no banco, não aqui.',
    montarTaxonomia({ escala, veredictos, categorias, tags }),
  );

  const pastaPerfis = path.join(RAIZ, 'perfis');
  for (const f of fs.readdirSync(pastaPerfis)) if (f.endsWith('.yaml')) fs.rmSync(path.join(pastaPerfis, f));
  for (const p of perfis) {
    gravar(path.join(pastaPerfis, `${p.id}.yaml`), '# Gerado a partir do Supabase.', montarPerfil(p, perfilTags));
  }

  // Tira as fichas reais da pasta e grava as do banco. As fichas de exemplo ficam, para os testes.
  const pastaTitulos = path.join(RAIZ, 'titulos');
  for (const f of fs.readdirSync(pastaTitulos)) {
    if (!f.endsWith('.yaml')) continue;
    const texto = fs.readFileSync(path.join(pastaTitulos, f), 'utf8');
    if (!/^exemplo:\s*true\s*$/m.test(texto)) fs.rmSync(path.join(pastaTitulos, f));
  }
  for (const o of obras) {
    gravar(path.join(pastaTitulos, `${o.id}.yaml`), '# Gerado a partir do Supabase.', montarFicha(o));
  }
  console.log(`Supabase: ${obras.length} fichas, ${tags.length} tags e ${perfis.length} perfis baixados.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
