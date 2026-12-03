// US-01 Register a team + US-04 View registered teams
import { listTeams, addTeam, getTeamDetails } from '../repo/teamsRepo.js';

export default function registerTeamRoutes(app, { store }) {
  app.get('/api/teams', async (_req, res) => {
    res.json(await listTeams(store));
  });

  app.get('/api/teams/:id', async (req, res) => {
    res.json(await getTeamDetails(store, Number(req.params.id)));
  });

  app.post('/api/teams', async (req, res) => {
    const team = await addTeam(store, req.body?.name);
    res.status(201).json(team);
  });
}
