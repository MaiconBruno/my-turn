# Pendências para a pessoa responsável

Quando uma for resolvida, apague a linha daqui e registre no [histórico](history.md).

## 1. Conferências que dependem de uma pessoa

- **Celular real, 320 a 414 px (FE-16, RNF14).** A largura de 320 px é conferida por `e2e/tests/responsive.spec.ts`; falta o toque, o teclado do aparelho e os navegadores reais.
- **Leitor de tela (FE-18, RNF14):** mapa, popup de confirmação, passos da reserva e a frase de unidades livres.
- **Telas novas:** mesa e sala em pé com mais de 8 lugares, a caixa de equipamentos, o tipo de estação no cadastro e as cadeiras "a confirmar".

## 2. Só você executa

- **INF-06 (8.6):** publicação no Cloudflare Pages.

## 3. Anotado, sem ação

- O `error_log` do Nginx não mascara o nome buscado quando a API está fora do ar (a máscara vale só para o log de acesso).
- A saudação do menu e os desenhos 3D são só visuais e não têm requisito próprio.
- Os testes de integração emitem o aviso do `pg` "Calling client.query() when the client is already executing a query", que vira erro no `pg` 9. Vale tratar antes de atualizar essa dependência.
- A anonimização apaga o nome completo e o e-mail dos motivos. Escapam apelido, só o primeiro nome e grafia sem acento. Em sentido contrário, um nome igual dentro de um nome maior ("Maria Silva" em "Maria Silva Santos") ou um nome de uma palavra usado como palavra comum, com a mesma caixa, também é trocado, sem volta.
- Com um nome presente em milhares de textos, a anonimização pode passar do tempo da transação e falhar sem alterar nada. Fora do volume previsto.
- As telas do administrador (15-recursos-admin, 16-configuracoes, 17-auditoria) ainda não foram capturadas em PNG: o login de admin foi feito no navegador da aplicação, mas a captura com Playwright precisa de uma senha de teste atual.
- Cada visita de colaborador a `/reservas` (ou a `/equipes`) gera um registro "Recusa por regra" na auditoria, porque o 403 de `/api/teams/options` é auditado. Ruído a tratar junto com o item 403.
- O filtro de período das reservas não permite filtrar só "até uma data" (confirmado na tela: só "Próximas e em andamento" e "Anteriores").
- Depois de editar o nome da equipe, o foco do teclado não volta ao lápis (não reconfirmado nesta rodada).
- Em "Nova reserva", depois de reservar um lugar de sala com 12 lugares, o mapa passa a mostrar "0 de 12 lugares livres" para o mesmo horário, enquanto a reserva aguarda aprovação. Confirmar com a pessoa responsável se o esperado é bloquear o horário inteiro (ADR 0016).
- `/reservas` do colaborador dispara `GET /api/teams/options`, que responde 403 (aparece no console do navegador). O filtro de equipe não deveria ser carregado para esse perfil.
