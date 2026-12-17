// Confere os dados reais da pasta guia/ contra a conta: toda ficha tem nota válida em todo perfil.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lerTaxonomia, lerPerfis, lerTitulos, dadosParaCliente } from '../src/lib/dados.js';
import { calcular, veredicto, PERFIL_PADRAO } from '../src/lib/nota.js';

const tax = lerTaxonomia();
const perfis = lerPerfis();
const titulos = lerTitulos();

test('o perfil padrão existe', () => {
  assert.ok(perfis.some((p) => p.id === PERFIL_PADRAO));
});

test('toda ficha recebe nota inteira de 0 a 100 e um veredicto em todo perfil', () => {
  for (const t of titulos) {
    for (const p of perfis) {
      const r = calcular(t, p);
      assert.ok(Number.isInteger(r.nota) && r.nota >= 0 && r.nota <= 100, `${t.id} × ${p.id}: nota ${r.nota}`);
      assert.ok(veredicto(r, tax.veredictos).nome, `${t.id} × ${p.id}: sem veredicto`);
    }
  }
});

test('as faixas de veredicto cobrem de 0 a 100', () => {
  assert.equal(Math.min(...tax.veredictos.map((v) => v.minimo)), 0);
});

test('o pacote enviado ao navegador não leva dados de quem avaliou', () => {
  const texto = JSON.stringify(dadosParaCliente());
  assert.ok(!texto.includes('avaliado_por'));
  assert.ok(!texto.includes('evidencias'));
});

// ---- Fichas compiladas e o que o site publica
import { lerTitulosDoSite, situacaoDoSite } from '../src/lib/dados.js';
import { nomeDaFonte, linkSeguro, classindCurta, classindLonga } from '../src/lib/ficha.js';

test('ficha compilada tem fontes, e toda evidência aponta uma delas', () => {
  for (const t of titulos.filter((x) => x.status === 'compilado')) {
    assert.ok(t.fontes?.length > 0, `${t.id}: sem fontes`);
    assert.equal(t.qualidade, undefined, `${t.id}: compilada não leva estrelas`);
    for (const item of t.tags) {
      for (const ev of item.evidencias) assert.ok(t.fontes.includes(ev.fonte), `${t.id} × ${item.tag}: fonte fora da lista`);
    }
  }
});

test('ficha sem tags fica sem nota, em vez de ganhar 100', () => {
  for (const t of titulos) assert.equal(t.tags.length === 0, Boolean(t.nota_pendente), t.id);
  const noNavegador = Object.keys(dadosParaCliente().titulos);
  for (const t of titulos.filter((x) => x.nota_pendente)) assert.ok(!noNavegador.includes(t.id), `${t.id} foi para a conta`);
});

test('com fichas reais, as de exemplo saem do site', () => {
  const publicadas = lerTitulosDoSite();
  const s = situacaoDoSite();
  if (titulos.some((t) => !t.exemplo)) {
    assert.ok(publicadas.every((t) => !t.exemplo));
    assert.equal(s.soExemplos, false);
  }
  assert.equal(s.total, publicadas.length);
});

test('rótulos de fonte e de classificação', () => {
  assert.equal(nomeDaFonte('https://www.commonsensemedia.org/tv-reviews/bluey'), 'Common Sense Media');
  assert.equal(nomeDaFonte('https://exemplo.org/x'), 'exemplo.org');
  assert.equal(nomeDaFonte('nada'), '');
  assert.equal(linkSeguro('javascript:alert(1)'), null);
  assert.equal(linkSeguro('http://sem-https.org'), null);
  assert.equal(classindCurta('a confirmar'), null);
  assert.equal(classindCurta('L'), 'Classificação livre');
  assert.equal(classindCurta('6'), 'Classificação 6 anos');
  assert.equal(classindLonga('L'), 'Livre');
  assert.equal(classindLonga('10'), 'Não recomendado para menores de 10 anos');
});
