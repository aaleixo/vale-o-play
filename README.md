# Será que vale o play?

Guia em português para famílias decidirem se um filme ou série vale o play. Cada ficha lista o que aparece na tela, com evidência e fonte, e a nota muda conforme o perfil de quem vai assistir.

> **Protótipo.** As dez fichas publicadas são **compiladas**: reúnem o que guias públicos para pais relatam, com link para cada fonte, e ninguém do projeto assistiu ainda. A nota delas é provisória. Duas não têm nota, porque as fontes não descrevem o conteúdo.
>
> As oito fichas com `exemplo: true` são títulos fictícios. Continuam em `guia/titulos/` como modelo de ficha assistida e para os testes, mas saem do site enquanto houver ficha de título real.

Site: https://aaleixo.github.io/vale-o-play/

## Como funciona

1. **A ficha registra fatos.** Cada ocorrência vira uma tag da taxonomia, com intensidade de 1 a 3 e uma evidência (minuto ou episódio, mais uma frase).
2. **O perfil guarda os pesos.** Cada perfil diz quanto cada tag pesa, quais somam pontos e quais bloqueiam o título.
3. **A nota é calculada.** `nota = 100 − k × soma(peso × intensidade) + soma(bônus × intensidade)`, limitada entre 0 e 100. Tag bloqueada deixa o título "fora do perfil".

A conta está em [`src/lib/nota.js`](src/lib/nota.js) e roda igual no build e no navegador.

Quem chega vê as fichas primeiro, com o perfil Criança. Um convite junto ao seletor de perfil leva a um quiz de oito perguntas que monta a régua da família: idade de quem vai assistir, seis ajustes por tema e os bloqueios. O quiz não abre sozinho, e o convite some com "Agora não". As respostas ficam só no navegador; as regras estão em [`src/lib/quiz.js`](src/lib/quiz.js).

A pergunta da idade aceita mais de uma resposta. A lista usa a régua da idade mais nova, e a ficha mostra a nota de cada idade marcada.

A lista tem busca por nome e por gênero ([`src/lib/busca.js`](src/lib/busca.js)). A página Novidades reúne os lançamentos deste ano e do anterior que já têm ficha e as últimas fichas publicadas ([`src/lib/novidades.js`](src/lib/novidades.js)).

As decisões por trás da régua, a taxonomia completa e os pontos em aberto estão no [guia de decisões](docs/guia-de-decisoes.md). Na mesma pasta estão o [prompt para validar a UX](docs/prompt-validacao-ux.md) e as [instruções do projeto no Claude](docs/projeto-claude.md).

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
tests/                      testes automatizados (node:test)
src/lib/                    regras puras: leitura dos dados, conta da nota, régua
src/scripts/                código do navegador: estado, pintura da página, Minha régua
src/                        site estático em Astro
.github/workflows/          publicação no GitHub Pages
```

## Rodar no computador

Precisa de Node.js 22.23.4 ou mais novo.

```bash
npm install
npm run dev        # site em http://localhost:4321/vale-o-play/
npm run validate   # confere a pasta guia/
npm test           # testes da conta da nota e da régua personalizada
npm run build      # valida, testa e gera o site em dist/
```

## Qualidade e segurança

- **Testes:** `tests/` cobre a conta da nota, as faixas de veredicto, o quiz com várias idades, a busca, as novidades e a limpeza do que fica salvo no navegador. Ficha inválida ou teste falhando interrompe a publicação.
- **Política de segurança de conteúdo (CSP):** o site publicado só executa scripts e estilos dos próprios arquivos, sem código embutido. Imagens externas só do TMDB.
- **Dados do navegador:** a régua personalizada fica no `localStorage` e é validada antes de entrar na conta (`src/lib/regua.js`).
- **Sem HTML montado por texto:** o navegador atualiza a página só com `textContent` e `createElement`.
- **Acessibilidade:** contraste, rótulos e marcos conferidos com axe-core nas páginas principais.

Pendências conhecidas:

- `npm audit` aponta `css-what` (moderado), usado pelo Astro só na geração do site. Não chega ao navegador; a correção depende de uma atualização do Astro.
- As ações do GitHub Actions estão fixadas por versão principal (`@v7`), não por hash de commit.
- Ainda não há licença definida para o código e para as fichas.

## Adicionar uma ficha

1. Copie um arquivo de `guia/titulos/` e renomeie para `ANO-titulo-em-minusculas.yaml`.
2. Preencha os campos. O `id` é igual ao nome do arquivo, sem `.yaml`.
3. Use só tags que existem em `guia/taxonomia.yaml`. Toda tag precisa de ao menos uma evidência.
4. Copie a classificação etária da consulta oficial do Ministério da Justiça.
5. Apague a linha `exemplo: true` em fichas de títulos reais.
6. Escreva a `sinopse` com as suas palavras, em uma a três frases e sem revelar o final. Não copie a sinopse de outro site.
7. Opcional: preencha a ficha técnica (`direcao` ou `criacao`, `elenco`, `generos`, `pais`, `duracao_min`, `temporadas`).
8. Opcional: para mostrar o pôster, preencha `tmdb_poster` (veja abaixo).
9. Rode `npm run validate`.

Ao enviar para a branch `main`, o GitHub valida as fichas e publica o site. Ficha inválida interrompe a publicação.

### Ficha compilada

Serve para um título real que ninguém do projeto assistiu ainda.

1. Use `status: compilado` e não preencha `qualidade`: estrelas só depois de assistir.
2. Liste em `fontes` os endereços consultados. Toda evidência leva o campo `fonte`, com um endereço dessa lista.
3. Em `onde`, escreva o trecho que a fonte aponta (`T5 · E22`) ou `Geral`.
4. Escreva com as suas palavras. Resenha de outro site pode ser resumida e linkada, nunca copiada.
5. Só registre o que a fonte afirma. Se nenhuma fonte descreve o conteúdo, use `nota_pendente: true` e `tags: []`: o site mostra "Sem nota ainda".
6. Sem fonte para a classificação indicativa, use `classind: a confirmar`.

Quando alguém assistir, troque o status para `assistido`, substitua `fonte` pelo minuto em `onde` e preencha `qualidade`.

## Fichas no Supabase

Desde 20/12/2026 as fichas reais, a taxonomia e os perfis vivem no Supabase. O `npm run build` roda antes `npm run baixar`, que lê o banco com a URL e a chave pública (variáveis `PUBLIC_SUPABASE_URL` e `PUBLIC_SUPABASE_PUBLISHABLE_KEY`) e grava os dados como YAML em `guia/`. Sem as variáveis, o build usa os arquivos que já estão no repositório. O esquema do banco está em `supabase/esquema.sql`. Os passos de "Adicionar uma ficha" acima seguem valendo para o conteúdo; o lugar de editar passa a ser o banco.

## Pôsteres

Sem `tmdb_poster`, a ficha mostra um cartaz abstrato gerado pelo site. Fichas de exemplo (títulos fictícios) nunca levam pôster.

### Pelo GitHub Actions (jeito normal)

Uma vez só:

1. Crie uma conta em https://www.themoviedb.org/ e peça a chave da API em Configurações > API (uso pessoal, não comercial).
2. Copie o **API Read Access Token** (o token longo, não a "API Key" curta).
3. No GitHub, em Settings > Secrets and variables > Actions, crie o secret `TMDB_TOKEN` com esse token. Não cole o token em nenhum arquivo.
4. Em Settings > Actions > General, marque "Allow GitHub Actions to create and approve pull requests".

Depois, sempre que entrar ficha nova: aba Actions > "Buscar pôsteres no TMDB" > Run workflow. O workflow preenche `tmdb_id` e `tmdb_poster` nas fichas que ainda não têm pôster e abre um pull request com a lista do que achou. Confira se cada pôster é da obra certa antes do merge.

O script só grava quando acha exatamente uma obra com o mesmo nome e o mesmo ano. Se ficar em dúvida, ele lista os candidatos no PR e não mexe na ficha. Nesse caso, preencha `tmdb_id` à mão (o número na URL da página do título no TMDB) e rode de novo.

### À mão

1. Abra a página do título em https://www.themoviedb.org/ e copie o número da URL para `tmdb_id`.
2. Abra o pôster em tamanho original. O fim do endereço da imagem, a partir da última barra, é o `tmdb_poster`.

```yaml
tmdb_id: 123456
tmdb_poster: /abc123XYZ.jpg
```

O validador exige `tmdb_id` sempre que houver `tmdb_poster`, para dar para conferir de que obra é a imagem.

### Crédito

A imagem é carregada direto dos servidores do TMDB. Não copie arquivos de pôster para o repositório. Se a imagem falhar, o cartaz gerado aparece no lugar. Quando alguma ficha tem pôster, o site passa a exibir sozinho o aviso exigido pelo TMDB no rodapé e em "Como avaliamos", com o logo `public/tmdb-logo.svg` e o contato para pedidos de remoção (`CONTATO_REMOCAO` em `src/lib/tmdb.js`). Veja `guia/FONTES.md`.

## O que ainda é rascunho

- Pesos, bloqueios e as faixas de nota são uma proposta inicial. O `k` baixou de 3 para 2 depois das dez primeiras fichas reais, porque várias tags leves somadas derrubavam a nota; a calibração fina fica para quando houver 30 fichas.
- Sete das dez fichas estão com a classificação indicativa a confirmar na consulta do Ministério da Justiça.
- A tag de apelo comercial entrou só na ficha de Patrulha Canina. O guia consultado dá nota mínima a esse item em Bluey, Peppa Pig e na própria Patrulha Canina: os produtos existem fora da tela, não dentro do desenho.
- O perfil Adulto ainda não tem tags próprias de conteúdo adulto.
- Não há comentários de pais nem cadastro. O cadastro será opcional, só para guardar a régua entre aparelhos.
- "Minha régua" fica salva só no navegador de quem a criou.

## Direitos

Todos os direitos reservados. O repositório é público para leitura, e isso não é uma licença de uso: copiar, republicar ou usar comercialmente as fichas, a taxonomia, os textos ou o código depende de autorização por escrito. Os detalhes estão em [`LICENSE`](LICENSE).
