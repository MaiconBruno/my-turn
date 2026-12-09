# BE-30 · Corrigir o limite de tentativas de login — roadmap

- **Status:** em revisão
- **Fase:** 3
- **Roadmap geral:** [markdown/roadmap.md](../../../markdown/roadmap.md), item 3.13
- **Card:** [card.md](card.md)

## Entregas

- [x] Somar um limite por IP no login, considerando que numa empresa muita gente sai pelo mesmo IP
- [x] Teste que falha hoje: e-mails diferentes tentados do mesmo IP

- [x] Definir o limite por e-mail, somado ao de IP + e-mail (um limite só por e-mail permite a um terceiro travar o login de outra pessoa)
- [x] Ajustar `common/rate-limit` e as variáveis de ambiente
- [x] Atualizar a tabela e o texto da arquitetura 6.1
- [x] Teste que falha hoje: a mesma conta tentada de IPs diferentes
