# Guia de filmes para pais: taxonomia de tags e estrutura de arquivos

Atualizado em 17/12/2026.

## Princípios da régua

A ficha registra o que aparece na tela; cada família decide o que isso pesa. Essa separação é o que torna o guia mensurável e defensável.

1. **Tag descreve, não opina.** Escreve-se “beijo entre personagens do mesmo sexo”, nunca “conteúdo inadequado”.
2. **Toda tag marcada tem evidência.** Minuto do filme ou episódio da série, mais uma frase do que acontece. Nenhuma tag entra por ouvir dizer.
3. **Intensidade em escala fixa de 0 a 3.** A mesma escala vale para todas as tags, inclusive as positivas.
4. **A nota não fica gravada na ficha.** Ela é calculada a partir das tags e do perfil de pesos de cada família.
5. **Qualidade é separada de conteúdo.** Um filme pode ser bem feito e ter cenas que a família não quer, e o contrário também.
6. **Pontos positivos contam.** O guia mede o que preocupa e o que edifica, para responder “o quão bom é”, não só “o quão ruim é”.

## Taxonomia de tags

São 40 tags em 8 categorias, todas medidas na mesma escala de intensidade.

| Intensidade | Significado |
| --- | --- |
| 0 | Ausente |
| 1 | Breve ou implícito: uma ocorrência rápida, fácil de passar despercebida |
| 2 | Presente: aparece com clareza, uma ou poucas vezes |
| 3 | Central ou recorrente: faz parte da trama ou se repete ao longo da obra |

| Categoria | Tag (id) | Conta quando |
| --- | --- | --- |
| Violência e medo | `violencia_fisica` | Personagens brigam, batem ou ferem alguém |
| Violência e medo | `armas` | Armas aparecem ou são usadas |
| Violência e medo | `sangue_ferimentos` | Sangue ou ferimento visível |
| Violência e medo | `morte_personagem` | Um personagem morre, em cena ou fora dela |
| Violência e medo | `cenas_assustadoras` | Monstros, perseguição, escuro ou sustos |
| Violência e medo | `bullying` | Humilhação ou exclusão entre personagens |
| Linguagem | `palavroes` | Palavrões na dublagem ou na legenda em português |
| Linguagem | `insultos` | Xingamentos e apelidos ofensivos |
| Linguagem | `humor_escatologico` | Piadas com pum, arroto, vômito e semelhantes |
| Sexualidade e romance | `beijo_romantico` | Beijo na boca entre homem e mulher |
| Sexualidade e romance | `beijo_mesmo_sexo` | Beijo na boca entre personagens do mesmo sexo |
| Sexualidade e romance | `casal_mesmo_sexo` | Casal do mesmo sexo apresentado como tal, com ou sem beijo |
| Sexualidade e romance | `identidade_genero` | Personagem apresentado como trans ou não binário, ou o tema é abordado |
| Sexualidade e romance | `romance_entre_criancas` | Namoro ou paquera entre personagens crianças |
| Sexualidade e romance | `nudez` | Nudez parcial ou total |
| Sexualidade e romance | `piadas_duplo_sentido` | Piada com segundo sentido sexual, que costuma passar despercebida pela criança |
| Sexualidade e romance | `insinuacao_sexual` | Dança, roupa, olhar ou cena com apelo sensual, sem sexo em cena |
| Comportamento e exemplo | `desobediencia_sem_consequencia` | Criança desobedece os pais e a história não mostra consequência |
| Comportamento e exemplo | `desrespeito_a_adultos` | Criança responde, zomba ou grita com adultos |
| Comportamento e exemplo | `mentira_sem_consequencia` | Personagem mente e sai ganhando |
| Comportamento e exemplo | `pais_retratados_como_tolos` | Pai ou mãe é motivo de piada recorrente |
| Comportamento e exemplo | `birra_recompensada` | Birra ou chantagem consegue o que queria |
| Comportamento e exemplo | `comportamento_perigoso_imitavel` | Ação arriscada que uma criança conseguiria copiar em casa |
| Substâncias | `alcool` | Personagens bebem |
| Substâncias | `fumo` | Personagens fumam |
| Substâncias | `drogas` | Uso ou menção a drogas |
| Religião e espiritualidade | `magia_bruxaria` | Feitiços, bruxas ou magia como parte da história |
| Religião e espiritualidade | `ocultismo_espiritos` | Espíritos, invocações, possessão |
| Religião e espiritualidade | `religiao_ridicularizada` | Fé ou pessoas religiosas tratadas com deboche |
| Religião e espiritualidade | `fe_retratada_positivamente` | Oração, fé ou religião mostradas com respeito |
| Temas e ritmo | `mensagem_politica_explicita` | A obra defende abertamente uma posição política ou ideológica |
| Temas e ritmo | `temas_dificeis` | Luto, divórcio, doença grave ou abandono |
| Temas e ritmo | `ritmo_frenetico` | Cortes rápidos, barulho e estímulo constante |
| Temas e ritmo | `apelo_comercial` | Marcas ou produtos aparecem em cena, ou a obra é construída em torno de uma linha de brinquedos |
| Pontos positivos | `obediencia_e_respeito` | Personagens respeitam os pais e isso é valorizado |
| Pontos positivos | `familia_unida` | Família presente, afetuosa e que resolve problemas junta |
| Pontos positivos | `honestidade` | Dizer a verdade é mostrado como o certo, mesmo custando caro |
| Pontos positivos | `coragem_e_sacrificio` | Personagem abre mão de algo pelo bem de outro |
| Pontos positivos | `perdao_e_reconciliacao` | Erro é reconhecido e perdoado |
| Pontos positivos | `esforco_e_responsabilidade` | Trabalho, disciplina e assumir consequências são valorizados |

Tags novas só entram pelo arquivo `taxonomia.yaml`, com definição escrita. Isso evita que cada avaliador crie a sua.

## Estrutura de arquivos

Desde 20/12/2026 as fichas, a taxonomia e os perfis ficam no Supabase (ver "Decisões tomadas"). A cada build, `scripts/baixar-do-supabase.mjs` grava esses dados como YAML na pasta `guia/`, e o JSON Schema e `scripts/validar.mjs` conferem tudo antes de gerar o site. As fichas fictícias de exemplo continuam como arquivos, para os testes. O esquema do banco está em `supabase/esquema.sql`.

```text
guia/
  taxonomia.yaml            # categorias, tags e definições (fonte única)
  perfis/
    crianca-pequena.yaml    # pesos por tag, um arquivo por público
    crianca.yaml
    adolescente.yaml
    adulto.yaml
  titulos/
    2024-nome-do-filme.yaml # uma ficha por título: ano + slug
  schema/
    titulo.schema.json      # validação das fichas
  FONTES.md                 # de onde vem o catálogo e a atribuição exigida
```

| Campo da ficha | Tipo | Observação |
| --- | --- | --- |
| `id` | texto | Igual ao nome do arquivo, sem extensão |
| `titulo_br`, `titulo_original` | texto | Título no Brasil e título original |
| `tipo` | `filme` ou `serie` |  |
| `ano` | número | Ano de estreia |
| `wikidata_id` | texto | Chave estável para cruzar com catálogos externos |
| `sinopse` | texto | Opcional: de uma a três frases, com palavras próprias e sem revelar o final. Nunca copiada de outro site |
| `direcao`, `criacao` | lista | Opcional: direção do filme ou criadores da série |
| `elenco` | lista | Opcional: elenco principal ou vozes originais, até 8 nomes |
| `generos`, `pais` | lista | Opcional: gêneros e país de origem |
| `duracao_min`, `temporadas` | número | Opcional: duração do filme ou de um episódio, e temporadas da série |
| `tmdb_id` | número | Opcional: identificador do título no TMDB |
| `tmdb_poster` | texto | Opcional: caminho do pôster no TMDB. A imagem é carregada de lá, sem cópia no repositório; sem o campo, o site mostra um cartaz gerado |
| `classind` | texto | Copiada da consulta oficial do Ministério da Justiça |
| `escopo` | texto | O que foi assistido: filme inteiro, ou quais episódios |
| `avaliado_por`, `avaliado_em` | texto, data | Quem assistiu e quando |
| `status` | `assistido` ou `verificado` | `verificado` exige uma segunda pessoa conferindo |
| `qualidade` | nota de 1 a 5 e uma frase | Separada do conteúdo |
| `tags` | lista | Só tags com intensidade de 1 a 3; o que não aparece vale 0 |
| `tags[].evidencias` | lista | `onde` (minuto ou episódio) e `descricao` em uma frase |
| `conversa` | lista de perguntas | Opcional: perguntas para conversar com a criança depois |
| `fontes` | lista de links | Páginas consultadas, nunca texto copiado |

Os pesos ficam em quatro perfis, um por público. Cada família parte do perfil mais próximo e ajusta o que quiser.

| Perfil | Público | Arquivo |
| --- | --- | --- |
| Criança pequena | Até 6 anos | `perfis/crianca-pequena.yaml` |
| Criança | 7 a 11 anos | `perfis/crianca.yaml` |
| Adolescente | 12 a 17 anos | `perfis/adolescente.yaml` |
| Adulto | 18 anos ou mais | `perfis/adulto.yaml` |

Cada perfil guarda um peso de 0 a 3 por tag de preocupação, um bônus de 0 a 3 por tag positiva e uma lista de bloqueios. Como ponto de partida, a nota sai de `100 - k × soma(peso × intensidade) + soma(bônus × intensidade)`, limitada entre 0 e 100, com `k = 2`. Uma tag bloqueada com intensidade acima de 0 marca o título como “fora do perfil”, qualquer que seja a nota.

## Exemplo de ficha

O título abaixo é fictício e serve só para mostrar o formato; com o perfil de exemplo, ele recebe nota 92.

```yaml
# titulos/2024-a-aventura-de-lila.yaml  (título fictício)
id: 2024-a-aventura-de-lila
titulo_br: A Aventura de Lila
titulo_original: Lila's Adventure
tipo: filme
ano: 2024
wikidata_id: Q00000000
classind: L
escopo: filme inteiro (92 min), dublado
avaliado_por: alessandra
avaliado_em: 2026-12-20
status: assistido
qualidade:
  nota: 4
  resumo: Animação bonita, história simples e bem contada.
tags:
  - tag: cenas_assustadoras
    intensidade: 2
    evidencias:
      - onde: "00:41"
        descricao: Perseguição na floresta à noite, com criatura de olhos brilhantes.
  - tag: desobediencia_sem_consequencia
    intensidade: 1
    evidencias:
      - onde: "00:12"
        descricao: Lila sai de casa escondida depois de a mãe proibir; o assunto não volta.
  - tag: humor_escatologico
    intensidade: 2
    evidencias:
      - onde: "00:27"
        descricao: Sequência de piadas de pum com o ajudante.
  - tag: familia_unida
    intensidade: 3
    evidencias:
      - onde: "01:18"
        descricao: A família inteira se junta para resgatar o irmão mais novo.
  - tag: perdao_e_reconciliacao
    intensidade: 2
    evidencias:
      - onde: "01:24"
        descricao: Lila pede desculpas ao pai e é perdoada.
conversa:
  - Por que a Lila saiu escondida? O que podia ter dado errado?
fontes: []
```

```yaml
# perfis/crianca.yaml  (trecho)
k: 2
pesos:
  desobediencia_sem_consequencia: 3
  cenas_assustadoras: 2
  humor_escatologico: 1
bonus:
  familia_unida: 2
  perdao_e_reconciliacao: 2
bloqueios:
  - beijo_mesmo_sexo
  - nudez
```

Conta da nota: preocupações somam 2×2 + 3×1 + 1×2 = 9 pontos, que viram 18 com `k = 2`. Os bônus somam 2×3 + 2×2 = 10. Resultado: 100 − 18 + 10 = 92, sem bloqueio acionado.

## Os 30 primeiros títulos

Os 30 primeiros são escolhidos por demanda dos pais, não por gosto pessoal, e todos são assistidos antes de avaliados.

| Grupo | Quantidade | Critério |
| --- | --- | --- |
| Séries infantis mais vistas | 12 | Listas de mais assistidos da seção infantil dos streamings no Brasil, na semana em que o trabalho começa |
| Filmes de família recentes | 10 | Estreias dos últimos 2 anos em cinema e streaming |
| Títulos sobre os quais os pais perguntam | 8 | Obras que geram dúvida ou polêmica em grupos de pais, incluindo as que só são conhecidas por ouvir dizer |

Processo por título:

1. Registrar a classificação oficial pela consulta do Ministério da Justiça.
2. Assistir ao filme inteiro, ou a 5 episódios espalhados pelas temporadas, anotando minuto e cena a cada ocorrência.
3. Preencher a ficha com as tags, a intensidade e a evidência de cada uma.
4. Dar a nota de qualidade e escrever de uma a três perguntas de conversa.
5. Publicar como `assistido`; passa a `verificado` quando uma segunda pessoa confere as evidências.

Em 5 dos 30 títulos, duas pessoas avaliam sem ver a ficha uma da outra. Onde as intensidades divergirem, a definição da tag está vaga e precisa ser reescrita antes de abrir para comentários de outros pais.

## Decisões tomadas

Quatro decisões de produto foram fechadas em 17/12/2026.

- **Fichas primeiro, quiz por convite.** Quem chega vê as fichas com o perfil Criança. Um convite junto ao seletor de perfil abre o quiz de oito perguntas: a idade de quem vai assistir, seis ajustes por tema e os bloqueios. A primeira versão abria o quiz sozinho; isso mudou no mesmo dia, depois do primeiro retorno de UX, para quem não conhece o site não desistir antes de ver uma ficha.
- **Dispensar é permitido.** "Agora não" esconde o convite e mantém a configuração padrão. O quiz continua no rodapé, em "Refazer o quiz".
- **Cadastro opcional.** A conta serve só para guardar a régua entre aparelhos; o site funciona inteiro sem ela.
- **Fichas compiladas.** Títulos reais podem entrar a partir de fontes públicas, com status próprio e as fontes linkadas, até alguém assistir e conferir.

Com a primeira leva de dez títulos reais, no mesmo dia, outras quatro decisões entraram em vigor.

- **Status `compilado`.** A ficha compilada não tem estrelas de qualidade, cada evidência aponta a fonte, e o site avisa que a nota é provisória.
- **Sem fonte, sem nota.** Quando nenhuma fonte descreve o conteúdo, a ficha aparece com "Sem nota ainda". É o caso de Galinha Pintadinha e Bento e Totó.
- **Exemplos fora do site.** As oito fichas fictícias continuam no repositório como modelo e para os testes, mas não são publicadas enquanto houver ficha de título real.
- **Classificação só com fonte.** Sem fonte, o campo fica como "a confirmar".

Cada resposta do quiz desloca em um ponto os pesos de um tema inteiro, a partir do perfil da idade. O ajuste item por item continua na página Minha régua.

Depois dos dois primeiros retornos de UX, ainda em 17/12/2026, mais quatro decisões.

- **`k` = 2.** O rigor dos quatro perfis baixou de 3 para 2. Com 3, várias tags leves somadas derrubavam a nota: no perfil Criança, Toy Story 5 ficava com 62 e Guerreiras do K-Pop com 0. Agora ficam com 80 e 22.
- **Selo “Ainda não assistimos”.** Substitui “Compilada” na tela, porque a palavra não dizia que ninguém assistiu. No arquivo, o status continua `compilado`.
- **Nomes de tags em linguagem comum.** “Piadas de pum e cocô”, “Birra que dá certo”, “Mentira que dá certo”, “Pais feitos de bobos” e “Perigo fácil de imitar”. Os ids não mudaram.
- **Duas tags novas.** `piadas_duplo_sentido` saiu de dentro de `insinuacao_sexual`, que passou a se chamar “Cenas sugestivas”: piada que passa despercebida e cena sensual pesam diferente. `apelo_comercial` cobre marcas em cena e obras feitas em torno de brinquedos.

No fim do mesmo dia, três recursos novos entraram no site.

- **Várias idades no quiz.** A pergunta “Quem vai assistir?” aceita mais de uma idade. A lista usa a régua da idade mais nova, e a ficha mostra a nota de cada idade marcada. Os ajustes e os bloqueios respondidos no quiz valem para todas as idades. Conferido nos quatro perfis: a regra mais rigorosa entre as idades é sempre a da mais nova, por isso não existe uma régua “misturada”.
- **Busca na lista.** Por nome, no título do Brasil ou no original e sem depender de acento, e por gênero. Vale junto com o filtro de filmes e séries.
- **Página de Novidades.** Mostra os lançamentos deste ano e do anterior que já têm ficha e, em seguida, as últimas fichas publicadas de outros anos.
- **Pôsteres do TMDB (20/12/2026).** As fichas de títulos reais mostram o pôster do TMDB, buscado pela API, enquanto o projeto não tiver receita (uso não comercial). A ficha guarda `tmdb_id` e `tmdb_poster`; a imagem carrega direto do TMDB, sem cópia no repositório. A chave fica só nos secrets do GitHub. Com receita, o uso precisa ser revisto: licença comercial do TMDB ou volta ao cartaz gerado. Isso não decide a fonte do catálogo, que segue em aberto.

Em 20/12/2026, o banco de dados das fichas.

- **Supabase é a fonte das fichas.** As fichas saem dos arquivos do repositório e passam a ser editadas no banco, no plano gratuito, região São Paulo. As regras do validador viraram regras do próprio banco, e o validador continua rodando a cada build sobre o que vem de lá.
- **Quatro estados.** `novo` (só o título identificado, não aparece no site), `compilado` (fontes públicas, ninguém assistiu), `assistido` (uma pessoa assistiu; antes se chamava `rascunho`) e `verificado` (segunda conferência). O estado intermediário ficou pensando em mais pessoas assistindo no futuro. Cada troca de estado fica registrada com quem e quando.
- **Quem edita.** Por enquanto só a Ale, com papel de admin. O papel de moderador já existe no banco para quando houver mais gente. Taxonomia e perfis só a admin edita.
- **Site lê o banco.** A escolha é ler ao vivo. Enquanto o site estiver no GitHub Pages, ele lê o banco a cada build, com um build por dia e outro a cada push. A leitura ao vivo, com as páginas de ficha montadas no servidor, entra na migração para o Cloudflare.
- **Só a URL e a chave pública** (publishable) entram no site, como Variables do repositório. A chave de serviço nunca.
- **Riscos do plano gratuito.** O projeto pausa depois de uma semana sem uso e não tem backup automático. O build diário mantém o projeto ativo; o backup ainda precisa ser montado.

## Decisões em aberto

O nome é “Será que vale o play?”. A primeira escolha, “Vale o Play?”, já tinha domínio registrado e perfis de filmes e séries no Instagram com o mesmo nome; o novo está livre em `seraquevaleoplay.com.br`, no Instagram e no LinkedIn. “Vale o play” continua como o veredito de aprovação das fichas. Onze pontos seguem em aberto.

- [ ] Registrar `seraquevaleoplay.com.br`, criar o Instagram `seraquevaleoplay` e decidir o pedido de marca no INPI. A busca exata de 17/12/2026 não achou “Será que vale o play” nem “Vale o play”; a base do INPI estava atualizada até 07/07/2026
- [ ] Conta opcional: guardar mês e ano de nascimento de cada criança, para a idade se atualizar sozinha. Sem nome e sem dia. Pede consentimento do responsável, política de privacidade e exclusão a pedido
- [ ] Fonte do catálogo: Wikidata e TVmaze desde o início, ou TMDB depois de confirmar com eles o uso com doações
- [ ] Publicar ou não uma idade sugerida editorial, além da classificação oficial
- [ ] Calibrar os pesos, os bloqueios e as faixas de cada perfil usando os 30 títulos avaliados
- [ ] Quantos episódios bastam para avaliar uma série longa
- [ ] Quem pode mudar uma ficha de `assistido` para `verificado`
- [ ] Tags para conteúdo adulto (sexo explícito, violência gráfica), antes de ativar o perfil adulto
- [ ] Abertura da página inicial no celular: a primeira ficha só aparece na segunda tela
- [ ] Mensagem política sem direção: a tag tira pontos de Gêmeos Tuttle mesmo para a família que concorda com a mensagem. Manter assim e deixar o ajuste para a Minha régua, ou mudar
- [ ] Confirmar a classificação indicativa de sete das dez fichas na consulta do Ministério da Justiça
