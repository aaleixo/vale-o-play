# Vale o Play?

Guia em português para famílias decidirem se um filme ou série vale o play. Cada ficha lista o que aparece na tela, com cena e minuto, e a nota muda conforme o perfil de quem vai assistir.

> **Protótipo.** As oito fichas em `guia/titulos/` são exemplos com títulos fictícios, marcadas com `exemplo: true`. Elas servem para mostrar o formato e não descrevem obras reais.

Site: https://aaleixo.github.io/vale-o-play/

## Como funciona

1. **A ficha registra fatos.** Cada ocorrência vira uma tag da taxonomia, com intensidade de 1 a 3 e uma evidência (minuto ou episódio, mais uma frase).
2. **O perfil guarda os pesos.** Cada perfil diz quanto cada tag pesa, quais somam pontos e quais bloqueiam o título.
3. **A nota é calculada.** `nota = 100 − k × soma(peso × intensidade) + soma(bônus × intensidade)`, limitada entre 0 e 100. Tag bloqueada deixa o título "fora do perfil".

A conta está em [`src/lib/nota.js`](src/lib/nota.js) e roda igual no build e no navegador.

As decisões por trás da régua, a taxonomia completa e os pontos em aberto estão no [guia de decisões](docs/guia-de-decisoes.md).

## Estrutura

```text
guia/                       dados abertos do guia
  taxonomia.yaml            categorias, tags, escala e faixas de nota
  perfis/                   um arquivo de pesos por público
  titulos/                  uma ficha por título: ano + slug
  schema/titulo.schema.json formato exigido das fichas
  FONTES.md                 de onde vêm os dados
docs/guia-de-decisoes.md    princípios, taxonomia e decisões em aberto
scripts/validar.mjs         confere fichas, perfis e taxonomia
src/                        site estático em Astro
.github/workflows/          publicação no GitHub Pages
```

## Rodar no computador

Precisa de Node.js 22.23.4 ou mais novo.

```bash
npm install
npm run dev        # site em http://localhost:4321/vale-o-play/
npm run validate   # confere a pasta guia/
npm run build      # valida e gera o site em dist/
```

## Adicionar uma ficha

1. Copie um arquivo de `guia/titulos/` e renomeie para `ANO-titulo-em-minusculas.yaml`.
2. Preencha os campos. O `id` é igual ao nome do arquivo, sem `.yaml`.
3. Use só tags que existem em `guia/taxonomia.yaml`. Toda tag precisa de ao menos uma evidência.
4. Copie a classificação etária da consulta oficial do Ministério da Justiça.
5. Apague a linha `exemplo: true` em fichas de títulos reais.
6. Opcional: para mostrar o pôster, preencha `tmdb_poster` (veja abaixo).
7. Rode `npm run validate`.

Ao enviar para a branch `main`, o GitHub valida as fichas e publica o site. Ficha inválida interrompe a publicação.

## Pôsteres

Sem `tmdb_poster`, a ficha mostra um cartaz abstrato gerado pelo site. Para mostrar o pôster real:

1. Abra a página do título em https://www.themoviedb.org/ e copie o número da URL para `tmdb_id`.
2. Abra o pôster em tamanho original. O fim do endereço da imagem, a partir da última barra, é o `tmdb_poster`.

```yaml
tmdb_id: 123456
tmdb_poster: /abc123XYZ.jpg
```

A imagem é carregada direto dos servidores do TMDB. Não copie arquivos de pôster para o repositório. Se a imagem falhar, o cartaz gerado aparece no lugar. Quando alguma ficha tem pôster, o site passa a exibir sozinho o crédito exigido pelo TMDB.

Antes de publicar a primeira ficha com pôster, leia `guia/FONTES.md`: faltam o logo do TMDB e a confirmação de uso não comercial.

## O que ainda é rascunho

- Pesos, bloqueios, `k` e as faixas de nota são uma proposta inicial, a calibrar com fichas de títulos reais.
- O perfil Adulto ainda não tem tags próprias de conteúdo adulto.
- Não há comentários de pais nem cadastro.
- "Minha régua" fica salva só no navegador de quem a criou.
