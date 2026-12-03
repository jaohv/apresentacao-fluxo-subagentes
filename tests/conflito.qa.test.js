// conflito.qa.test.js
// Casos de borda da Parte A escritos pelo QA (complementam tests/conflito.test.js).

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

process.env.DB_PATH = path.join(os.tmpdir(), `conflito-qa-teste-${process.pid}.json`);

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

function reservar(dados) {
  return fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados)
  });
}

const reservaBase = {
  salaId: 1,
  titulo: 'Planning',
  responsavel: 'Luiz',
  inicio: '2026-12-10T09:00',
  fim: '2026-12-10T10:00'
};

test('[Parte A, borda] bloqueia reserva que termina no meio de outra', async () => {
  await reservar(reservaBase);
  const resposta = await reservar({ ...reservaBase, inicio: '2026-12-10T08:30', fim: '2026-12-10T09:30' });
  const corpo = await resposta.json();
  assert.equal(resposta.status, 409);
  assert.match(corpo.erro, /Sala Guaíba/);
});

test('[Parte A, borda] permite reserva que termina exatamente quando outra começa', async () => {
  await reservar(reservaBase);
  const resposta = await reservar({ ...reservaBase, inicio: '2026-12-10T08:00', fim: '2026-12-10T09:00' });
  const corpo = await resposta.json();
  assert.equal(resposta.status, 201);
  assert.equal(corpo.inicio, '2026-12-10T08:00');
});

test('[Parte A, borda] bloqueia reserva idêntica à existente e não grava duplicada', async () => {
  await reservar(reservaBase);
  const resposta = await reservar(reservaBase);
  assert.equal(resposta.status, 409);
  assert.equal(store.ler().reservas.length, 1);
});
