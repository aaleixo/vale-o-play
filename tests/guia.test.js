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
