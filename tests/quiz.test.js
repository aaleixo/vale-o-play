// Testes do quiz: poucas respostas viram uma régua completa e válida.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AJUSTES, BLOQUEAVEIS, idadesValidas, listar, montarRegua, reguasPorIdade, resumir, sanitizarFamilia } from '../src/lib/quiz.js';
import { calcular } from '../src/lib/nota.js';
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

test('idades marcadas: sem repetição, só perfis que existem, da mais nova para a mais velha', () => {
  assert.deepEqual(idadesValidas(['adolescente', 'crianca-pequena', 'adolescente', 'inventado', 7], D.perfis), ['crianca-pequena', 'adolescente']);
  assert.deepEqual(idadesValidas('crianca', D.perfis), []);
  assert.deepEqual(idadesValidas(['__proto__', 'constructor'], D.perfis), []);
});

test('com várias idades, a régua parte da mais nova', () => {
  const r = montar({ bases: ['adolescente', 'crianca-pequena'], ajustes: {}, bloqueios: D.perfis['crianca-pequena'].bloqueios });
  assert.equal(r.base, 'crianca-pequena');
  assert.deepEqual(r.pesos, D.perfis['crianca-pequena'].pesos);
  // Sem idade válida em `bases`, vale `base`; sem nenhuma das duas, o padrão.
  assert.equal(montar({ bases: ['inventado'], base: 'adulto' }).base, 'adulto');
  assert.equal(montar({ bases: [] }).base, PERFIL_PADRAO);
});

test('respostas salvas do quiz são limpas antes de usar', () => {
  assert.equal(sanitizarFamilia(null, D.perfis, D.tags), null);
  assert.equal(sanitizarFamilia({ idades: ['inventado'] }, D.perfis, D.tags), null);
  const f = sanitizarFamilia(
    { idades: ['crianca', 'crianca-pequena'], ajustes: { linguagem: 5, inventada: 1, substancias: '-1' }, bloqueios: ['nudez', 'coragem_e_sacrificio', 'x'] },
    D.perfis,
    D.tags,
  );
  assert.deepEqual(f.idades, ['crianca-pequena', 'crianca']);
  assert.equal(f.ajustes.linguagem, 1);
  assert.equal(f.ajustes.substancias, -1);
  assert.equal(Object.hasOwn(f.ajustes, 'inventada'), false);
  assert.deepEqual(f.bloqueios, ['nudez']);
});

test('nota por idade: uma régua para cada idade, com os mesmos ajustes e bloqueios', () => {
  const familia = sanitizarFamilia({ idades: ['adolescente', 'crianca'], ajustes: { linguagem: 1 }, bloqueios: ['nudez'] }, D.perfis, D.tags);
  const salva = { id: 'minha', nome: 'Minha régua', ...montar({ bases: familia.idades, ajustes: familia.ajustes, bloqueios: familia.bloqueios }) };
  const reguas = reguasPorIdade(familia, D.perfis, D.tags, PERFIL_PADRAO, salva);
  assert.deepEqual(reguas.map((r) => r.id), ['crianca', 'adolescente']);
  assert.equal(reguas[0].regua, salva, 'a idade de base usa a régua salva');
  assert.equal(reguas[1].regua.base, 'adolescente');
  assert.deepEqual(reguas[1].regua.bloqueios, ['nudez'], 'o bloqueio da família vale para todas as idades');
  assert.equal(reguas[1].regua.pesos.palavroes, Math.min(3, D.perfis.adolescente.pesos.palavroes + 1));
  // A régua de cada idade serve para calcular a nota de um título.
  for (const { regua } of reguas) assert.equal(typeof calcular(Object.values(D.titulos)[0], regua).nota, 'number');
});

test('o resumo com várias idades diz quais são e qual vale na lista', () => {
  const respostas = { bases: ['crianca-pequena', 'crianca'], ajustes: {}, bloqueios: [] };
  const linhas = resumir(respostas, montar(respostas), 'Criança pequena', (id) => id, ['Criança pequena', 'Criança']);
  assert.match(linhas[0], /^Idades: Criança pequena e Criança\. A lista usa a régua de Criança pequena/);
  assert.equal(listar(['A', 'B', 'C']), 'A, B e C');
  assert.equal(listar(['A']), 'A');
});
