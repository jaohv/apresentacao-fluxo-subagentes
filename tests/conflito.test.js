// conflito.test.js
// Testes da Parte A: bloquear reserva em horário ocupado.

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

process.env.DB_PATH = path.join(os.tmpdir(), `conflito-teste-${process.pid}.json`);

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

test('[Parte A, A1] dado sala reservada 09-10 quando reserva 09:30-10:30 então 409 e não grava', async () => {
  await reservar(reservaBase);
  const resposta = await reservar({ ...reservaBase, inicio: '2026-12-10T09:30', fim: '2026-12-10T10:30' });
  assert.equal(resposta.status, 409);
  const lista = await (await fetch(`${base}/reservas`)).json();
  assert.equal(lista.length, 1);
});

test('[Parte A, A2] dado sala reservada 09-10 quando reserva 10-11 então cria (201)', async () => {
  await reservar(reservaBase);
  const resposta = await reservar({ ...reservaBase, inicio: '2026-12-10T10:00', fim: '2026-12-10T11:00' });
  assert.equal(resposta.status, 201);
});

test('[Parte A, A3] dado sala reservada 09-10 quando reserva outra sala no mesmo horário então cria (201)', async () => {
  await reservar(reservaBase);
  const resposta = await reservar({ ...reservaBase, salaId: 2 });
  assert.equal(resposta.status, 201);
});

test('[Parte A, A4] dado conflito quando a API recusa então a mensagem diz sala, horário e o que fazer', async () => {
  await reservar(reservaBase);
  const resposta = await reservar({ ...reservaBase, inicio: '2026-12-10T09:30', fim: '2026-12-10T10:30' });
  const corpo = await resposta.json();
  assert.match(corpo.erro || corpo.mensagem, /A Sala Guaíba já está reservada em 10\/12 das 09:00 às 10:00\. Escolha outro horário ou outra sala\./);
});

test('[Parte A, borda] reserva que contém outra por inteiro é recusada', async () => {
  await reservar(reservaBase);
  const resposta = await reservar({ ...reservaBase, inicio: '2026-12-10T08:00', fim: '2026-12-10T11:00' });
  assert.equal(resposta.status, 409);
});

test('[Parte A, borda] mesmo horário em outro dia é permitido', async () => {
  await reservar(reservaBase);
  const resposta = await reservar({ ...reservaBase, inicio: '2026-12-11T09:00', fim: '2026-12-11T10:00' });
  assert.equal(resposta.status, 201);
});
