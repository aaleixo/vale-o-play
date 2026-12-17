# Retornos da validação de UX

Registro do que cada rodada de validação apontou e do que foi feito. O prompt usado está em [prompt-validacao-ux.md](prompt-validacao-ux.md).

## Retorno 1, em 17/12/2026

Feito por uma IA navegando no site em largura de computador (1280 px). Ela não conseguiu reduzir para celular, então nada aqui vale como teste de tela pequena. Os pontos marcados como suposição são hipóteses dela, não comportamento observado em pais.

| Ponto levantado | Situação | O que foi feito |
| --- | --- | --- |
| Avanço automático do quiz somado ao botão "Continuar" | Confirmado no código | Nas perguntas de uma escolha, o botão fica desligado até haver resposta. Um segundo toque por reflexo não pula mais a pergunta seguinte. |
| `k` sem explicação em "A conta" | Confirmado | A linha agora diz "rigor". A conta ganhou uma frase de resumo no topo e um link para a explicação. |
| "Fora do perfil" sem dizer que é um bloqueio ajustável | Confirmado | A ficha mostra "Bloqueado pela régua: …" com o atalho "Mudar os bloqueios". No cartão, a etiqueta passou a dizer "Bloqueio: …". |
| "ClassInd" e "a confirmar" em quase todo cartão | Confirmado, com um erro de contagem: são 7 fichas, não 8 | O rótulo virou "Classificação 6 anos" ou "Classificação livre". Sem fonte, o cartão não mostra nada; a ficha continua dizendo que falta confirmar. |
| Sem caminho de volta em Minha régua | Confirmado | A barra da página ganhou o botão "Ver as notas". |
| Bloqueios pré-marcados na pergunta 8 | Decisão editorial, mantida | O quiz agora avisa que os itens marcados são o padrão da idade escolhida e podem ser desmarcados. Desligar os bloqueios por padrão depende de decisão. |
| Quiz cobre o site na primeira visita | Aceito | O quiz não abre mais sozinho. Quem chega vê as fichas, e um convite junto ao seletor de perfil abre o quiz. "Agora não" esconde o convite. |
| "Compilada" não diz que ninguém assistiu | Suposição | Nada mudou. Trocar o rótulo mexe no vocabulário do site inteiro. |
| Aviso de quais notas mudaram ao voltar de Minha régua | Suposição | Nada mudou. Fica para depois dos próximos retornos. |
| Galinha Pintadinha e Bento e Totó sem nota | Confirmado | Sem mudança de tela. As duas são as primeiras da fila para serem assistidas. |

## Retorno 2, em 17/12/2026

Feito por uma IA navegando no site publicado em tela de celular emulada (390 × 844), não em aparelho. O prompt enviado ainda descrevia o quiz abrindo sozinho; ela avaliou o que estava no ar. As reações de pais continuam sendo suposição dela.

| Nº | Ponto levantado | Situação | O que foi feito |
| --- | --- | --- | --- |
| 1 | Motivo da nota longe da nota | Confirmado | A frase "O que mais tirou pontos" fica logo abaixo do carimbo. A ficha técnica foi para o fim da página. |
| 2 | Não dá para ver o que mudou | Confirmado | Junto ao seletor de perfil aparece "5 notas mudaram com o perfil …" e o atalho "Ver na lista". Cada cartão que mudou mostra "era 62". Na ficha: "Com o perfil Criança: 62, vale, com ressalvas (era 56)". Vale para troca de perfil, quiz e volta de Minha régua. |
| 3 | Quiz todo em "Equilibrado" não avisa que nada mudou | Confirmado | O resumo final abre com "Ficou igual ao padrão de Criança: nenhuma nota mudou" ou "6 de 8 notas mudaram". "Ver as notas" leva até a lista. |
| 4 | Respostas do quiz comparam com um padrão que ninguém mostrou | Parcial | As três respostas agora dizem o efeito ("Prefiro evitar: tira mais pontos"). Trocar cada pergunta por uma situação concreta é reescrita editorial e ficou para decisão. |
| 5 | Nota provisória com cara de definitiva | Parcial | "nota provisória" aparece embaixo do carimbo, no cartão e na ficha. O selo "Compilada" segue igual: depende de decisão. |
| 6 | Extremos da escala (Guerreiras do K-Pop com 0) | Confirmado, depende de decisão | Sem mudança. A simulação abaixo compara três formas de calibrar. |
| 7 | Bloqueio que o visitante não escolheu | Decisão editorial, mantida | O texto agora diz de quem é a regra: "O padrão do perfil Criança bloqueia: …" ou "Sua régua bloqueia: …". |
| 8 | O bloqueio esconde informação útil | Confirmado | A ficha diz o trecho e a nota sem o bloqueio: "(T5 · E22; T6 · E6-7). Sem o bloqueio, a nota seria 42". O cartão mostra "sem o bloqueio: 42". |
| 9 | Primeira tela sem filme | Confirmado, depende de decisão | Sem mudança. Encolher a abertura no celular muda o desenho da página inicial. |
| 10 | Cartaz é desenho abstrato | Confirmado, depende de terceiros | Sem mudança. O campo de pôster existe; falta confirmar os termos do TMDB. |
| 11 | Palavras que assustam ou não se entendem | Parcial | As bolinhas ganharam legenda ("aparece pouco", "aparece", "é central"). Nomes de tags como "Insinuação sexual" e "Humor escatológico" são da taxonomia e ficaram para decisão. |
| 12 | Fontes que o pai não conhece | Confirmado | "Sobre esta ficha" diz quem é cada fonte e que está em inglês. Os links abrem em outra aba. |
| 13 | Mudar um peso não dá sinal | Confirmado | Minha régua ganhou uma barra fixa no pé da tela: "Salvo neste navegador" e "Ver as notas". |
| 14 | Botão de bloqueio sem palavra | Confirmado | O botão agora diz "Bloquear". |
| 15 | Fichas sem nota com selo "Compilada" | Confirmado | O selo dessas fichas virou "Na fila para assistir". |
| 16 | Três caminhos com "régua" e idade perguntada de novo | Confirmado | Com o convite na tela, o link "Ajustar minha régua" some. O quiz já abre com a idade escolhida na página. O rodapé diz "Fazer o quiz" para quem nunca fez. |

### Simulação para o ponto 6

Notas das fichas reais em três formas de calibrar. **A**: baixar `k` de 3 para 2. **B**: intensidade 1 vale meio ponto e intensidade 2 vale um e meio. **C**: curva que achata o fim da escala, `100 × e^(−3 × pontos ÷ 100)`.

| Título, perfil Criança | Hoje | A | B | C |
| --- | --- | --- | --- | --- |
| Patrulha Canina | 98 | 100 | 100 | 98 |
| Bluey | 74 | 86 | 88 | 80 |
| Peppa Pig | 72 | 84 | 83 | 78 |
| Toy Story 5 | 62 | 78 | 79 | 72 |
| Masha e o Urso | 61 | 74 | 64 | 68 |
| Gêmeos Tuttle | 57 | 74 | 72 | 68 |
| Guerreiras do K-Pop | 0 | 22 | 0 | 33 |

No perfil Adolescente, Guerreiras do K-Pop vai de 32 para 56 em A, 41 em B e 53 em C.

### Decisões tomadas depois do retorno 2

- **Ponto 6:** opção A, `k` = 2. No perfil Criança, Toy Story 5 passa a 80 e Guerreiras do K-Pop a 22.
- **Ponto 5:** o selo "Compilada" virou "Ainda não assistimos".
- **Ponto 11:** nomes de tags em linguagem comum, e `insinuacao_sexual` dividida em "Piadas de duplo sentido" e "Cenas sugestivas". Toy Story 5 e Gêmeos Tuttle ficaram com a primeira; Guerreiras do K-Pop, com a segunda.
- **Ponto 7:** bloqueios pré-marcados mantidos.
- **Ponto 9:** abertura no celular fica para depois.

Uma correção ao que estava registrado: a tag de apelo comercial foi criada, mas o guia consultado dá nota mínima a esse item em Bluey, Peppa Pig e Patrulha Canina. Ela entrou só em Patrulha Canina, com intensidade 1.

## O que ainda falta validar

- Aparelho de verdade. O retorno 2 cobriu o celular emulado.
- As cinco perguntas para pais sugeridas no retorno 1. A primeira muda de foco: os pais notam o convite para o quiz e querem responder?
