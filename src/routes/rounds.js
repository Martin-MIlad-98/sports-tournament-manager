// US-07 View fixtures by round: a per-round summary for the spectator page (no login).
import { groupByRound } from '../logic/fixtures.js';
import { summarizeRounds, roundLabel } from '../logic/rounds.js';

export default function registerRoundRoutes(app, { store }) {
  app.get('/api/fixtures/rounds', async (_req, res) => {
    const db = await store.read();
    const rounds = summarizeRounds(groupByRound(db.matches, db.teams)).map((r) => ({ ...r, label: roundLabel(r) }));
    const totalMatches = rounds.reduce((sum, r) => sum + r.total, 0);
    const playedMatches = rounds.reduce((sum, r) => sum + r.played, 0);
    res.json({ totalMatches, playedMatches, rounds });
  });
}
