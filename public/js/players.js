// US-02 Add players to a team + US-03 Edit or remove a player (captain view)
import { api } from './api.js';
import { el, renderHeader, setMessage, toast, emptyState } from './ui.js';

renderHeader();

const select = document.getElementById('team-select');
const pageMessage = document.getElementById('page-message');
const form = document.getElementById('player-form');
const addButton = form.querySelector('button');
const nameInput = document.getElementById('player-name');
const shirtInput = document.getElementById('player-shirt');
const message = document.getElementById('player-message');
const list = document.getElementById('player-list');
const count = document.getElementById('player-count');
const lockNote = el('div', { id: 'lock-note', class: 'message', role: 'status' });
list.after(lockNote);

let locked = false;

function viewRow(player) {
  const row = el(
    'li',
    {},
    el('span', { class: 'shirt' }, String(player.shirtNumber)),
    el('strong', { class: 'grow' }, player.name),
  );
  if (!locked) {
    row.append(
      el(
        'div',
        { class: 'actions' },
        el('button', { class: 'btn small ghost', type: 'button', onClick: () => row.replaceWith(editRow(player)) }, 'Edit'),
        el('button', { class: 'btn small danger', type: 'button', onClick: () => remove(player) }, 'Remove'),
      ),
    );
  }
  return row;
}

function editRow(player) {
  const name = el('input', { type: 'text', value: player.name, 'aria-label': 'Player name' });
  const shirt = el('input', { type: 'number', min: '1', max: '99', step: '1', value: player.shirtNumber, 'aria-label': 'Shirt number' });
  const error = el('div', { class: 'message', role: 'alert' });
  const row = el(
    'li',
    {},
    el(
      'form',
      {
        class: 'edit-form',
        novalidate: true,
        onSubmit: async (event) => {
          event.preventDefault();
          setMessage(error, '');
          try {
            await api(`/players/${player.id}`, { method: 'PUT', body: { name: name.value, shirtNumber: shirt.value } });
            toast('Player updated');
            await loadPlayers();
          } catch (e) {
            setMessage(error, e.message, 'error');
          }
        },
      },
      shirt,
      name,
      el('button', { class: 'btn small', type: 'submit' }, 'Save'),
      el('button', { class: 'btn small ghost', type: 'button', onClick: () => row.replaceWith(viewRow(player)) }, 'Cancel'),
    ),
    error,
  );
  return row;
}

async function remove(player) {
  if (!window.confirm(`Remove #${player.shirtNumber} ${player.name} from the team?`)) return;
  setMessage(message, '');
  try {
    await api(`/players/${player.id}`, { method: 'DELETE' });
    toast(`${player.name} removed`);
  } catch (error) {
    setMessage(message, error.message, 'error');
  }
  await loadPlayers();
}

async function loadPlayers() {
  list.replaceChildren();
  if (!select.value) return;
  const data = await api(`/teams/${select.value}/players`);
  locked = data.locked;
  count.textContent = data.players.length;
  addButton.disabled = false;
  setMessage(
    lockNote,
    locked ? 'Fixtures have been generated, so players can no longer be edited or removed.' : '',
    'ok',
  );
  if (data.players.length === 0) {
    list.append(emptyState('👕', 'No players yet. Add the first one.'));
    return;
  }
  for (const player of data.players) list.append(viewRow(player));
}

async function loadTeams() {
  const teams = await api('/teams');
  select.replaceChildren(...teams.map((t) => el('option', { value: t.id }, t.name)));
  const wanted = new URLSearchParams(location.search).get('team');
  if (wanted && teams.some((t) => String(t.id) === wanted)) select.value = wanted;
  if (teams.length === 0) {
    setMessage(pageMessage, 'No team is registered yet. Register your team on the Captain page first.', 'error');
    addButton.disabled = true;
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
