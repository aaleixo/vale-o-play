// Preenche `tmdb_id` e `tmdb_poster` nas fichas de títulos reais, usando a API do TMDB.
// Roda pelo GitHub Actions (workflow "Buscar pôsteres no TMDB"), com a chave guardada
// nos secrets do repositório. Também roda na sua máquina:
//
//   TMDB_TOKEN=... node scripts/posteres-tmdb.mjs            só preenche o que falta
//   TMDB_TOKEN=... node scripts/posteres-tmdb.mjs --refazer  troca também os pôsteres que já existem
//
// TMDB_TOKEN é o "Token de leitura da API" (API Read Access Token) da conta no TMDB.
// Nunca grave a chave em arquivo do repositório.
//
// Regras:
// - Fichas de exemplo (títulos fictícios) ficam de fora.
// - Sem `tmdb_id`, o script procura pelo nome e pelo ano. Só grava quando acha exatamente
//   uma obra com o mesmo ano e o mesmo nome; na dúvida, lista os candidatos e não mexe na ficha.
// - O pôster é o principal do TMDB em português do Brasil; sem ele, o principal da obra.
// - Só o caminho da imagem vai para a ficha. Nenhum arquivo de imagem é baixado.
import fs from 'node:fs';
import path from 'node:path';
import { lerTitulos } from '../src/lib/dados.js';
import { escolherCandidato, gravarCampos, resumirResultado } from '../src/lib/tmdb-busca.js';

const API = 'https://api.themoviedb.org/3';
const TOKEN = process.env.TMDB_TOKEN;
const REFAZER = process.argv.includes('--refazer');
const PASTA = path.join(process.cwd(), 'guia', 'titulos');

if (!TOKEN) {
  console.error('Falta a variável TMDB_TOKEN (token de leitura da API do TMDB).');
  process.exit(1);
}

async function tmdb(caminho, params = {}) {
  const url = new URL(API + caminho);
  for (const [k, v] of Object.entries(params)) if (v != null) url.searchParams.set(k, v);
  const resp = await fetch(url, { headers: { Authorization: `Bearer ${TOKEN}`, Accept: 'application/json' } });
  if (!resp.ok) throw new Error(`TMDB respondeu ${resp.status} em ${caminho}`);
  return resp.json();
}

const tipoTmdb = (ficha) => (ficha.tipo === 'filme' ? 'movie' : 'tv');

async function buscar(ficha) {
  const tipo = tipoTmdb(ficha);
  const filtroAno = tipo === 'movie' ? { year: ficha.ano } : { first_air_date_year: ficha.ano };
  const vistos = [];
  for (const nome of new Set([ficha.titulo_original, ficha.titulo_br])) {
    const r = await tmdb(`/search/${tipo}`, { query: nome, language: 'pt-BR', include_adult: 'false', ...filtroAno });
    vistos.push(...r.results);
    const id = escolherCandidato(ficha, vistos);
    if (id) return { id };
  }
  // Sem filtro de ano, só para mostrar os candidatos no relatório.
  const r = await tmdb(`/search/${tipo}`, { query: ficha.titulo_original, language: 'pt-BR' });
  const unicos = new Map([...vistos, ...r.results].map((x) => [x.id, x]));
  return { id: null, candidatos: [...unicos.values()].slice(0, 5).map(resumirResultado) };
}

const linhas = [];
const anotar = (texto) => {
  console.log(texto);
  linhas.push(texto);
};

let mudou = 0;
for (const ficha of lerTitulos()) {
  if (ficha.exemplo) continue;
  if (ficha.tmdb_poster && !REFAZER) {
    anotar(`- ${ficha.titulo_br}: já tem pôster, nada a fazer`);
    continue;
  }

  let id = ficha.tmdb_id;
  if (!id) {
    const achado = await buscar(ficha);
    if (!achado.id) {
      const lista = achado.candidatos.map((c) => `${c.nomes[0]} (${c.ano ?? 's/ano'}, id ${c.id})`).join('; ');
      anotar(`- ⚠️ ${ficha.titulo_br}: não achei com segurança. Candidatos: ${lista || 'nenhum'}. Preencha tmdb_id à mão.`);
      continue;
    }
    id = achado.id;
  }

  const tipo = tipoTmdb(ficha);
  const detalhe = await tmdb(`/${tipo}/${id}`, { language: 'pt-BR' });
  const ano = Number(String(detalhe.release_date ?? detalhe.first_air_date ?? '').slice(0, 4)) || null;
  const nome = detalhe.title ?? detalhe.name;
  if (ano !== ficha.ano) {
    anotar(`- ⚠️ ${ficha.titulo_br}: o tmdb_id ${id} é "${nome}" (${ano ?? 's/ano'}), ano diferente da ficha. Confira antes de usar.`);
    continue;
  }
  const arquivo = path.join(PASTA, ficha._arquivo);
  const antes = fs.readFileSync(arquivo, 'utf8');
  const depois = gravarCampos(antes, { tmdb_id: id, tmdb_poster: detalhe.poster_path ?? null });
  if (depois !== antes) {
    fs.writeFileSync(arquivo, depois);
    mudou++;
  }
  const pagina = `https://www.themoviedb.org/${tipo}/${id}`;
  anotar(
    detalhe.poster_path
      ? `- ${ficha.titulo_br}: "${nome}" (${ano}), ${pagina} · pôster https://image.tmdb.org/t/p/w342${detalhe.poster_path}`
      : `- ${ficha.titulo_br}: "${nome}" (${ano}), ${pagina} · sem pôster no TMDB, fica o cartaz gerado`,
  );
}

anotar(`\n${mudou} ficha(s) alterada(s).`);
if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Pôsteres do TMDB\n\n${linhas.join('\n')}\n`);
}
fs.writeFileSync(path.join(process.cwd(), '.posteres-tmdb.md'), linhas.join('\n') + '\n');
