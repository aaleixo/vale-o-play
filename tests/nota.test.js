// Testes da conta da nota. Rodar com: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { calcular, veredicto, compararParaVitrine, destaques, linhasDaConta, deslocamento } from '../src/lib/nota.js';

const VEREDICTOS = [
  { id: 'vale', minimo: 80, nome: 'Vale o play' },
  { id: 'ressalvas', minimo: 60, nome: 'Vale, com ressalvas' },
  { id: 'pense', minimo: 40, nome: 'Pense duas vezes' },
  { id: 'pular', minimo: 0, nome: 'Melhor pular' },
];

const perfil = (extra = {}) => ({ k: 3, pesos: {}, bonus: {}, bloqueios: [], ...extra });
const titulo = (...tags) => ({ tags: tags.map(([tag, intensidade]) => ({ tag, intensidade })) });

test('título sem tags começa em 100', () => {
  assert.equal(calcular(titulo(), perfil()).nota, 100);
});

test('exemplo do guia de decisões: A Aventura de Lila no perfil Criança dá 83', () => {
  const lila = titulo(
    ['cenas_assustadoras', 2],
    ['desobediencia_sem_consequencia', 1],
    ['humor_escatologico', 2],
    ['familia_unida', 3],
    ['perdao_e_reconciliacao', 2],
  );
  const crianca = perfil({
    pesos: { desobediencia_sem_consequencia: 3, cenas_assustadoras: 2, humor_escatologico: 1 },
    bonus: { familia_unida: 2, perdao_e_reconciliacao: 2 },
    bloqueios: ['beijo_mesmo_sexo', 'nudez'],
  });
  const r = calcular(lila, crianca);
  assert.equal(r.pontos, 9); // 2×2 + 3×1 + 1×2
  assert.equal(r.bonusTotal, 10); // 2×3 + 2×2
  assert.equal(r.nota, 83); // 100 − 3×9 + 10
  assert.equal(r.bloqueado, false);
});

test('k multiplica só as preocupações', () => {
  const t = titulo(['palavroes', 2], ['honestidade', 2]);
  const p = { pesos: { palavroes: 3 }, bonus: { honestidade: 1 } };
  assert.equal(calcular(t, perfil({ ...p, k: 1 })).nota, 96); // 100 − 6 + 2
  assert.equal(calcular(t, perfil({ ...p, k: 5 })).nota, 72); // 100 − 30 + 2
});

test('a nota fica entre 0 e 100, e a soma bruta é preservada', () => {
  const alto = calcular(titulo(['familia_unida', 3]), perfil({ bonus: { familia_unida: 3 } }));
  assert.equal(alto.nota, 100);
  assert.equal(alto.bruta, 109);
  const baixo = calcular(titulo(['violencia_fisica', 3], ['palavroes', 3], ['drogas', 3], ['nudez', 3]), perfil({ k: 6, pesos: { violencia_fisica: 3, palavroes: 3, drogas: 3, nudez: 3 } }));
  assert.equal(baixo.nota, 0);
  assert.ok(baixo.bruta < 0);
});

test('tag bloqueada tira o título do perfil e não entra na soma', () => {
  const r = calcular(titulo(['nudez', 1], ['palavroes', 1]), perfil({ pesos: { nudez: 3, palavroes: 1 }, bloqueios: ['nudez'] }));
  assert.equal(r.bloqueado, true);
  assert.deepEqual(r.bloqueadas, ['nudez']);
  assert.equal(r.nota, 97); // só palavrões: 100 − 3×1
});

test('tag sem peso, com peso zero ou com intensidade zero não muda a nota', () => {
  const r = calcular(titulo(['magia_bruxaria', 3], ['alcool', 2], ['fumo', 0]), perfil({ pesos: { alcool: 0, fumo: 3 } }));
  assert.equal(r.nota, 100);
  assert.equal(r.itens.length, 0);
});

test('bloqueio com intensidade zero não bloqueia', () => {
  assert.equal(calcular(titulo(['nudez', 0]), perfil({ bloqueios: ['nudez'] })).bloqueado, false);
});

test('veredicto respeita as fronteiras das faixas', () => {
  const de = (nota) => veredicto({ nota, bloqueado: false }, VEREDICTOS).id;
  assert.deepEqual([100, 80, 79, 60, 59, 40, 39, 0].map(de), ['vale', 'vale', 'ressalvas', 'ressalvas', 'pense', 'pense', 'pular', 'pular']);
  assert.equal(veredicto({ nota: 95, bloqueado: true }, VEREDICTOS).id, 'fora');
});

test('vitrine: maior nota primeiro, fora do perfil por último', () => {
  const lista = [
    { id: 'a', nota: 50, bloqueado: false },
    { id: 'b', nota: 99, bloqueado: true },
    { id: 'c', nota: 90, bloqueado: false },
  ];
  assert.deepEqual(lista.sort(compararParaVitrine).map((x) => x.id), ['c', 'a', 'b']);
});

test('destaques mostram bloqueios primeiro e depois o que mais pesa', () => {
  const r = calcular(
    titulo(['nudez', 1], ['palavroes', 3], ['insultos', 1], ['honestidade', 3], ['alcool', 1]),
    perfil({ pesos: { palavroes: 3, insultos: 1, alcool: 1 }, bonus: { honestidade: 2 }, bloqueios: ['nudez'] }),
  );
  const chips = destaques(r, (id) => id, 3);
  assert.deepEqual(chips.map((c) => [c.tipo, c.texto]), [['bloqueio', 'nudez'], ['preocupacao', 'palavroes'], ['positivo', 'honestidade']]);
});

test('a conta explica bloqueio e teto de 100', () => {
  const bloqueado = calcular(titulo(['nudez', 2]), perfil({ bloqueios: ['nudez'] }));
  assert.match(linhasDaConta(bloqueado, (id) => id).obs, /Sem o bloqueio/);
  const teto = calcular(titulo(['familia_unida', 3]), perfil({ bonus: { familia_unida: 2 } }));
  const conta = linhasDaConta(teto, (id) => id);
  assert.match(conta.obs, /para em 100/);
  assert.equal(conta.linhas[0].valor, '100');
  assert.equal(conta.linhas[1].valor, '+6');
});

test('mostrador: arco cheio em 100 e vazio em 0', () => {
  assert.equal(deslocamento(100), 0);
  assert.equal(deslocamento(0), 226.19);
});
