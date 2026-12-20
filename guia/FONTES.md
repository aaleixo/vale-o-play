# Fontes dos dados

## O que o guia usa hoje

| Dado | Origem | Observação |
| --- | --- | --- |
| Tags, intensidade e evidências | Quem assistiu ao título. Em ficha compilada, guias públicos para pais | Texto próprio. Nada é copiado de outros sites. Em ficha compilada, cada evidência leva o link da fonte. |
| Classificação etária (`classind`) | Consulta de Classificação Indicativa do Ministério da Justiça | Dado público. Copiar o valor exato da consulta. |
| Título, ano e tipo | Digitados na ficha a partir de fonte pública | As fichas com `exemplo: true` são fictícias e não aparecem no site. |
| Sinopse | Escrita por quem avaliou | Texto próprio, de uma a três frases. Sinopse de outro site é texto protegido e não pode ser copiada. |
| Direção, elenco, gênero, país e duração | Digitados na ficha a partir de fonte pública | São fatos, sem restrição de uso. Wikidata é a fonte preferida. |
| Cartazes | Gerados pelo site a partir do `id` | Usados nas fichas sem `tmdb_poster` e como reserva quando a imagem falha. |
| Pôsteres (`tmdb_poster`) | TMDB, carregados direto dos servidores deles | Só para identificar a obra. Nenhum arquivo é copiado para o repositório. |

## Catálogo: decisão em aberto

Para pré-carregar títulos reais, as opções são:

- **Wikidata**: dados em domínio público (CC0). O campo `wikidata_id` da ficha já existe para isso.
- **TVmaze**: API sob CC BY-SA, para séries. Exige crédito.
- **TMDB**: gratuito para uso não comercial, com atribuição. Confirmar com eles se doações e monetização de canal mudam o enquadramento antes de usar.

O IMDb não é opção: os termos proíbem republicar os dados para montar uma base de filmes.

## Pôsteres do TMDB

Decidido em 20/12/2026: as fichas de títulos reais usam o pôster do TMDB, buscado pela API, enquanto o projeto não tiver receita. O FAQ do TMDB considera comercial o projeto cujo objetivo principal é gerar receita para o dono; sem receita, vale o uso gratuito com atribuição (https://developer.themoviedb.org/docs/faq).

O site mostra o pôster quando a ficha tem `tmdb_poster` e exibe o aviso obrigatório no rodapé e em "Como avaliamos":

> This product uses the TMDB API but is not endorsed or certified by TMDB.

Situação:

- [x] Busca pela API, com a chave só nos secrets do GitHub (workflow "Buscar pôsteres no TMDB").
- [x] `tmdb_id` guardado em cada ficha, com link para a página da obra no TMDB.
- [ ] Logo aprovado do TMDB em `public/tmdb-logo.svg`, menor que a marca do site e sem alterar cor ou proporção. O site só mostra o logo quando o arquivo existe.
- [ ] Contato para pedidos de remoção de imagem em `CONTATO_REMOCAO` (`src/lib/tmdb.js`). Enquanto estiver vazio, o site pede que o titular abra um pedido no GitHub.
- [ ] Rever o enquadramento antes de qualquer receita (doações, canal monetizado, anúncio): licença comercial do TMDB ou volta ao cartaz gerado.

Os pôsteres pertencem aos estúdios. O TMDB não é dono das imagens que distribui, então o crédito a ele não substitui a autorização do titular. Se um titular pedir a retirada, apague o campo `tmdb_poster` da ficha: o cartaz gerado volta a aparecer.

## Regras

1. Avaliações de outros sites podem ser resumidas com palavras nossas e linkadas no campo `fontes`, nunca copiadas.
2. Toda fonte de catálogo adotada entra nesta página com a atribuição que ela exige.
3. Ficha compilada só registra o que a fonte afirma. Sem fonte que descreva o conteúdo, a ficha fica sem nota.

## Fontes das fichas compiladas

Usadas na primeira leva, em 17/12/2026. Todas são páginas públicas; as fichas resumem o que elas relatam e apontam o endereço.

| Fonte | O que oferece | Observação |
| --- | --- | --- |
| Common Sense Media | Guia por tema e idade sugerida | Referência mais completa para séries. |
| Plugged In | Resenha por tema, com olhar cristão | Detalha romance, espiritualidade e linguagem. |
| Kids-In-Mind | Lista de ocorrências por categoria | Útil para filmes. |
| Movieguide | Resenha com olhar cristão | Usada como segunda fonte. |
| Raising Children (Austrália) | Guia de filmes do governo australiano | Linguagem e temas. |
| LezWatch.TV | Banco de dados mantido por fãs | Aponta episódios com casais do mesmo sexo. Conferir assistindo. |
| Wikipedia | Criação, país, ano, temporadas | Só dados da obra. |
| Imprensa brasileira (Omelete, Game Overdrive, Ei Nerd) | Classificação indicativa e dados de obras nacionais | Só dados da obra. |

Não existe guia público em português para as obras infantis brasileiras da primeira leva (Galinha Pintadinha, Bento e Totó). Elas ficaram sem nota e são as primeiras candidatas a serem assistidas.
