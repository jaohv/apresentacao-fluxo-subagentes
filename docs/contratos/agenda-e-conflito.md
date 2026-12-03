# Contrato — conflito de horário (A) + agenda do dia (B)

| Arquivo | Trecho | Dono | O outro |
|---|---|---|---|
| src/services/reservas.service.js | criarReserva / validações | dev-a | não edita |
| src/erros.js | ErroConflito | dev-a | só chama |
| src/services/agenda.service.js (novo) | tudo | dev-b | não edita |
| src/routes/api.routes.js | GET /salas/:id/agenda | dev-b | EDITANDO/LIBERADO se precisar |
| public/index.html, public/agenda.js (novo), public/style.css | seção agenda | dev-b | não edita |
| public/app.js | só se dev-a precisar | dev-a (avisa antes) | dev-b não edita |

## Funções compartilhadas
- Nenhuma. A agenda lê reservas via `store`/`listarReservas` (já existe), sem depender da Parte A.

## Arquivos só de um dev
- dev-a: tests/conflito.test.js
- dev-b: tests/agenda.test.js, src/services/agenda.service.js, public/agenda.js
