// US-02 Add players to a team (captain view)
import { api } from './api.js';
import { el, renderHeader, setMessage, toast, emptyState } from './ui.js';

renderHeader();

const select = document.getElementById('team-select');
const pageMessage = document.getElementById('page-message');
const form = document.getElementById('player-form');
const nameInput = document.getElementById('player-name');
const shirtInput = document.getElementById('player-shirt');
const message = document.getElementById('player-message');
const list = document.getElementById('player-list');
const count = document.getElementById('player-count');

function playerRow(player) {
  return el(
    'li',
    {},
    el('span', { class: 'shirt' }, String(player.shirtNumber)),
    el('strong', { class: 'grow' }, player.name),
  );
}

async function loadPlayers() {
  list.replaceChildren();
  if (!select.value) return;
  const { players } = await api(`/teams/${select.value}/players`);
  count.textContent = players.length;
  if (players.length === 0) {
    list.append(emptyState('👕', 'No players yet. Add the first one.'));
    return;
  }
  for (const player of players) list.append(playerRow(player));
}

async function loadTeams() {
  const teams = await api('/teams');
  select.replaceChildren(...teams.map((t) => el('option', { value: t.id }, t.name)));
  const wanted = new URLSearchParams(location.search).get('team');
  if (wanted && teams.some((t) => String(t.id) === wanted)) select.value = wanted;
  if (teams.length === 0) {
    setMessage(pageMessage, 'No team is registered yet. Register your team on the Captain page first.', 'error');
    form.querySelector('button').disabled = true;
    return;
  }
  await loadPlayers();
}

select.addEventListener('change', () => {
  setMessage(message, '');
  loadPlayers().catch((error) => setMessage(pageMessage, error.message, 'error'));
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  setMessage(message, '');
  try {
    const player = await api(`/teams/${select.value}/players`, {
      method: 'POST',
      body: { name: nameInput.value, shirtNumber: shirtInput.value },
    });
    nameInput.value = '';
    shirtInput.value = '';
    toast(`#${player.shirtNumber} ${player.name} added`);
    await loadPlayers();
  } catch (error) {
    setMessage(message, error.message, 'error');
  }
  nameInput.focus();
});

loadTeams().catch((error) => setMessage(pageMessage, error.message, 'error'));
