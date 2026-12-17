// Testes do quiz: poucas respostas viram uma régua completa e válida.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AJUSTES, BLOQUEAVEIS, montarRegua, resumir } from '../src/lib/quiz.js';
import { sanitizarRegua } from '../src/lib/regua.js';
import { dadosParaCliente } from '../src/lib/dados.js';
import { PERFIL_PADRAO } from '../src/lib/nota.js';

const D = dadosParaCliente();
const montar = (respostas) => montarRegua(respostas, D.perfis, D.tags, PERFIL_PADRAO);

test('as perguntas apontam para categorias e tags que existem', () => {
  const categorias = new Set(Object.values(D.tags).map((t) => t.cat));
  for (const a of AJUSTES) assert.ok(categorias.has(a.id), `categoria ${a.id}`);
  for (const tag of BLOQUEAVEIS) assert.equal(D.tags[tag]?.pol, 'preocupacao', `tag ${tag}`);
});

test('tudo equilibrado devolve o perfil da idade sem mudanças', () => {
  for (const [id, perfil] of Object.entries(D.perfis)) {
    const r = montar({ base: id, ajustes: {}, bloqueios: perfil.bloqueios });
    assert.equal(r.base, id);
    assert.equal(r.k, perfil.k);
    assert.deepEqual(r.pesos, perfil.pesos);
    assert.deepEqual(r.bonus, perfil.bonus);
    assert.deepEqual([...r.bloqueios].sort(), [...perfil.bloqueios].sort());
  }
});

test('mais rigoroso sobe um ponto na categoria inteira, sem passar de 3', () => {
  const base = D.perfis.adolescente;
  const r = montar({ base: 'adolescente', ajustes: { linguagem: 1 }, bloqueios: [] });
  for (const [tag, meta] of Object.entries(D.tags)) {
    if (meta.pol !== 'preocupacao') continue;
    const antes = base.pesos[tag] ?? 0;
    assert.equal(r.pesos[tag] ?? 0, meta.cat === 'linguagem' ? Math.min(3, antes + 1) : antes, tag);
  }
});

test('mais tranquilo desce um ponto, sem ficar abaixo de 0', () => {
  const r = montar({ base: 'adulto', ajustes: { substancias: -1, violencia_medo: -1 }, bloqueios: [] });
  for (const peso of Object.values(r.pesos)) assert.ok(peso >= 0 && peso <= 3);
  assert.equal(r.pesos.drogas, 0);
});

test('bloqueio retirado passa a pesar muito, em vez de não contar', () => {
  const r = montar({ base: 'crianca', ajustes: {}, bloqueios: [] });
  assert.deepEqual(r.bloqueios, []);
  assert.equal(r.pesos.nudez, 3);
  assert.equal(r.pesos.beijo_mesmo_sexo, 3);
});

test('só aceita bloqueios da lista do quiz e base existente', () => {
  const r = montar({ base: '__proto__', ajustes: { inventada: 1, linguagem: 'abc' }, bloqueios: ['nudez', 'honestidade', 'inventada', 'armas'] });
  assert.equal(r.base, PERFIL_PADRAO);
  assert.deepEqual(r.bloqueios, ['nudez']);
  assert.deepEqual(r.pesos.palavroes, D.perfis[PERFIL_PADRAO].pesos.palavroes);
});

test('toda régua do quiz passa pela validação da régua salva', () => {
  for (const base of Object.keys(D.perfis)) {
    for (const delta of [-1, 0, 1]) {
      const ajustes = Object.fromEntries(AJUSTES.map((a) => [a.id, delta]));
      const r = montar({ base, ajustes, bloqueios: BLOQUEAVEIS });
      assert.deepEqual(sanitizarRegua(r, D.tags, Object.keys(D.perfis), PERFIL_PADRAO), r);
    }
  }
});

test('o resumo diz a base, os ajustes e os bloqueios', () => {
  const respostas = { base: 'crianca', ajustes: { linguagem: 1, substancias: -1 }, bloqueios: ['nudez'] };
  const linhas = resumir(respostas, montar(respostas), 'Criança', (t) => D.tags[t].nome);
  assert.deepEqual(linhas, ['Ponto de partida: Criança.', 'Mais rigoroso em: Palavrões e xingamentos.', 'Mais tranquilo em: Álcool, fumo e drogas.', 'Bloqueios: Nudez.']);
});
