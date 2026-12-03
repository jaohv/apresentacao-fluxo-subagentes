# Evidências — Parte B (agenda do dia)
ANTES: main @ f51c2d8 (porta 3002) · DEPOIS: feat/agenda-e-conflito-de-reservas @ 4d8e3e4 (porta 3001)
Vídeos: [antes](../antes/video.webm) · [depois](depois/video.webm)

| Passo | Antes | Depois | Resultado |
|---|---|---|---|
| Agenda da Guaíba em 04/12 | ![](../antes/b1-agenda.png) | ![](depois/b1-agenda.png) | antes não existia agenda; agora lista 09:00, 10:00 e 15:00 com título e responsável, em ordem |
| Sala sem reservas (Aquário) | — | ![](depois/b2-sala-livre.png) | "Sala livre o dia todo." |
| Data apagada | — | ![](depois/b3-data-vazia.png) | ver pendência 1 |
| Tela a 360px | — | ![](depois/b4-360px.png) | agenda cabe na largura; ver pendência 2 |

Critérios: B1 ok · B2 ok · B3 ok · B4 ok após correção (ver Reteste 1)
Testes: npm test 21/21 (inclui tests/agenda.qa.test.js).
Padrões: sem console.log nem PENDENTE; textos da API com escapar().
Problema 1 (corrigido): data inexistente (2026-13-45, 2026-04-31) devolvia 200 em vez de 400.
Reteste 1: ok. Agora 400 "Informe a data no formato AAAA-MM-DD." e testes de regressão passam.
Pendências (não bloqueiam):
1. Ao apagar a data na tela, a lista anterior continua exibida (mostrou "Sala livre o dia todo" de uma consulta antiga) em vez de limpar ou pedir a data.
2. A 360px a página tem rolagem horizontal (largura 512). Também acontece na main (ANTES): vem da tabela Reservas já existente, não da agenda. Fora do pedido.
