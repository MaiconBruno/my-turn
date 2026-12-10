# Pendências para a pessoa responsável

Quando uma for resolvida, apague a linha daqui e registre no [histórico](history.md).

## 1. Mergear os PRs empilhados

O #65 entrou em `develop`. Os demais ficaram abertos: o modo automático do Claude Code recusou o merge do #66. Mergeie em ordem, retargetando cada um para `develop` antes:

| Ordem | PR | Conteúdo |
|---|---|---|
| 1 | [#66](https://github.com/MaiconBruno/my-turn/pull/66) | FE-20 |
| 2 | [#67](https://github.com/MaiconBruno/my-turn/pull/67) | FE-21 e FE-22 |
| 3 | [#68](https://github.com/MaiconBruno/my-turn/pull/68) | FE-24 |
| 4 | [#69](https://github.com/MaiconBruno/my-turn/pull/69) | fechamento das fases 8 e 9 |
| 5 | [#70](https://github.com/MaiconBruno/my-turn/pull/70) | decisões sobre as pendências |

```
for n in 66 67 68 69 70; do gh pr edit $n --base develop && gh pr merge $n --merge || break; done
```

Os status "feito" gravados nos roadmaps valem depois desses merges. A promoção de `develop` para `main` continua só com a sua validação.

## 2. Conferências que dependem de uma pessoa

- **Celular real, 320 a 414 px (FE-16, RNF14).** A largura de 320 px é conferida por `e2e/tests/responsive.spec.ts`; falta o toque, o teclado do aparelho e os navegadores reais.
- **Leitor de tela (FE-18, RNF14):** mapa, popup de confirmação, passos da reserva e a frase de unidades livres.
- **Telas novas:** mesa e sala em pé com mais de 8 lugares, a caixa de equipamentos, o tipo de estação no cadastro e as cadeiras "a confirmar".

## 3. Só você executa

- **INF-06 (8.6):** publicação no Cloudflare Pages.

## 4. Anotado, sem ação

- Os testes de integração emitem o aviso do `pg` "Calling client.query() when the client is already executing a query", que vira erro no `pg` 9. Vale tratar antes de atualizar essa dependência.
- A anonimização apaga o nome completo e o e-mail dos motivos. Escapam apelido, só o primeiro nome e grafia sem acento. Em sentido contrário, um nome igual dentro de um nome maior ("Maria Silva" em "Maria Silva Santos") ou um nome de uma palavra usado como palavra comum, com a mesma caixa, também é trocado, sem volta.
- Com um nome presente em milhares de textos, a anonimização pode passar do tempo da transação e falhar sem alterar nada. Fora do volume previsto.
- O preview do README ainda não tem as telas do administrador.
