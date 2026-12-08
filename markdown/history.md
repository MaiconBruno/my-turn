# Histórico

Uma entrada por sessão de trabalho, **a mais recente no topo**. É a memória do projeto entre sessões: uma sessão nova lê o topo daqui e sabe onde paramos.

Formato de cada entrada: data · o que foi feito (com UC/RF) · decisões e ADRs · arquivos principais · o que ficou pendente.

---

## 2026-12-08 — Estrutura inicial e contexto do projeto

**O que foi feito** (fase 0 do roadmap, tarefas 0.1 a 0.11)

- Repositório criado, com `main` e `develop`. `develop` é a branch de trabalho.
- Árvore de pastas da raiz, de `api/` e de `web/`, conforme a seção 3 da arquitetura. **Nenhum código ou tela**: só estrutura e documentação.
- `README.md`: proposta do sistema, stack, portas, estrutura e convenções.
- `CLAUDE.md` em três níveis (raiz, `api/`, `web/`), cada um com as regras daquele escopo e apontando para `docs/`.
- Os três documentos de levantamento entraram em `docs/`: `casos-de-uso.md` (v0.6), `requisitos.md` (v0.4) e `arquitetura.md` (v0.3). As referências internas a `claude/` foram trocadas por `docs/`.
- Documentos novos:
  - `docs/modelagem.md` — UML do banco, com os ajustes da seção 10 da arquitetura **já aplicados** (`is_exclusive`, restrição de exclusão, enums, índices únicos parciais);
  - `docs/fluxos.md` — diagrama de casos de uso por ator, máquina de estados da reserva e sequência dos fluxos principais;
  - `docs/matriz-permissoes.md` — quem pode o quê, por perfil e escopo de equipe (RNF02);
  - `docs/codigos-de-erro.md` — catálogo de `code`, HTTP e mensagem, com origem no requisito;
  - `docs/glossario.md` — português ↔ inglês, com lista de termos proibidos.
- `markdown/roadmap.md` — 9 fases, da infraestrutura ao fechamento, cada tarefa ligada a UC/RF.
- `.claude/settings.json` e as 6 skills do projeto em `.claude/skills/`.

**Decisões e ADRs**

Oito ADRs escritas, registrando o que já estava decidido nos documentos e o que foi fechado agora:

| ADR | Decisão |
|---|---|
| 0001 | SPA com React + Vite + TanStack, não Next.js |
| 0002 | Uma instância da API, sem Redis, fila ou WebSocket |
| 0003 | Concorrência com travas no Postgres + restrição de exclusão |
| 0004 | CQRS por pastas, no mesmo banco, sem `@nestjs/cqrs` |
| 0005 | Estados como enums do Postgres |
| 0006 | Sessão em cookie `httpOnly` com JWT, usuário relido a cada requisição |
| 0007 | Nada é apagado: inativação, bloqueio e anonimização |
| 0008 | Cloudflare Pages para o front publicado, Mailpit no local |

Duas decisões da seção 13 da arquitetura foram **assumidas** ao escrever a modelagem, e precisam de confirmação:

- **ponto 3** — trocar ou redefinir a senha encerra as outras sessões. Virou a coluna `USERS.session_version` (ADR 0006). Se for descartada, a coluna sai.
- **ponto 5** — os ajustes de modelagem da seção 10 estão aplicados em `docs/modelagem.md`.

**Pendente**

- Tarefa 0.12: fechar com o time os 9 pontos da seção 13 da arquitetura. O mais urgente é o **ponto 1**, calendário próprio com Shadcn ou biblioteca pronta, porque afeta a fase 5.
- Nada começa na fase 1 antes disso.
