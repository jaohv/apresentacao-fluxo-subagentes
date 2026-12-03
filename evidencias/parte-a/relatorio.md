# Evidências — Parte A (conflito de horário)
ANTES: main @ f51c2d8 (porta 3002; a 3000 estava ocupada por outro processo) · DEPOIS: feat/agenda-e-conflito-de-reservas @ 1a921a1 (porta 3001)
Vídeos: [antes](../antes/video.webm) · [depois](depois/video.webm)

| Passo | Antes | Depois | Resultado |
|---|---|---|---|
| Preencher Guaíba 04/12 09:30–10:30 | ![](../antes/a1-reserva-conflitante.png) | ![](depois/a1-reserva-conflitante.png) | mesmo formulário |
| Enviar | ![](../antes/a2-resultado.png) | ![](depois/a2-resultado.png) | antes gravava a reserva sobreposta; agora a tela mostra "A Sala Guaíba já está reservada em 04/12 das 09:00 às 10:00. Escolha outro horário ou outra sala." e a tabela não ganha linha |

Critérios: A1 ok · A2 ok (teste) · A3 ok (teste) · A4 ok (mensagem difere do exemplo da spec: inclui a data e "ou outra sala"; texto definido pela ux, claro e completo)
Testes: npm test 19/19 (3 casos de borda do QA em tests/conflito.qa.test.js: termina no meio, encostado antes, idêntica).
Padrões: sem console.log nem PENDENTE no diff de src/public; regra no service, rota fina.
Problemas: nenhum.
Obs: o erro 409 aparece no console do navegador (esperado, resposta de rede) e há 1 erro de favicon.
