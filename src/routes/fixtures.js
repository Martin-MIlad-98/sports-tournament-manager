// US-05 Generate round-robin fixtures + US-06 Block invalid fixture generation
// (the read side also serves the fixtures pages)
// US-19: each match says if its result was corrected, so the Organiser page can show a "Corrected" label.
import { generateAndSaveFixtures } from '../repo/matchesRepo.js';
import { groupByRound } from '../logic/fixtures.js';

export default function registerFixtureRoutes(app, { store }) {
  app.get('/api/fixtures', async (_req, res) => {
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
        corrected: m.corrected === true,
      })),
    }));

    res.json({
      generated: db.matches.length > 0,
      hasResults: db.matches.some((m) => m.status === 'played'),
      rounds,
    });
  });

  // Body (optional): { "confirm": true } to replace fixtures that have no results yet.
  app.post('/api/fixtures/generate', async (req, res) => {
    const { matches, replaced } = await generateAndSaveFixtures(store, { confirm: req.body?.confirm === true });
    res.status(201).json({ matchCount: matches.length, replaced });
  });
}
