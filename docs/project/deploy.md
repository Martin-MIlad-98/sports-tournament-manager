# Docker and deploy (SPORT-29)

## Run with Docker on your laptop

Requires Docker Desktop.

```powershell
docker build -t sports-tournament-manager .
docker run --rm -p 3000:3000 sports-tournament-manager
```

Open http://localhost:3000 and http://localhost:3000/health (should show `{"status":"ok",...}`).

## How a release reaches Render

```
merge PRs into main  ->  git tag v0.2.0  ->  git push origin v0.2.0
      -> GitHub Actions "Deploy": lint, coverage gate, BDD
      -> calls the Render deploy hook -> Render builds the Dockerfile from main
      -> waits until https://<app>.onrender.com/health answers
```

- Only **version tags** (`v*`) deploy. Normal merges to `main` do not (Render Auto-Deploy is Off).
- The tag should point at the latest `main`: the Render deploy hook always builds the latest commit of `main`.
- Each tag = one deployment. Use them for the DORA table (`docs/project/dora.md`).

## One-time Render setup (Martin)

1. Go to https://render.com and **Sign in with GitHub**.
2. **New +** → **Web Service** → choose `Martin-MIlad-98/sports-tournament-manager` (give Render access to the repo if asked).
3. Settings:
   - Name: `sports-tournament-manager` (the URL becomes `https://sports-tournament-manager-xxxx.onrender.com`)
   - Language / Runtime: **Docker**
   - Branch: `main`
   - Instance type: **Free**
   - Advanced → Health Check Path: `/health`
   - Advanced → Auto-Deploy: **Off** (only tags deploy)
4. Click **Create Web Service**. Wait for the first build to show **Live**, then open `<url>/health`.
5. Render → your service → **Settings** → **Deploy Hook** → copy the URL. It is a secret: never paste it in a commit, README or chat.
6. GitHub → repo **Settings** → **Secrets and variables** → **Actions**:
   - **Secrets** tab → New repository secret: `RENDER_DEPLOY_HOOK_URL` = the deploy hook URL
   - **Variables** tab → New repository variable: `RENDER_URL` = `https://sports-tournament-manager-xxxx.onrender.com` (no slash at the end)

## Known limits of the free plan

- The service **sleeps after about 15 minutes** without visits. The first visit after that takes up to a minute.
- The disk is **not persistent**: `data/db.json` is rebuilt from `data/seed.json` after every restart or deploy.
  That is fine for a demo with test data. Do not use the live site to keep real tournament data.
- The live health check in the Deploy workflow can pass while the old version is still running (Render swaps
  versions at the end). Check the Render **Events** tab to see when the new deploy is **Live**.
