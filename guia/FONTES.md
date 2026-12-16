# Fontes dos dados

## O que o guia usa hoje

| Dado | Origem | Observação |
| --- | --- | --- |
| Tags, intensidade e evidências | Quem assistiu ao título | Texto próprio. Nada é copiado de outros sites. |
| Classificação etária (`classind`) | Consulta de Classificação Indicativa do Ministério da Justiça | Dado público. Copiar o valor exato da consulta. |
| Título, ano e tipo | Digitados na ficha | No protótipo, todos os títulos são fictícios. |
| Cartazes | Gerados pelo site a partir do `id` | O protótipo não usa pôsteres oficiais, que são imagens protegidas. |

## Catálogo: decisão em aberto

Para pré-carregar títulos reais, as opções são:

- **Wikidata**: dados em domínio público (CC0). O campo `wikidata_id` da ficha já existe para isso.
- **TVmaze**: API sob CC BY-SA, para séries. Exige crédito.
- **TMDB**: gratuito para uso não comercial, com atribuição. Confirmar com eles se doações e monetização de canal mudam o enquadramento antes de usar.

O IMDb não é opção: os termos proíbem republicar os dados para montar uma base de filmes.

## Regras

1. Avaliações de outros sites podem ser linkadas no campo `fontes`, nunca copiadas.
2. Toda fonte de catálogo adotada entra nesta página com a atribuição que ela exige.
