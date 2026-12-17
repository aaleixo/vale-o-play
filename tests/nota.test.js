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

test('exemplo do guia de decisões: A Aventura de Lila no perfil Criança dá 92', () => {
  const lila = titulo(
    ['cenas_assustadoras', 2],
    ['desobediencia_sem_consequencia', 1],
    ['humor_escatologico', 2],
    ['familia_unida', 3],
    ['perdao_e_reconciliacao', 2],
  );
  const crianca = perfil({
    k: 2,
    pesos: { desobediencia_sem_consequencia: 3, cenas_assustadoras: 2, humor_escatologico: 1 },
    bonus: { familia_unida: 2, perdao_e_reconciliacao: 2 },
    bloqueios: ['beijo_mesmo_sexo', 'nudez'],
  });
  const r = calcular(lila, crianca);
  assert.equal(r.pontos, 9); // 2×2 + 3×1 + 1×2
  assert.equal(r.bonusTotal, 10); // 2×3 + 2×2
  assert.equal(r.nota, 92); // 100 − 2×9 + 10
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
  assert.deepEqual(chips.map((c) => [c.tipo, c.texto]), [['bloqueio', 'Bloqueio: nudez'], ['preocupacao', 'palavroes'], ['positivo', 'honestidade']]);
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

test('a conta fala em rigor, não em k solto', () => {
  const r = calcular(titulo(['palavroes', 2]), perfil({ pesos: { palavroes: 2 } }));
  const detalhe = linhasDaConta(r, (id) => id).linhas[1].detalhe;
  assert.equal(detalhe, 'intensidade 2 × peso 2 × rigor 3');
});

test('resumo da conta: o que mais tirou pontos, ou o motivo do bloqueio', async () => {
  const { resumoDaConta, motivoDoBloqueio } = await import('../src/lib/nota.js');
  const nome = (id) => id;
  const r = calcular(titulo(['palavroes', 2], ['insultos', 1], ['alcool', 1]), perfil({ pesos: { palavroes: 2, insultos: 1, alcool: 3 } }));
  assert.equal(resumoDaConta(r, nome), 'O que mais tirou pontos: palavroes (−12) e alcool (−9).');
  assert.equal(motivoDoBloqueio(r, nome), '');
  const limpo = calcular(titulo(['honestidade', 2]), perfil({ bonus: { honestidade: 1 } }));
  assert.equal(resumoDaConta(limpo, nome), 'Nada nesta ficha tira pontos neste perfil.');
  const fora = calcular(titulo(['nudez', 1], ['drogas', 1]), perfil({ bloqueios: ['nudez', 'drogas'] }));
  // A frase diz de quem é a regra: do padrão do site para a idade, ou da régua da pessoa.
  const crianca = { id: 'crianca', nome: 'Criança' };
  const minha = { id: 'minha', nome: 'Minha régua' };
  assert.equal(resumoDaConta(fora, nome, crianca), 'Fora do perfil. O padrão do perfil Criança bloqueia: nudez e drogas.');
  assert.equal(motivoDoBloqueio(fora, nome, crianca), 'O padrão do perfil Criança bloqueia: nudez e drogas. Sem o bloqueio, a nota seria 100.');
  assert.equal(
    motivoDoBloqueio(fora, nome, minha, (tag) => (tag === 'nudez' ? 'T5 · E22' : '')),
    'Sua régua bloqueia: nudez (T5 · E22) e drogas. Sem o bloqueio, a nota seria 100.',
  );
});

test('mudanças entre duas pinturas: só o que mudou, e só rótulo válido', async () => {
  const { mudancas, motivoDaNota } = await import('../src/lib/nota.js');
  assert.deepEqual(mudancas({ a: '62', b: '74', c: 'fora do perfil' }, { a: '56', b: '74', c: '42', d: '10' }), { a: '62', c: 'fora do perfil' });
  assert.deepEqual(mudancas(null, { a: '56' }), {});
  // O que vem do sessionStorage é dado não confiável: texto fora do formato é ignorado.
  assert.deepEqual(mudancas({ a: '<b>62</b>', b: 62, c: '1000' }, { a: '56', b: '56', c: '56' }), {});
  const fora = calcular(titulo(['nudez', 1]), perfil({ bloqueios: ['nudez'] }));
  assert.equal(motivoDaNota(fora, (id) => id), '');
});
