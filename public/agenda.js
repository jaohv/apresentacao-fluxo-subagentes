// agenda.js
// Agenda do dia por sala: a pessoa escolhe sala e data e vê os horários ocupados.
// Usa escapar() e api() definidas em app.js (carregado antes).

const elAgendaSala = document.getElementById('agenda-sala');
const elAgendaData = document.getElementById('agenda-data');
const elAgendaMensagem = document.getElementById('agenda-mensagem');
const elAgendaLista = document.getElementById('agenda-lista');

// Preenche o seletor de salas com as salas que o app.js já carregou.
async function iniciarAgenda() {
  const listaDeSalas = await api('/api/salas');
  elAgendaSala.innerHTML = listaDeSalas
    .map((s) => `<option value="${s.id}">${escapar(s.nome)}</option>`)
    .join('');
  elAgendaData.value = new Date().toLocaleDateString('sv-SE'); // AAAA-MM-DD local
  carregarAgenda();
}

// Desenha as reservas da agenda (já vêm ordenadas pela API).
function renderizarAgenda(reservas) {
  elAgendaMensagem.textContent = '';
  elAgendaLista.innerHTML = reservas
    .map(
      (r) => `
      <li class="horario-ocupado">
        <strong>${r.inicio.slice(11)} às ${r.fim.slice(11)}</strong>
        <span>${escapar(r.titulo)}</span>
        <span class="suave">Responsável: ${escapar(r.responsavel)}</span>
      </li>`
    )
    .join('');
  if (reservas.length === 0) {
    elAgendaLista.innerHTML = '<li class="agenda-vazia">Sala livre o dia todo.</li>';
  }
}

async function carregarAgenda() {
  if (!elAgendaData.value) return;
  elAgendaMensagem.className = '';
  elAgendaMensagem.textContent = 'Carregando agenda...';
  try {
    const agenda = await api(`/api/salas/${elAgendaSala.value}/agenda?data=${elAgendaData.value}`);
    renderizarAgenda(agenda.reservas);
  } catch (erro) {
    // Mantém a lista anterior na tela; só avisa o que fazer.
    elAgendaMensagem.textContent = mensagemDeErroDaAgenda(erro);
    elAgendaMensagem.className = 'erro';
  }
}

// Traduz o erro da API (ou de rede) no texto que a UX definiu.
function mensagemDeErroDaAgenda(erro) {
  if (erro.message.includes('não encontrada')) {
    return 'Esta sala não existe mais. Escolha outra sala na lista.';
  }
  if (erro instanceof TypeError) {
    return 'Não foi possível carregar a agenda. Verifique a conexão e tente de novo.';
  }
  return erro.message;
}

elAgendaSala.addEventListener('change', carregarAgenda);
elAgendaData.addEventListener('change', carregarAgenda);

iniciarAgenda();
