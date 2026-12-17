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

## O que ainda falta validar

- Tela de celular de verdade, em aparelho ou por capturas em 390 px.
- As cinco perguntas para pais sugeridas no retorno 1. A primeira muda de foco: os pais notam o convite para o quiz e querem responder?
