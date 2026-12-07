// US-11 View the standings table + US-12 points and tie-breaks (spectator view)
import { api } from './api.js';
import { el, renderHeader, setMessage, emptyState } from './ui.js';

renderHeader();

const rows = document.getElementById('rows');
const empty = document.getElementById('empty');
const message = document.getElementById('message');

const signed = (n) => (n > 0 ? `+${n}` : String(n));

function row(r) {
  return el(
    'tr',
    {},
    // Teams still level after every tie-break share a rank, shown as "2=".
    el('td', { class: 'pos', title: r.sharedPosition ? 'Shared position' : null }, r.sharedPosition ? `${r.position}=` : r.position),
    el('td', { class: 'team' }, r.name),
    el('td', {}, r.played),
    el('td', {}, r.won),
    el('td', {}, r.drawn),
    el('td', {}, r.lost),
    el('td', {}, r.goalsFor),
    el('td', {}, r.goalsAgainst),
    el('td', {}, signed(r.goalDifference)),
    el('td', { class: 'pts' }, r.points),
  );
}

async function load() {
  try {
    const table = await api('/standings');
    setMessage(message, '');
    rows.replaceChildren(...table.map(row));
    empty.replaceChildren(table.length === 0 ? emptyState('🏆', 'No teams registered yet.') : '');
  } catch (error) {
    setMessage(message, error.message, 'error');
  }
}

await load();
setInterval(load, 10000); // "live": refresh every 10 seconds
