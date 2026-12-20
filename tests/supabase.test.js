// Confere a conversão das linhas do Supabase para o formato das fichas e dos perfis.
import test from 'node:test';
import assert from 'node:assert/strict';
import { montarFicha, montarPerfil } from '../scripts/baixar-do-supabase.mjs';

test('linha de obras vira ficha compilada no formato do schema', () => {
  const ficha = montarFicha({
    id: '2018-bluey', exemplo: false, titulo_br: 'Bluey', titulo_original: 'Bluey', tipo: 'serie', ano: 2018,
    wikidata_id: null, tmdb_id: 82728, tmdb_poster: null, sinopse: 'Uma família de cães brinca junto.',
    direcao: null, criacao: ['Joe Brumm'], elenco: [], generos: ['Animação'], pais: ['Austrália'],
    duracao_min: 7, temporadas: 3, classind: 'a confirmar', escopo: 'Série como um todo.',
    avaliado_por: 'Compilação', avaliado_em: '2026-12-17', status: 'compilado',
    qualidade_nota: null, qualidade_resumo: null, conversa: null, nota_pendente: false,
    criado_em: '2026-12-20T00:00:00Z', atualizado_em: '2026-12-20T00:00:00Z',
    fontes: [{ url: 'https://b.org' }, { url: 'https://a.org' }],
    obra_tags: [
      { tag_id: 'insultos', intensidade: 1, evidencias: [{ id: 2, onde: 'Geral', descricao: 'Apelidos.', fonte_url: 'https://a.org' }] },
      { tag_id: 'familia_unida', intensidade: 3, evidencias: [{ id: 1, onde: 'Geral', descricao: 'Pais brincam.', fonte_url: 'https://b.org' }] },
    ],
  });
  assert.deepEqual(Object.keys(ficha).slice(0, 3), ['id', 'titulo_br', 'titulo_original']);
  assert.equal(ficha.elenco, undefined, 'lista vazia não vira campo');
  assert.equal(ficha.criado_em, undefined, 'colunas do banco não vão para a ficha');
  assert.equal(ficha.qualidade, undefined);
  assert.equal(ficha.nota_pendente, undefined);
  assert.deepEqual(ficha.fontes, ['https://a.org', 'https://b.org']);
  assert.deepEqual(ficha.tags.map((t) => t.tag), ['familia_unida', 'insultos']);
  assert.deepEqual(ficha.tags[1].evidencias, [{ onde: 'Geral', descricao: 'Apelidos.', fonte: 'https://a.org' }]);
});

test('ficha assistida leva qualidade e evidência sem fonte', () => {
  const ficha = montarFicha({
    id: '2024-x', titulo_br: 'X', titulo_original: 'X', tipo: 'filme', ano: 2024, classind: 'L', escopo: 'Filme inteiro',
    avaliado_por: 'Ale', avaliado_em: '2026-12-20', status: 'assistido', qualidade_nota: 4, qualidade_resumo: 'Bom.',
    nota_pendente: false, fontes: [],
    obra_tags: [{ tag_id: 'honestidade', intensidade: 2, evidencias: [{ id: 1, onde: '00:12', descricao: 'Conta a verdade.', fonte_url: null }] }],
  });
  assert.deepEqual(ficha.qualidade, { nota: 4, resumo: 'Bom.' });
  assert.equal(ficha.fontes, undefined);
  assert.deepEqual(ficha.tags[0].evidencias[0], { onde: '00:12', descricao: 'Conta a verdade.' });
});

test('perfil junta pesos, bônus e bloqueios das linhas de perfil_tags', () => {
  const perfil = montarPerfil({ id: 'crianca', nome: 'Criança', publico: '7 a 11 anos', ordem: 2, k: 2 }, [
    { perfil_id: 'crianca', tag_id: 'nudez', peso: null, bonus: null, bloqueada: true },
    { perfil_id: 'crianca', tag_id: 'armas', peso: 2, bonus: null, bloqueada: false },
    { perfil_id: 'crianca', tag_id: 'honestidade', peso: null, bonus: 2, bloqueada: false },
    { perfil_id: 'adulto', tag_id: 'armas', peso: 1, bonus: null, bloqueada: false },
  ]);
  assert.deepEqual(perfil.pesos, { armas: 2 });
  assert.deepEqual(perfil.bonus, { honestidade: 2 });
  assert.deepEqual(perfil.bloqueios, ['nudez']);
});
