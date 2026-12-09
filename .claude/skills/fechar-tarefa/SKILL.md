---
name: fechar-tarefa
description: Fechar qualquer tarefa no Falqon — roda make check, confere a definição de pronto, atualiza markdown/history.md e markdown/roadmap.md, e verifica se docs/ ou uma ADR nova precisam entrar. Use ao terminar qualquer trabalho, antes de dar a tarefa por concluída.
---

# Fechar tarefa

A tarefa não está pronta porque o código funciona. Está pronta quando esta lista passa inteira.

## 1. Verificação

```bash
make check
```

Lint, verificação de tipos e testes das duas pastas **com cobertura**. **Falhou, não fechou.** Cobertura abaixo de 95% em `api/` ou `web/` é falha. Não comente teste, não afrouxe regra de lint, não baixe o limite de cobertura, não acrescente exclusão de cobertura e não use `any` para passar: corrija o que quebrou ou escreva o teste que falta.

Fechou um UC inteiro? Rode também `make test-e2e`.

## 2. Teste de toda feature nova

**Toda feature nova da tarefa tem teste**, criado na mesma tarefa. Confira pela tabela de "Testes" do `CLAUDE.md` da raiz: regra → unitário; comando ou trava → integração; tela ou componente → React Testing Library; UC completo → E2E em `e2e/`; bug → teste que falhava antes.

O nome cita o requisito:

```
RF55: recusa vincular gerente que já tem 3 equipes
```

Mexeu em comando de reserva ou em trava? Precisa de teste de integração — veja a skill `teste-de-concorrencia`.

## 3. Documentação

| Se | Então |
|---|---|
| mudou tabela, coluna, enum, índice ou restrição | atualize `docs/modelagem.md` |
| criou ou mudou um `code` de erro | atualize `docs/codigos-de-erro.md` e espelhe na API e no front |
| nomeou entidade, campo ou rota nova | acrescente em `docs/glossario.md` |
| mudou quem pode fazer o quê | atualize `docs/matriz-permissoes.md` |
| mudou um fluxo | atualize `docs/fluxos.md` |
| interpretou uma regra de negócio que o documento não dizia | registre em `docs/casos-de-uso.md` e avise, em vez de deixar a decisão só no código |
| tomou decisão de arquitetura | escreva uma ADR em `docs/adr/` |

**Sempre, ao fechar:** reveja também `README.md` (status, comandos, endereços), os `CLAUDE.md` e a `docs/arquitetura.md`, e corrija o que ficou velho. A tabela acima lista só os gatilhos mais comuns; a revisão vale mesmo quando nenhum deles se aplica. Na entrada do `history.md`, escreva o que foi atualizado ou que nada precisou mudar.

**ADR não se edita: se substitui.** O arquivo antigo fica, com o status apontando para o novo.

## 4. Roadmap

Em `tasks/<feature>/<CARD>-<nome>/roadmap.md`, marque o status da tarefa como `feito`, e em `markdown/roadmap.md` e `tasks/README.md` atualize a mesma linha. Surgiu trabalho novo? Acrescente na fase certa, com o UC/RF de origem — não deixe só no seu raciocínio.

## 4.1 Controle de PRs

Em `markdown/pull-requests.md`, na seção da fase: acrescente a linha do PR da entrega (branch, destino, tarefas, status) ou atualize o status de um PR existente. Promoção de `develop` para `main` vai na tabela "Promoções para `main`".

## 5. Histórico

**Toda alteração ou definição gera entrada** — código, documento, ADR, configuração, dependência ou decisão de conversa. Em `markdown/history.md`, uma entrada nova **no topo**, no mesmo commit (o hook `pre-commit` recusa sem ela):

```markdown
## AAAA-MM-DD — Título curto

**O que foi feito** — com UC/RF
**Decisões e ADRs** — o que foi decidido, e qual ADR
**Arquivos principais** — os que importam, não a lista toda
**Pendente** — o que ficou para trás, quebrado ou por validar
```

O campo **Pendente** é o mais importante: é o que a próxima sessão lê primeiro. Se não ficou nada pendente, escreva "nada".

## 6. Commit

Conventional Commits em português, citando o UC/RF. **Cabeçalho com no máximo 100 caracteres**, escopo obrigatório, sem ponto final. O hook `commit-msg` confere (ADR 0010); nunca use `--no-verify`.

```
feat(reservas): aprovar reserva pendente (UC16)
fix(equipes): reconferir limite de 3 equipes no aceite (RNF24)
docs(modelagem): restrição de exclusão e índices parciais
```

Tipos: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `build`, `ci`, `perf`, `style`, `revert`.
Escopos: `reservas`, `recursos`, `equipes`, `usuarios`, `acesso`, `notificacoes`, `auditoria`, `configuracoes`, `infra`, `docs`, `testes`, `ui`.

Na branch `develop`. Nunca direto na `main`.

## 7. Última checagem

- [ ] `make check` passou, com cobertura ≥ 95% em `api/` e `web/`
- [ ] toda feature nova tem teste, e o nome cita o requisito
- [ ] UC completo tem teste E2E em `e2e/`
- [ ] documentação revisada e atualizada (`README.md`, `docs/`, `CLAUDE.md`), com o `history.md` dizendo o que mudou ou que nada precisou
- [ ] ADR nova se houve decisão de arquitetura
- [ ] `roadmap.md` da tarefa (`tasks/<feature>/<CARD>-<nome>/roadmap.md`) e `markdown/roadmap.md` com a tarefa marcada
- [ ] `pull-requests.md` com o PR da entrega e o status atual
- [ ] `history.md` com a entrada nova no topo, inclusive o que ficou pendente
- [ ] mensagem de commit com cabeçalho de até 100 caracteres
- [ ] nada de segredo, `.env` ou credencial no commit
