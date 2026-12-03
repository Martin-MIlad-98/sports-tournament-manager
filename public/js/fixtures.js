// US-07 View fixtures by round (spectator view, read-only, no login).
// US-15 (Sprint 3) adds the Upcoming / Played filter.
import { api } from './api.js';
import { el, renderHeader, setMessage, emptyState } from './ui.js';

renderHeader();

const host = document.getElementById('rounds');
const message = document.getElementById('message');
const progress = document.getElementById('progress');

const STATUS_TEXT = { played: 'Complete', 'in-progress': 'In progress', upcoming: 'Upcoming' };

function matchRow(match) {
  const played = match.status === 'played';
  return el(
    'div',
    { class: 'match' },
    el('span', { class: 'home' }, match.homeTeam),
    played ? el('span', { class: 'score' }, `${match.homeGoals} – ${match.awayGoals}`) : el('span', { class: 'score vs' }, 'vs'),
    el('span', { class: 'away' }, match.awayTeam),
    el('span', { class: `badge ${match.status}` }, played ? 'Played' : 'Scheduled'),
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

try {
  const [{ generated, rounds }, overview] = await Promise.all([api('/fixtures'), api('/fixtures/rounds')]);
  if (!generated) {
    host.append(el('div', { class: 'card' }, emptyState('📅', 'No fixtures yet. The organiser has not generated them.')));
  } else {
    const percent = Math.round((overview.playedMatches / overview.totalMatches) * 100);
    progress.append(
      el('div', { class: 'progress-text' }, `${overview.playedMatches} of ${overview.totalMatches} matches played · ${rounds.length} rounds`),
      el('div', { class: 'progress-bar', role: 'progressbar', 'aria-valuenow': percent, 'aria-valuemin': 0, 'aria-valuemax': 100 }, el('span', { style: `width: ${percent}%` })),
    );
  }
  const summaryOf = new Map(overview.rounds.map((r) => [r.round, r]));
  for (const round of rounds) host.append(roundCard(round, summaryOf.get(round.round)));
} catch (error) {
  setMessage(message, error.message, 'error');
}
