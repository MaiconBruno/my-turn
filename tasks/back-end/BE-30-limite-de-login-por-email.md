# BE-30 · Corrigir o limite de tentativas de login

- **Status:** a fazer
- **Área:** Back-end
- **Fase:** 3
- **Roadmap:** 3.13
- **Origem:** arquitetura 6.1, UC01
- **Depende de:** [BE-09](../back-end/BE-09-autorizacao.md)

> Correção pendente. A chave do limite é "IP + e-mail", como na tabela da arquitetura 6.1, então trocar de IP libera 5 novas tentativas na mesma conta. O texto da mesma seção diz que isso deveria ser impedido.

## Entregas

- [ ] Definir o limite por e-mail, somado ao de IP + e-mail (um limite só por e-mail permite a um terceiro travar o login de outra pessoa)
- [ ] Ajustar `common/rate-limit` e as variáveis de ambiente
- [ ] Atualizar a tabela e o texto da arquitetura 6.1
- [ ] Teste que falha hoje: a mesma conta tentada de IPs diferentes

## Pronto quando

Testes de cada regra e de cada recusa, citando o UC/RF/RNF.

E a definição de pronto do [CLAUDE.md](../../CLAUDE.md).
