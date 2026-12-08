# BE-30 · Corrigir o limite de tentativas de login

- **Status:** a fazer
- **Área:** Back-end
- **Fase:** 3
- **Roadmap:** 3.13
- **Origem:** arquitetura 6.1, UC01
- **Depende de:** [BE-09](../back-end/BE-09-autorizacao.md)

> Correção pendente. A chave do limite é "IP + e-mail", como na tabela da arquitetura 6.1, então trocar de IP libera 5 novas tentativas na mesma conta. O texto da mesma seção diz que isso deveria ser impedido.

> Segunda lacuna, apontada na [revisão do PR #8](https://github.com/MaiconBruno/my-turn/pull/8#issuecomment-7530758254): a chave "IP + e-mail" substitui o limite por IP. Um mesmo IP tentando 50 e-mails diferentes recebe 50 respostas 401 e nenhum 429.

## Entregas

- [ ] Somar um limite por IP no login, considerando que numa empresa muita gente sai pelo mesmo IP
- [ ] Teste que falha hoje: e-mails diferentes tentados do mesmo IP

- [ ] Definir o limite por e-mail, somado ao de IP + e-mail (um limite só por e-mail permite a um terceiro travar o login de outra pessoa)
- [ ] Ajustar `common/rate-limit` e as variáveis de ambiente
- [ ] Atualizar a tabela e o texto da arquitetura 6.1
- [ ] Teste que falha hoje: a mesma conta tentada de IPs diferentes

## Pronto quando

Testes de cada regra e de cada recusa, citando o UC/RF/RNF.

E a definição de pronto do [CLAUDE.md](../../CLAUDE.md).
