// agenda.test.js
// Testes da Parte B: agenda do dia por sala.

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

process.env.DB_PATH = path.join(os.tmpdir(), `agenda-teste-${process.pid}.json`);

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

// Grava reservas direto no store, sem passar pela regra da Parte A.
function gravarReservas(reservas) {
  const db = store.ler();
  db.reservas = reservas.map((r, i) => ({ id: i + 1, titulo: 'Reunião', responsavel: 'Ana', ...r }));
  store.salvar(db);
}

test('[Parte B, critério 1] dado reservas em dias e salas diferentes, quando consulta a agenda, então vem só a sala e o dia pedidos em ordem', async () => {
  gravarReservas([
    { salaId: 1, inicio: '2030-05-10T14:00', fim: '2030-05-10T15:00' },
    { salaId: 1, inicio: '2030-05-10T09:00', fim: '2030-05-10T10:00' },
    { salaId: 1, inicio: '2030-05-11T09:00', fim: '2030-05-11T10:00' },
    { salaId: 2, inicio: '2030-05-10T11:00', fim: '2030-05-10T12:00' }
  ]);
  const resposta = await fetch(`${base}/salas/1/agenda?data=2030-05-10`);
  const corpo = await resposta.json();
  assert.equal(resposta.status, 200);
  assert.deepEqual(corpo.reservas.map((r) => r.inicio), ['2030-05-10T09:00', '2030-05-10T14:00']);
});

test('[Parte B, critério 2] dado dia sem reservas, quando consulta a agenda, então vem lista vazia', async () => {
  const resposta = await fetch(`${base}/salas/1/agenda?data=2030-01-01`);
  const corpo = await resposta.json();
  assert.equal(resposta.status, 200);
  assert.deepEqual(corpo.reservas, []);
});

test('[Parte B] dado sala inexistente, quando consulta a agenda, então 404', async () => {
  const resposta = await fetch(`${base}/salas/999/agenda?data=2030-05-10`);
  assert.equal(resposta.status, 404);
});

test('[Parte B, critério 4] dado data ausente ou inválida, quando consulta a agenda, então 400', async () => {
  const semData = await fetch(`${base}/salas/1/agenda`);
  const invalida = await fetch(`${base}/salas/1/agenda?data=10/05/2030`);
  assert.equal(semData.status, 400);
  assert.equal(invalida.status, 400);
});
