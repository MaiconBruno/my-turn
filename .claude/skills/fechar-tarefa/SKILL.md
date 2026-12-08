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

Lint, verificação de tipos e testes das duas pastas. **Falhou, não fechou.** Não comente teste, não afrouxe regra de lint e não use `any` para passar: corrija o que quebrou.

## 2. Teste da regra

Toda regra implementada tem teste, com o nome citando o requisito:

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

**ADR não se edita: se substitui.** O arquivo antigo fica, com o status apontando para o novo.

## 4. Roadmap

Em `markdown/roadmap.md`, marque a tarefa como `feito`. Surgiu trabalho novo? Acrescente na fase certa, com o UC/RF de origem — não deixe só no seu raciocínio.

## 5. Histórico

Em `markdown/history.md`, uma entrada **no topo**:

```markdown
## AAAA-MM-DD — Título curto

**O que foi feito** — com UC/RF
**Decisões e ADRs** — o que foi decidido, e qual ADR
**Arquivos principais** — os que importam, não a lista toda
**Pendente** — o que ficou para trás, quebrado ou por validar
```

O campo **Pendente** é o mais importante: é o que a próxima sessão lê primeiro. Se não ficou nada pendente, escreva "nada".

## 6. Commit

Conventional Commits em português, citando o UC/RF:

```
feat(reservas): aprovar reserva pendente (UC16)
fix(equipes): reconferir limite de 3 equipes no aceite (RNF24)
docs(modelagem): restrição de exclusão e índices parciais
```

Tipos: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`.
Escopos: `reservas`, `recursos`, `equipes`, `usuarios`, `acesso`, `notificacoes`, `auditoria`, `configuracoes`, `infra`, `docs`.

Na branch `develop`. Nunca direto na `main`.

## 7. Última checagem

- [ ] `make check` passou
- [ ] teste da regra existe e cita o requisito
- [ ] `docs/` atualizado se a regra ou a modelagem mudou
- [ ] ADR nova se houve decisão de arquitetura
- [ ] `roadmap.md` com a tarefa marcada
- [ ] `history.md` com a entrada no topo, inclusive o que ficou pendente
- [ ] nada de segredo, `.env` ou credencial no commit
