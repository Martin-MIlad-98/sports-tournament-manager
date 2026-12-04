// US-02 Add players to a team + US-03 Edit or remove a player
import { listPlayers, addPlayer, updatePlayer, removePlayer } from '../repo/playersRepo.js';

export default function registerPlayerRoutes(app, { store }) {
  app.get('/api/teams/:teamId/players', async (req, res) => {
    res.json(await listPlayers(store, Number(req.params.teamId)));
  });

  app.post('/api/teams/:teamId/players', async (req, res) => {
    const player = await addPlayer(store, Number(req.params.teamId), req.body ?? {});
    res.status(201).json(player);
  });

  app.put('/api/players/:id', async (req, res) => {
    res.json(await updatePlayer(store, Number(req.params.id), req.body ?? {}));
  });

  app.delete('/api/players/:id', async (req, res) => {
    const removed = await removePlayer(store, Number(req.params.id));
    res.json({ removed: removed.id });
  });
}
