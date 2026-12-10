# Pendências para a pessoa responsável

Levantadas na execução das tarefas de 2026-12-10. Quando uma for resolvida, apague a linha daqui e registre no [histórico](history.md).

## 1. Mergear os PRs empilhados

O #65 entrou em `develop`. Os demais ficaram abertos: o modo automático do Claude Code recusou o merge do #66. Mergeie em ordem, retargetando cada um para `develop` antes:

| Ordem | PR | Conteúdo |
|---|---|---|
| 1 | [#66](https://github.com/MaiconBruno/my-turn/pull/66) | FE-20 |
| 2 | [#67](https://github.com/MaiconBruno/my-turn/pull/67) | FE-21 e FE-22 |
| 3 | [#68](https://github.com/MaiconBruno/my-turn/pull/68) | FE-24 |
| 4 | [#69](https://github.com/MaiconBruno/my-turn/pull/69) | fechamento das fases 8 e 9 |

```
for n in 66 67 68 69; do gh pr edit $n --base develop && gh pr merge $n --merge || break; done
```

A FE-21 fica "em revisão" até D2 e D3. Os status "feito" gravados nos roadmaps valem depois desses merges. A promoção de `develop` para `main` continua só com a sua validação.

## 2. Decisões em aberto

| # | Assunto | O que acontece hoje | Opções |
|---|---|---|---|
| D1 | Mesa com muitos lugares no celular (RNF14) | Com 12 lugares em 320 px, o desenho cabe, mas as cadeiras e os rótulos ficam muito pequenos. O resumo "N de M lugares livres" e o leitor de tela continuam certos. | (a) aceitar; (b) no celular, desenhar a mesa na vertical; (c) rolagem horizontal só no desenho. Sugestão: (b). |
| D2 | Disponibilidade de equipamento (RF88) | A lista mostra o total de unidades; as livres aparecem depois de escolhido o período. | (a) manter; (b) pedir o período antes da lista e mostrar as livres em cada item. Sugestão: (a). |
| D3 | Ícone da "caixa de periféricos" (RF88) | É o cartão da categoria "Equipamentos", com o ícone de caixa que já existia. | Manter ou desenhar um ícone próprio. |
| D4 | Motivo digitado e anonimização (RF81) | O motivo de recusa ou cancelamento é texto livre e vai no aviso. A anonimização apaga o nome do autor do aviso, mas não nomes de terceiros escritos no motivo. | (a) aceitar; (b) limpar o motivo dos avisos de quem for anonimizado. |

## 3. Conferências que dependem de uma pessoa

- **Celular real, 320 a 414 px (FE-16, RNF14).** A largura de 320 px agora é conferida por `e2e/tests/responsive.spec.ts`; falta o toque, o teclado do aparelho e os navegadores reais.
- **Leitor de tela (FE-18, RNF14):** mapa, popup de confirmação, passos da reserva e a frase de unidades livres.
- **Telas novas:** tipo de estação no cadastro, cadeiras "a confirmar" na sala de reunião e unidades livres na nova reserva.

## 4. Só você executa

- **INF-06 (8.6):** publicação no Cloudflare Pages.
- **INF-07:** gravação da tela e link do repositório (teste prático).

## 5. Anotado, sem ação

- Os testes de integração emitem o aviso do `pg` "Calling client.query() when the client is already executing a query", que vira erro no `pg` 9. Vale tratar antes de atualizar essa dependência.
- O preview do README ainda não tem as telas do administrador.
