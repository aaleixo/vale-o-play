# Fontes dos dados

## O que o guia usa hoje

| Dado | Origem | Observação |
| --- | --- | --- |
| Tags, intensidade e evidências | Quem assistiu ao título | Texto próprio. Nada é copiado de outros sites. |
| Classificação etária (`classind`) | Consulta de Classificação Indicativa do Ministério da Justiça | Dado público. Copiar o valor exato da consulta. |
| Título, ano e tipo | Digitados na ficha | No protótipo, todos os títulos são fictícios. |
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

## Pôsteres do TMDB: o que falta antes da primeira ficha real

O site já mostra o pôster quando a ficha tem `tmdb_poster` e exibe o aviso obrigatório no rodapé e em "Como avaliamos":

> This product uses the TMDB API but is not endorsed or certified by TMDB.

Pendências:

- [ ] Confirmar com o TMDB se o uso continua "não comercial" com doações e canal monetizado.
- [ ] Incluir um dos logos aprovados do TMDB junto ao aviso, menor que a marca do site e sem alterar cor ou proporção.
- [ ] Definir um contato para pedidos de remoção de imagem.

Os pôsteres pertencem aos estúdios. O TMDB não é dono das imagens que distribui, então o crédito a ele não substitui a autorização do titular. Se um titular pedir a retirada, apague o campo `tmdb_poster` da ficha: o cartaz gerado volta a aparecer.

## Regras

1. Avaliações de outros sites podem ser linkadas no campo `fontes`, nunca copiadas.
2. Toda fonte de catálogo adotada entra nesta página com a atribuição que ela exige.
