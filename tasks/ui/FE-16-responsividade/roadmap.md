# FE-16 · Revisão de responsividade — roadmap

- **Status:** em revisão (conferência em celular real pendente)
- **Fase:** 8
- **Roadmap geral:** [markdown/roadmap.md](../../../markdown/roadmap.md), item 8.1
- **Card:** [card.md](card.md)

## Entregas

- [x] Varredura de código de todas as telas por largura fixa, grade sem quebra e rolagem horizontal: formulários já usam `sm:grid-cols-*`, a agenda semanal rola na horizontal, sino e diálogos têm largura máxima, `pre` da auditoria rola
- [x] Correção: a linha de horários de funcionamento (`BusinessHoursForm`, ~392 px (mais que os 248 px úteis em 320 px)) estourava a tela de 320 px; agora o rótulo ocupa a linha inteira no celular e cada horário cai na sua linha
- [x] E2E em 320 px (`e2e/tests/responsive.spec.ts`): telas do administrador, acesso e mapa sem rolagem horizontal; corrigidos o e-mail longo em Usuários, convites e equipe, e o calendário que passava do cartão
- [ ] **Conferência visual em celular real (320 a 414 px), feita pela pessoa responsável:** não foi feita aqui, não há navegador neste ambiente; a revisão acima é só de código
