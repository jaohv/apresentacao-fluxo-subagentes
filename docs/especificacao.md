# Especificação — conflito de horário e agenda do dia

## 1. Objetivo
Impedir duas reservas da mesma sala em horários que se sobrepõem (A) e deixar ver a agenda do dia
de cada sala, para escolher um horário livre (B).

## 2. Partes

### Parte A — Bloquear sala ocupada (dev-a)
Entrega: `criarReserva` recusa reserva que se sobrepõe a outra da mesma sala.
Arquivos: `src/services/reservas.service.js` (seção "Criação e validações"), `src/erros.js` (novo `ErroConflito`, status 409), `tests/`.
Regra decidida pelo team-lead: horários que só encostam (10:00–11:00 e 11:00–12:00) **não** conflitam.

- **A1** Dado a Sala Guaíba reservada de 09:00 às 10:00 em 10/12, Quando alguém reserva a Sala Guaíba de 09:30 às 10:30 em 10/12, Então a API responde 409 e a reserva não é gravada.
- **A2** Dado a mesma reserva de 09:00 às 10:00, Quando alguém reserva a Sala Guaíba de 10:00 às 11:00, Então a reserva é criada (201).
- **A3** Dado a Sala Guaíba reservada de 09:00 às 10:00, Quando alguém reserva outra sala no mesmo horário, Então a reserva é criada (201).
- **A4** Dado um conflito, Quando a API recusa, Então a mensagem diz sala, horário ocupado e o que fazer. Ex.: "A Sala Guaíba já está reservada das 09:00 às 10:00. Escolha outro horário."

(A4 cobre só a mensagem; A1 só o status. Regra de sobreposição: `inicioNovo < fimExistente && fimNovo > inicioExistente`, mesma sala e mesmo dia.)

### Parte B — Agenda do dia por sala (dev-b)
Entrega: endpoint + tela com horários ocupados e livres.
Arquivos: `src/services/reservas.service.js` (seção "Consultas"), `src/routes/api.routes.js`, `public/`, `tests/`.
Contrato sugerido: `GET /api/salas/:id/agenda?data=AAAA-MM-DD` → 200 `{ sala, data, reservas: [{id, titulo, responsavel, inicio, fim}] }` ordenadas por início; 404 sala inexistente; 400 se `data` faltar ou for inválida.

- **B1** Dado a Sala Guaíba com reservas 09:00–10:00 e 14:00–15:00 em 10/12 e outra em 11/12, Quando se consulta a agenda da Guaíba em 10/12, Então voltam só as duas reservas de 10/12, ordenadas por início.
- **B2** Dado uma sala sem reservas em 10/12, Quando se consulta a agenda, Então volta lista vazia (200) e a tela mostra "Sala livre o dia todo".
- **B3** Dado a agenda aberta na tela, Quando ela carrega, Então cada reserva aparece com horário, título e responsável, em ordem de horário, e a pessoa escolhe sala e data.
- **B4** Dado `data` ausente ou inválida, Quando se consulta a agenda, Então a API responde 400 com mensagem dizendo o formato esperado.

## 3. Pontos de contato
- `src/services/reservas.service.js`: A mexe em "Criação e validações", B em "Consultas" (EDITANDO/LIBERADO).
- `src/erros.js`: só A.
- `src/routes/api.routes.js`: só B. `public/`: só B (tela pode sugerir horário livre ao reservar — ver dúvida 4).
- Possível reuso: função de "reservas da sala no dia" (B) que A também usaria para checar conflito — dono: B escreve, A usa, se combinarem no contrato.

## 4. Dúvidas (RESOLVIDAS pelo team-lead: opção A nas 4; itens 2 e 4 viram pendência no PR)
1. **Horário de funcionamento / "livre" na tela.** O contexto não define expediente. Opções: (a) mostrar só as reservas e deixar livre implícito; (b) grade com expediente fixo. Recomendo (a): não inventa horário e é o mínimo.
2. **Reserva no passado** (data/hora já passada): permitir ou bloquear? Não consta em lugar nenhum. Recomendo não mexer agora (fora do pedido); vira pendência no PR.
3. **Agenda sem `data`**: 400 (A spec assume isso) ou assumir hoje? Recomendo 400: explícito e sem fuso/relógio.
4. **Integração tela de reserva x agenda**: a tela de agenda deve levar ao formulário com horário pré-preenchido? Recomendo não: pedido só diz "ver para escolher".
