// Testes da busca da lista e da página de novidades.
import test from 'node:test';
import assert from 'node:assert/strict';
import { combina, generosDaLista, normalizar, resumoDaBusca, textoDeBusca } from '../src/lib/busca.js';
import { dataCurta, separarNovidades } from '../src/lib/novidades.js';
import { lerTitulosDoSite } from '../src/lib/dados.js';

test('normalizar tira acento, maiúscula e pontuação', () => {
  assert.equal(normalizar('  Gêmeos Tuttle: O "Filme"! '), 'gemeos tuttle o filme');
  assert.equal(normalizar(null), '');
});

test('a busca acha pelo título no Brasil e pelo original, sem depender de acento', () => {
  const ficha = { busca: textoDeBusca({ titulo_br: 'Patrulha Canina', titulo_original: 'PAW Patrol' }), generos: ['Animação'], tipo: 'serie' };
  assert.equal(combina(ficha, { texto: 'patrulha' }), true);
  assert.equal(combina(ficha, { texto: 'PAW' }), true);
  assert.equal(combina(ficha, { texto: 'canina patrulha' }), true, 'a ordem das palavras não importa');
  assert.equal(combina(ficha, { texto: 'patrulha gato' }), false, 'todas as palavras precisam aparecer');
  assert.equal(combina(ficha, { texto: '' }), true);
});

test('nome, gênero e tipo valem juntos', () => {
  const ficha = { busca: 'toy story 5', generos: ['Animação', 'Comédia'], tipo: 'filme' };
  assert.equal(combina(ficha, { texto: 'toy', genero: 'Comédia', tipo: 'filme' }), true);
  assert.equal(combina(ficha, { texto: 'toy', genero: 'Musical', tipo: 'filme' }), false);
  assert.equal(combina(ficha, { texto: 'toy', genero: '', tipo: 'serie' }), false);
  assert.equal(combina(ficha, { genero: '', tipo: 'todos' }), true);
});

test('toda ficha publicada é encontrada pelo próprio título', () => {
  for (const t of lerTitulosDoSite()) {
    const ficha = { busca: textoDeBusca(t), generos: t.generos ?? [], tipo: t.tipo };
    assert.equal(combina(ficha, { texto: t.titulo_br }), true, t.titulo_br);
  }
});

test('gêneros saem das fichas, do mais comum para o menos comum', () => {
  const generos = generosDaLista([{ generos: ['Aventura', 'Animação'] }, { generos: ['Animação'] }, {}]);
  assert.deepEqual(generos, [
    { nome: 'Animação', quantos: 2 },
    { nome: 'Aventura', quantos: 1 },
  ]);
});

test('a frase do resultado conta as fichas', () => {
  assert.equal(resumoDaBusca(0, 10), 'Nenhuma ficha encontrada.');
  assert.equal(resumoDaBusca(1, 10), '1 de 10 fichas.');
  assert.equal(resumoDaBusca(3, 10), '3 de 10 fichas.');
});

test('novidades: lançamentos deste ano e do anterior, e as últimas fichas sem repetir', () => {
  const fichas = [
    { id: 'a', titulo_br: 'A', ano: 2026, avaliado_em: '2026-12-01' },
    { id: 'b', titulo_br: 'B', ano: 2025, avaliado_em: '2026-12-17' },
    { id: 'c', titulo_br: 'C', ano: 2018, avaliado_em: '2026-12-17' },
    { id: 'd', titulo_br: 'D', ano: 2004, avaliado_em: '2026-11-02' },
    { id: 'e', titulo_br: 'E', ano: 2024, avaliado_em: '2026-12-10' },
  ];
  const { lancamentos, recentes } = separarNovidades(fichas, 2026, 2);
  assert.deepEqual(lancamentos.map((t) => t.id), ['a', 'b']);
  assert.deepEqual(recentes.map((t) => t.id), ['c', 'e'], 'mais recentes primeiro, no limite pedido');
  assert.deepEqual(separarNovidades(fichas, 2030).lancamentos, []);
});

test('data curta no formato brasileiro', () => {
  assert.equal(dataCurta('2026-12-17'), '17/12/2026');
  assert.equal(dataCurta('ontem'), '');
});
