// US-15 View upcoming and past matches (spectator view, no login).
// GET /api/fixtures/view?show=all|upcoming|played
import { groupByRound } from '../logic/fixtures.js';
import { parseView, filterRounds } from '../logic/matchFilter.js';

export default function registerMatchFilterRoutes(app, { store }) {
  app.get('/api/fixtures/view', async (req, res) => {
    const parsed = parseView(req.query.show);
    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }
    const db = await store.read();
    const nameOf = new Map(db.teams.map((t) => [t.id, t.name]));
    const rounds = groupByRound(db.matches, db.teams).map(({ round, matches, resting }) => ({
      round,
      resting: resting.map((id) => nameOf.get(id)),
      matches: matches.map((m) => ({
        id: m.id,
        homeTeam: nameOf.get(m.homeTeamId),
        awayTeam: nameOf.get(m.awayTeamId),
        homeGoals: m.homeGoals,
        awayGoals: m.awayGoals,
        status: m.status,
      })),
    }));
    return res.json({ show: parsed.view, generated: db.matches.length > 0, rounds: filterRounds(rounds, parsed.view) });
  });
}
