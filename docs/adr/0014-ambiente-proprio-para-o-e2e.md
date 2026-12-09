# 0014 — O E2E roda num ambiente próprio e descartável (complementa a 0009)

- **Status:** proposta
- **Data:** 2026-12-08
- **Contexto:** o sistema tem um único administrador (RF07). A ADR 0009 põe o Playwright contra o ambiente do `make up`, onde o E2E criava administradores a cada execução. Com um só, ele teria de tomar a conta usada no desenvolvimento e trocar a senha dela.
- **Decisão:** o `make test-e2e` sobe o mesmo compose como outro projeto (`falqon-e2e`), em outras portas e com volume próprio, e apaga tudo ao final. O seed do E2E não cria administrador: reaproveita o do seed principal, e só roda nesse ambiente (`E2E_STACK=1`). O resto da ADR 0009 continua valendo.
- **Alternativas descartadas:**
  - *Reescrever a conta do admin no banco de desenvolvimento e restaurar depois:* uma execução interrompida deixa a senha trocada.
  - *Manter administradores extras só para teste:* contraria o RF07.
- **Consequências:** o E2E parte sempre de um banco limpo e não deixa dados no de desenvolvimento; não exige mais `make up` antes. Custa o tempo de subir e derrubar os containers, e os dois projetos do Playwright dividem a mesma conta de administrador.
