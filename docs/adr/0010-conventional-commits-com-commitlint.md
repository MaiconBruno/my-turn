# 0010 — Conventional Commits validados por commitlint e hooks do husky

- **Status:** aceita
- **Data:** 2026-12-08

## Contexto

O formato de commit (Conventional Commits em português, citando UC/RF) estava só escrito no `CLAUDE.md`. Regra que depende de memória envelhece. Além disso, o time quer que **toda alteração ou definição do projeto gere uma entrada em `markdown/history.md`**.

## Decisão

- **`package.json` na raiz**, privado, só com ferramentas de repositório: `husky`, `@commitlint/cli` e `@commitlint/config-conventional`. Código continua só em `api/` e `web/`.
- **`commitlint.config.mjs`** valida toda mensagem:
  - cabeçalho com **no máximo 100 caracteres**; linhas do corpo e do rodapé também;
  - tipos: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `build`, `ci`, `perf`, `style`, `revert`;
  - escopo **obrigatório**, da lista fechada do `CLAUDE.md`;
  - descrição sem ponto final e sem regra de caixa (siglas como `UC16` e `RNF06`).
- **Hooks do husky** em `.husky/`:
  - `commit-msg` roda o commitlint;
  - `pre-commit` recusa o commit se `markdown/history.md` não estiver entre os arquivos do commit.

## Alternativas descartadas

| Alternativa | Por que não |
|---|---|
| **Só a regra escrita** | Já era assim, e não há quem confira. |
| **Validar só no CI** | O erro aparece depois do push, quando corrigir exige reescrever histórico. |
| **lefthook** | Bom, mas é binário externo; husky já vem pelo `npm install` sem passo extra. |
| **commitizen (assistente interativo)** | A IA e o time escrevem a mensagem direto; o que falta é conferência, não assistente. |
| **Histórico gerado do `git log`** | O `history.md` guarda o que o `git log` não guarda: decisão, motivo e o que ficou pendente. |

## Consequências

- Depois de clonar: `npm install` na raiz instala os hooks (script `prepare`).
- Escopo novo exige mudar `commitlint.config.mjs` **e** a lista do `CLAUDE.md` no mesmo commit.
- Todo commit carrega a entrada do histórico. Commit puramente mecânico (formatação, versão de dependência) ainda assim registra uma linha.
- `git commit --no-verify` é proibido para a IA e desencorajado para pessoas.
