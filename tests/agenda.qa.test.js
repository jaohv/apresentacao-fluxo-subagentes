// agenda.qa.test.js
// Casos de borda da Parte B escritos pelo QA (complementam tests/agenda.test.js).

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

process.env.DB_PATH = path.join(os.tmpdir(), `agenda-qa-teste-${process.pid}.json`);

const app = require('../src/server');
const store = require('../src/store');

let servidor;
let base;

before(async () => {
  servidor = app.listen(0);
  await new Promise((resolve) => servidor.once('listening', resolve));
  base = `http://127.0.0.1:${servidor.address().port}/api`;
});

after(() => servidor.close());

beforeEach(() => store.resetar());

test('[Parte B, critério 4] dado data com formato certo mas inexistente (2026-13-45), quando consulta a agenda, então 400 com o formato esperado', async () => {
  const resposta = await fetch(`${base}/salas/1/agenda?data=2026-13-45`);
  const corpo = await resposta.json();
  assert.equal(resposta.status, 400);
  assert.match(corpo.erro, /AAAA-MM-DD/);
});

test('[Parte B, critério 4] dado dia 31 de um mês de 30 dias (2026-04-31), quando consulta a agenda, então 400', async () => {
  const resposta = await fetch(`${base}/salas/1/agenda?data=2026-04-31`);
  assert.equal(resposta.status, 400);
});
