// US-01 Register a team (captain view)
import { api } from './api.js';
import { el, renderHeader, setMessage, toast, emptyState } from './ui.js';

renderHeader();

const form = document.getElementById('team-form');
const input = document.getElementById('team-name');
const message = document.getElementById('team-message');
const list = document.getElementById('team-list');
const count = document.getElementById('team-count');

async function loadTeams() {
  const teams = await api('/teams');
  count.textContent = teams.length;
  list.replaceChildren();
  if (teams.length === 0) {
    list.append(emptyState('🧢', 'No teams registered yet. Be the first!'));
    return;
  }
  for (const team of teams) {
    const players = `${team.playerCount} player${team.playerCount === 1 ? '' : 's'}`;
    list.append(el('li', {}, el('strong', {}, team.name), el('span', { class: 'badge' }, players)));
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  setMessage(message, '');
  try {
    const team = await api('/teams', { method: 'POST', body: { name: input.value } });
    input.value = '';
    toast(`"${team.name}" registered`);
    await loadTeams();
  } catch (error) {
    setMessage(message, error.message, 'error');
  }
  input.focus();
});

loadTeams().catch((error) => setMessage(message, error.message, 'error'));
