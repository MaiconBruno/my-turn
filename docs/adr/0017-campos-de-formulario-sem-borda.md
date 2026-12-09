# 0017 — Campos de formulário sem borda

- **Status:** aceita (2026-12-09, pela pessoa responsável)
- **Data:** 2026-12-09
- **Contexto:** os cartões já são sem borda, com sombra leve e cantos quase retos (ADR 0015). Os campos de formulário ainda têm borda (`border-input`, `#8f8f8f`), escolhida de propósito para cumprir o contraste de contorno de 3:1 do RNF32 (WCAG 1.4.11). A pessoa responsável quer os campos no mesmo padrão dos cartões. Sem borda, o contorno some, e o RNF32 precisa de outra forma de ser atendido.
- **Decisão:**
  - `Field`, `SelectField` e um novo `Textarea` ficam em `components/shared/`, sem borda, com `shadow-card` leve e `rounded-sm` (quase quadrado). `components/ui/` continua sem edição manual (ADR 0015).
  - **Contraste sem borda:** o campo ganha fundo próprio, mais escuro que a superfície do cartão, com razão de pelo menos 3:1 contra ela; se o par não chegar a 3:1, o campo mantém um contorno só no estado de foco e de erro. O anel de foco continua visível (WCAG 2.4.7). Os pares novos entram em `contrast.test.ts`.
  - Erro: mensagem em texto com `aria-invalid`, além da cor.
  - **Esta ADR substitui a parte da 0015 que mantém `input` escuro como borda de campo.** O resto da 0015 segue valendo.
- **Alternativas descartadas:**
  - *Manter a borda:* ignora o pedido e deixa campos e cartões em dois padrões.
  - *Só a sombra como contorno:* sombra não conta como contraste de componente em 1.4.11 e some em telas de baixo brilho.
  - *Radix Select:* continua descartado pela 0015.
- **Consequências:**
  - Um ponto único (`Field`, `SelectField`, `Textarea`) muda todos os formulários; os testes de componente que dependem de classe de borda são ajustados.
  - Se o fundo do campo não atingir 3:1 sem ficar pesado, aceitamos o contorno só no foco e registramos como exceção no teste de contraste.
  - Revisitar se a paleta de marca mudar.
  - **Resultado na implementação (R.9):** o fundo `field` (`#efeff1`) fica em cerca de 1,1:1 contra o cartão, abaixo do 3:1 do WCAG 1.4.11 para o campo em repouso; ficou como exceção aceita e registrada em `contrast.test.ts`. O texto, o apoio e o erro passam de 4.5:1 sobre o campo, e o anel de foco e o de erro, de 3:1. A borda do `ui/checkbox` gerado pela CLI segue como está.
