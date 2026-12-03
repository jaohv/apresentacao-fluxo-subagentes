// agenda.service.js
// Consulta da agenda do dia de uma sala. Só lê: não grava nada.

const store = require('../store');
const { ErroValidacao } = require('../erros');
const { buscarSala } = require('./salas.service');

const FORMATO_DATA = /^\d{4}-\d{2}-\d{2}$/;

// Confere se o texto AAAA-MM-DD é um dia que existe no calendário (rejeita 2026-13-45 e 2026-04-31).
function ehDataReal(data) {
  if (!FORMATO_DATA.test(data || '')) return false;
  const dia = new Date(`${data}T00:00:00Z`);
  return !Number.isNaN(dia.getTime()) && dia.toISOString().slice(0, 10) === data;
}

// Devolve { sala, data, reservas } com as reservas da sala na data, por horário de início.
function consultarAgendaDoDia(salaId, data) {
  if (!ehDataReal(data)) {
    throw new ErroValidacao('Informe a data no formato AAAA-MM-DD.');
  }
  const sala = buscarSala(salaId); // lança 404 se a sala não existe

  const reservas = store
    .ler()
    .reservas.filter((r) => r.salaId === sala.id && r.inicio.slice(0, 10) === data)
    .sort((a, b) => a.inicio.localeCompare(b.inicio));

  return { sala, data, reservas };
}

module.exports = { consultarAgendaDoDia };
