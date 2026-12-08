// Conventional Commits do Falqon. Regras em CLAUDE.md (seção "Commits e branches")
// e na ADR 0010. Mensagem em português, citando o UC/RF/RNF quando houver.
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Cabeçalho inteiro (tipo + escopo + descrição) em no máximo 100 caracteres.
    'header-max-length': [2, 'always', 100],
    'body-max-line-length': [2, 'always', 100],
    'footer-max-line-length': [2, 'always', 100],
    'type-enum': [
      2,
      'always',
      ['feat', 'fix', 'docs', 'refactor', 'test', 'chore', 'build', 'ci', 'perf', 'style', 'revert'],
    ],
    'scope-enum': [
      2,
      'always',
      [
        'reservas',
        'recursos',
        'equipes',
        'usuarios',
        'acesso',
        'notificacoes',
        'auditoria',
        'configuracoes',
        'infra',
        'docs',
        'testes',
        'ui',
      ],
    ],
    'scope-empty': [2, 'never'],
    // Descrição em português: siglas como UC16 e RNF06 não podem ser barradas por caixa.
    'subject-case': [0],
    'subject-full-stop': [2, 'never', '.'],
  },
};
