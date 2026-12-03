// US-04 View registered teams (organiser view)
import { api } from './api.js';
import { el, renderHeader, setMessage, emptyState } from './ui.js';

renderHeader();

const message = document.getElementById('message');
const summary = document.getElementById('summary');
const list = document.getElementById('team-list');
const count = document.getElementById('team-count');
const detailsTitle = document.getElementById('details-title');
const detailsBody = document.getElementById('details-body');

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function showPrompt() {
  detailsTitle.textContent = 'Team players';
  detailsBody.replaceChildren(emptyState('👈', 'Open a team to see its players.'));
}

async function openTeam(teamId, button) {
  setMessage(message, '');
  list.querySelectorAll('button.selected').forEach((b) => b.classList.remove('selected'));
  button.classList.add('selected');
  try {
    const team = await api(`/teams/${teamId}`);
    detailsTitle.textContent = `${team.name} · ${plural(team.playerCount, 'player')}`;
    if (team.players.length === 0) {
      detailsBody.replaceChildren(emptyState('👕', 'This team has no players yet.'));
      return;
    }
    detailsBody.replaceChildren(
      el(
        'table',
        { class: 'players-table' },
        el('thead', {}, el('tr', {}, el('th', {}, 'Shirt'), el('th', {}, 'Player'))),
        el(
          'tbody',
          {},
          team.players.map((p) => el('tr', {}, el('td', { class: 'shirt-cell' }, String(p.shirtNumber)), el('td', {}, p.name))),
        ),
      ),
    );
  } catch (error) {
    setMessage(message, error.message, 'error');
  }
}

async function load() {
  const teams = await api('/teams');
  count.textContent = teams.length;
  const players = teams.reduce((sum, t) => sum + t.playerCount, 0);
  summary.replaceChildren(
    el('div', { class: 'stat-box' }, el('strong', {}, String(teams.length)), el('span', {}, 'Teams')),
    el('div', { class: 'stat-box' }, el('strong', {}, String(players)), el('span', {}, 'Players')),
    el(
      'div',
      { class: `stat-box ${teams.length >= 2 ? 'ready' : 'not-ready'}` },
      el('strong', {}, teams.length >= 2 ? 'Ready' : 'Not ready'),
      el('span', {}, teams.length >= 2 ? 'Enough teams for fixtures' : 'At least 2 teams needed'),
    ),
  );

  list.replaceChildren();
  if (teams.length === 0) {
    list.append(emptyState('🏟️', 'No team is registered yet.'));
    detailsBody.replaceChildren();
    return;
  }
  for (const team of teams) {
    const button = el(
      'button',
      { type: 'button', class: 'team-open' },
      el('strong', {}, team.name),
      el('span', { class: 'badge' }, plural(team.playerCount, 'player')),
    );
    button.addEventListener('click', () => openTeam(team.id, button));
    list.append(el('li', {}, button));
  }
  showPrompt();
}

load().catch((error) => setMessage(message, error.message, 'error'));
