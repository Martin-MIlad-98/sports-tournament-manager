// US-07 View fixtures by round (spectator view, read-only, no login).
// US-15 View upcoming and past matches: All / Upcoming / Played filter.
import { api } from './api.js';
import { el, renderHeader, setMessage, emptyState } from './ui.js';

renderHeader();

const host = document.getElementById('rounds');
const message = document.getElementById('message');
const progress = document.getElementById('progress');
const filterButtons = [...document.querySelectorAll('#filter button')];

const STATUS_TEXT = { played: 'Complete', 'in-progress': 'In progress', upcoming: 'Upcoming' };
const EMPTY_TEXT = { upcoming: 'No upcoming matches. Every match has been played.', played: 'No matches have been played yet.' };

function matchRow(match) {
  const played = match.status === 'played';
  // US-15: played matches show the final score, upcoming matches show only the two team names.
  return el(
    'div',
    { class: `match ${played ? '' : 'upcoming'}` },
    el('span', { class: 'home' }, match.homeTeam),
    played ? el('span', { class: 'score' }, `${match.homeGoals} – ${match.awayGoals}`) : el('span', { class: 'score vs' }, 'vs'),
    el('span', { class: 'away' }, match.awayTeam),
    played ? el('span', { class: 'badge played' }, 'Played') : null,
  );
}

function roundCard(round, summary) {
  const header = el(
    'h2',
    {},
    el(
      'span',
      { class: 'round-title' },
      `Round ${round.round}`,
      summary?.isNext ? el('span', { class: 'next-badge' }, 'Next up') : null,
    ),
    el(
      'span',
      { class: 'round-meta' },
      summary ? el('span', { class: `round-status ${summary.status}` }, `${STATUS_TEXT[summary.status]} · ${summary.label}`) : null,
      round.resting.length ? el('span', { class: 'rest' }, `Rests: ${round.resting.join(', ')}`) : null,
    ),
  );
  return el('section', { class: `card round ${summary?.isNext ? 'is-next' : ''}` }, header, round.matches.map(matchRow));
}

function showProgress(overview, roundCount) {
  const percent = Math.round((overview.playedMatches / overview.totalMatches) * 100);
  progress.replaceChildren(
    el('div', { class: 'progress-text' }, `${overview.playedMatches} of ${overview.totalMatches} matches played · ${roundCount} rounds`),
    el('div', { class: 'progress-bar', role: 'progressbar', 'aria-valuenow': percent, 'aria-valuemin': 0, 'aria-valuemax': 100 }, el('span', { style: `width: ${percent}%` })),
  );
}

async function load(view) {
  setMessage(message, '');
  for (const button of filterButtons) button.setAttribute('aria-pressed', String(button.dataset.show === view));
  try {
    const [{ generated, rounds }, overview] = await Promise.all([api(`/fixtures/view?show=${view}`), api('/fixtures/rounds')]);
    host.replaceChildren();
    if (!generated) {
      progress.replaceChildren();
      host.append(el('div', { class: 'card' }, emptyState('📅', 'No fixtures yet. The organiser has not generated them.')));
      return;
    }
    showProgress(overview, overview.rounds.length);
    if (rounds.length === 0) {
      host.append(el('div', { class: 'card' }, emptyState('🔎', EMPTY_TEXT[view])));
      return;
    }
    const summaryOf = new Map(overview.rounds.map((r) => [r.round, r]));
    for (const round of rounds) host.append(roundCard(round, summaryOf.get(round.round)));
  } catch (error) {
    setMessage(message, error.message, 'error');
  }
}

for (const button of filterButtons) {
  button.addEventListener('click', () => load(button.dataset.show));
}

load('all');
