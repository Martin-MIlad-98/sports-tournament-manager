// Health check for Docker, CI and the Hugging Face Space: GET /health -> 200 { status: "ok" } when the app and its data file work.
export default function registerHealthRoutes(app, { store }) {
  app.get('/health', async (_req, res) => {
    try {
      await store.read();
      res.json({ status: 'ok', uptimeSeconds: Math.round(process.uptime()) });
    } catch {
      res.status(503).json({ status: 'error', error: 'The data file cannot be read.' });
    }
  });
}
