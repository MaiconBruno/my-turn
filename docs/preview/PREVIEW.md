<h2 align="center">Falqon My Turn em imagens</h2>
<p align="center">Reserva de salas, estações de trabalho, veículos e equipamentos, do login à aprovação.</p>

<p align="center"><img src="03-inicio-colaborador.png" alt="Início do colaborador com as próximas reservas" width="100%"></p>

Capturas do ambiente de desenvolvimento (`make seed-dev`), com dados fictícios, na ordem do fluxo.

## 1. Acesso

| Login | Recuperação de senha |
| :---: | :---: |
| <img src="01-login.png" alt="Login"> | <img src="02-esqueci-senha.png" alt="Esqueci minha senha"> |

## 2. Início e catálogo

| Início do colaborador | Categorias de recursos | Salas |
| :---: | :---: | :---: |
| <img src="03-inicio-colaborador.png" alt="Início com as próximas reservas"> | <img src="04-catalogo-recursos.png" alt="Categorias"> | <img src="04b-catalogo-salas.png" alt="Salas com andar e capacidade"> |

| Agenda do recurso |
| :---: |
| <img src="05-detalhe-recurso.png" alt="Agenda semanal da sala"> |

## 3. Nova reserva, passo a passo

A reserva de sala e de estação acontece em "Nova reserva" (ADR 0019): passos no topo, recurso, data e horário, e o mapa do espaço antes de confirmar. A agenda fica só em `/recursos/$id`.

| 1. Categoria | 2. Recurso | 3. Data e horário |
| :---: | :---: | :---: |
| <img src="06-nova-reserva.png" alt="Escolha da categoria"> | <img src="06b-nova-reserva-recurso.png" alt="Escolha do recurso"> | <img src="06c-nova-reserva-horario.png" alt="Escolha de data e horário"> |

### 4. Escolha o lugar no mapa da sala

<p align="center"><img src="06d-mapa-de-lugares.png" alt="Mapa da sala com 12 lugares, 11 livres" width="100%"></p>

Uma sala individual usa o mesmo mapa, com um lugar só:

<p align="center"><img src="06e-mapa-sala-individual.png" alt="Mapa da cabine de uma pessoa" width="100%"></p>

## 4. Acompanhamento

| Minhas reservas | Alterar ou cancelar |
| :---: | :---: |
| <img src="07-minhas-reservas.png" alt="Minhas reservas"> | <img src="08-detalhe-reserva.png" alt="Detalhe da reserva"> |
| **Notificações** | **Meu perfil** |
| <img src="09-notificacoes.png" alt="Notificações"> | <img src="10-perfil.png" alt="Perfil"> |

## 5. Gestão (gerente)

| Início | Pendências |
| :---: | :---: |
| <img src="11-inicio-gerente.png" alt="Início do gerente"> | <img src="12-aprovacoes-pendentes.png" alt="Pendências"> |
| **Equipes** | **Usuários e convites** |
| <img src="13-equipes.png" alt="Equipes"> | <img src="14-usuarios.png" alt="Usuários"> |
| **Reservas da equipe** | **Detalhe da equipe** |
| <img src="20-reservas-da-equipe.png" alt="Reservas da equipe"> | <img src="21-detalhe-equipe.png" alt="Detalhe da equipe"> |

## 6. Administrador

| Recursos | Configurações |
| :---: | :---: |
| <img src="15-recursos-admin.png" alt="Recursos do administrador"> | <img src="16-configuracoes.png" alt="Configurações"> |
| **Auditoria** | **Usuários** |
| <img src="17-auditoria.png" alt="Auditoria"> | <img src="22-usuarios-admin.png" alt="Usuários do administrador"> |
| **Equipes** | **Veículos** |
| <img src="23-equipes-admin.png" alt="Equipes do administrador"> | <img src="24-recursos-veiculos-admin.png" alt="Recursos da categoria veículo"> |

## 7. No celular

<p align="center">
  <img src="18-mobile-inicio.png" alt="Início no celular" width="280">
  &nbsp;&nbsp;
  <img src="19-mobile-recursos.png" alt="Catálogo no celular" width="280">
</p>
