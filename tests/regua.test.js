// Testes da régua personalizada: o que vem do navegador é tratado como não confiável.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizarRegua, resolverPerfil } from '../src/lib/regua.js';

const TAGS = {
  palavroes: { pol: 'preocupacao' },
  nudez: { pol: 'preocupacao' },
  honestidade: { pol: 'positivo' },
};
const PERFIS = ['crianca', 'adulto'];
const limpar = (bruto) => sanitizarRegua(bruto, TAGS, PERFIS, 'crianca');

test('régua válida passa inteira', () => {
  const regua = { base: 'adulto', k: 4, pesos: { palavroes: 2 }, bonus: { honestidade: 3 }, bloqueios: ['nudez'] };
  assert.deepEqual(limpar(regua), regua);
});

test('dado que não é régua vira null', () => {
  for (const ruim of [null, undefined, 'texto', 42, [], {}, { pesos: 'x' }, { pesos: [] }]) {
    assert.equal(limpar(ruim), null);
  }
});

test('descarta tags desconhecidas, valores fora de 0 a 3 e polaridade trocada', () => {
  const r = limpar({
    pesos: { palavroes: 9, nudez: 1.5, inventada: 2, honestidade: 2 },
    bonus: { honestidade: -1, palavroes: 1 },
    bloqueios: ['nudez', 'nudez', 'honestidade', 'inventada', 7],
  });
  assert.deepEqual(r.pesos, {});
  assert.deepEqual(r.bonus, {});
  assert.deepEqual(r.bloqueios, ['nudez']);
});

test('k e base inválidos voltam ao padrão', () => {
  for (const k of [0, 7, 2.5, 'abc', null, Infinity]) assert.equal(limpar({ pesos: {}, k }).k, 2);
  assert.equal(limpar({ pesos: {}, k: '4' }).k, 4);
  assert.equal(limpar({ pesos: {}, base: 'nao-existe' }).base, 'crianca');
});

test('chaves do protótipo não entram como tags', () => {
  const bruto = JSON.parse('{"pesos":{"__proto__":3,"constructor":2,"toString":1,"palavroes":1},"bloqueios":["__proto__","constructor"]}');
  const r = limpar(bruto);
  assert.deepEqual(Object.keys(r.pesos), ['palavroes']);
  assert.deepEqual(r.bloqueios, []);
});

test('perfil salvo inexistente ou malicioso cai no padrão', () => {
  const perfis = { crianca: { id: 'crianca' }, adulto: { id: 'adulto' } };
  const minha = { id: 'minha' };
  assert.equal(resolverPerfil('adulto', perfis, null, 'crianca').id, 'adulto');
  assert.equal(resolverPerfil('minha', perfis, minha, 'crianca').id, 'minha');
  assert.equal(resolverPerfil('minha', perfis, null, 'crianca').id, 'crianca');
  for (const ruim of ['__proto__', 'constructor', 'toString', '', null, undefined, 5]) {
    assert.equal(resolverPerfil(ruim, perfis, null, 'crianca').id, 'crianca');
  }
});
