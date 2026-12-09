# R.7 · Toast de sucesso e erro com sonner — roadmap

- **Status:** em revisão (branch `feat/ui-r7-toast-sonner`, derivada da do R.5, que já contém o R.9)
- **Fase:** Redesenho visual (ADR 0015)
- **Roadmap geral:** [markdown/roadmap.md](../../../markdown/roadmap.md), item R.7
- **Card:** [card.md](card.md)

## Entregas

- [x] `sonner` instalado com `npm install` (o bloqueio `EALLOWSCRIPTS` não se repetiu)
- [x] `Toaster` em `App` (vale também fora do `AppShell`) e `lib/notify.ts` (`notifySuccess`); `useAction` aceita a mensagem de sucesso como 3º argumento
- [x] Mensagens de sucesso soltas trocadas por toast: limites salvos, nome salvo, senha alterada (perfil) e reserva alterada. **Ficam inline:** erros de regra (`ErrorAlert`, junto do campo), o aviso de convite com e-mail que não saiu, e as mensagens de página de recuperação de senha
- [x] `notify.test.tsx`, teste da vitrine e testes de tela ajustados; `toast.dismiss()` no `afterEach` do setup; E2E do admin (limites) e do colaborador (recuperação de senha, UC24) leem o texto em vez de `role=status`, porque o toast também é um `status` e dura 4 s

## Pendências conhecidas

- E2E (`make test-e2e`) não rodou aqui; as asserções do admin (`Limites salvos.`) e do colaborador (UC24) foram trocadas para texto; o `Toaster` não tem ícone nem cor de sucesso (só o texto), e o toast de senha no perfil dura 4 s, em vez do aviso inline que ficava.
- Erro de regra em toast: não feito de propósito, para não duplicar o `ErrorAlert`; decidir se a pessoa responsável quer isso.
