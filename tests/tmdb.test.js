// Busca e gravação dos campos do TMDB nas fichas (scripts/posteres-tmdb.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { escolherCandidato, gravarCampos, normalizar } from '../src/lib/tmdb-busca.js';
import { paginaNoTmdb } from '../src/lib/tmdb.js';

const bluey = { titulo_br: 'Bluey', titulo_original: 'Bluey', ano: 2018 };

test('normalizar ignora acento, caixa e pontuação', () => {
  assert.equal(normalizar('Miraculous: As Aventuras de Ladybug!'), normalizar('miraculous as aventuras de ladybug'));
  assert.equal(normalizar('Bento e Totó'), 'bento e toto');
});

test('escolhe a obra com o mesmo nome e o mesmo ano', () => {
  const resultados = [
    { id: 1, name: 'Bluey', original_name: 'Bluey', first_air_date: '1976-01-01' },
    { id: 82728, name: 'Bluey', original_name: 'Bluey', first_air_date: '2018-10-01' },
  ];
  assert.equal(escolherCandidato(bluey, resultados), 82728);
});

test('aceita o nome em português quando o original difere', () => {
  const ficha = { titulo_br: 'Guerreiras do K-Pop', titulo_original: 'KPop Demon Hunters', ano: 2025 };
  const resultados = [{ id: 803796, title: 'Guerreiras do K-Pop', original_title: 'KPop Demon Hunters', release_date: '2025-06-20' }];
  assert.equal(escolherCandidato(ficha, resultados), 803796);
});

test('na dúvida não escolhe nada', () => {
  const dois = [
    { id: 1, name: 'Bluey', first_air_date: '2018-01-01' },
    { id: 2, name: 'Bluey', first_air_date: '2018-05-01' },
  ];
  assert.equal(escolherCandidato(bluey, dois), null);
  assert.equal(escolherCandidato(bluey, [{ id: 3, name: 'Bluey e Amigos', first_air_date: '2018-01-01' }]), null);
  assert.equal(escolherCandidato(bluey, []), null);
});

test('gravarCampos insere depois de ano e troca a linha que já existe', () => {
  const texto = 'id: 2018-bluey\nano: 2018\nsinopse: Algo.\n';
  const uma = gravarCampos(texto, { tmdb_id: 82728, tmdb_poster: '/abc.jpg' });
  assert.equal(uma, 'id: 2018-bluey\nano: 2018\ntmdb_id: 82728\ntmdb_poster: /abc.jpg\nsinopse: Algo.\n');
  const duas = gravarCampos(uma, { tmdb_id: 82728, tmdb_poster: '/xyz.jpg' });
  assert.equal(duas, 'id: 2018-bluey\nano: 2018\ntmdb_id: 82728\ntmdb_poster: /xyz.jpg\nsinopse: Algo.\n');
  assert.equal(gravarCampos(texto, { tmdb_poster: null }), texto);
});

test('link da página no TMDB segue o tipo da obra', () => {
  assert.equal(paginaNoTmdb({ tipo: 'serie', tmdb_id: 82728 }), 'https://www.themoviedb.org/tv/82728');
  assert.equal(paginaNoTmdb({ tipo: 'filme', tmdb_id: 803796 }), 'https://www.themoviedb.org/movie/803796');
  assert.equal(paginaNoTmdb({ tipo: 'filme' }), null);
});
