# Docker and deploy (SPORT-29, SPORT-37)

Every release is a **Docker image** published to **GitHub Container Registry (GHCR)**. Since Sprint 4 the live demo runs on
**Railway** at a fixed URL: **https://sports-tournament-manager-production.up.railway.app/**. Back4app stays as a backup.

| Where | What it is | Updated when |
|---|---|---|
| Railway (live demo) | Fixed public URL, built from `main` with our `Dockerfile` | Every merge to `main`, after the CI `test` check is green |
| GHCR (release) | `ghcr.io/martin-milad-98/sports-tournament-manager:<tag>` | Every `v*` tag (Deploy workflow) |
| Back4app (backup) | Temporary link, works 60 minutes | Only when someone presses Redeploy |

Why this setup: we first planned Render, but it asks for a card even on the free plan. Hugging Face Spaces worked for
one deploy, then paused our Space because its free CPU quota ran out (tag `v0.1.1`). Back4app works, but its free plan
gives a link that lives only 60 minutes, so in Sprint 3 the live site was only a temporary demo. In Sprint 4 we moved the
live demo to Railway: no card needed for the trial, a fixed `*.up.railway.app` domain, and automatic deploys from `main`.

## Live demo on Railway (Sprint 4, SPORT-37)

Set up once by Martin in the Railway dashboard (no config file in the repo: Railway's `railway.json` "Config as Code" is
deprecated, so all settings live in the dashboard):

| Setting | Value |
|---|---|
| Source | GitHub repo `Martin-MIlad-98/sports-tournament-manager`, branch `main` |
| Builder | Dockerfile (Railway uses the `Dockerfile` in the repo root) |
| Wait for CI | **On**: Railway deploys a commit only after the GitHub `test` check passed |
| Healthcheck path | `/health` |
| Port | Railway gives the app a `PORT` variable; `src/server.js` reads it (3000 is only the local default) |
| Public domain | `sports-tournament-manager-production.up.railway.app` (Settings → Networking → Generate Domain) |
| Volume | None: data resets to `data/seed.json` on every deploy or restart |

How a change reaches the live site:

```
PR approved and merged into main -> CI "test" green -> Railway builds the Dockerfile -> starts the container
      -> calls /health -> switches the URL to the new container (the old one keeps running until then)
```

Check after each deploy: open `<url>/health` (should show `{"status":"ok",...}`), then the home page.

### Roll back a bad release

1. **Fastest:** Railway → service → **Deployments** → the last good deployment → **⋮ → Rollback** (or **Redeploy**). The URL serves the old
   version again in about a minute. Then fix `main`.
2. **Proper fix:** revert the bad PR on GitHub (**Revert** button on the merged PR), get it approved and merge it. Railway
   deploys the reverted `main` automatically.
3. A released image can always be run again: `docker run --rm -p 3000:3000 ghcr.io/martin-milad-98/sports-tournament-manager:v0.3.0`.

### Railway trial limits

- The trial is **30 days or $5 of usage, whichever comes first**, counted from when the account was created. When it ends the
  service stops. Martin checks the "days or $ left" counter on the dashboard before every review.
- No volume, so every deploy starts from `seed.json` (4 test teams, no fixtures). Do not merge to `main` right before a demo
  once you have entered demo data: the redeploy resets it.

## Run with Docker on your laptop

Requires Docker Desktop (optional: CI and GHCR build the image for you).

```powershell
docker build -t sports-tournament-manager .
docker run --rm -p 3000:3000 sports-tournament-manager
```

Open http://localhost:3000 and http://localhost:3000/health (should show `{"status":"ok",...}`).

## How a release works

```
merge PRs into main  ->  git tag v1.0.0  ->  git push origin v1.0.0
      -> GitHub Actions "Deploy": lint, coverage gate, BDD            (job: test)
      -> builds the Docker image                                      (job: publish)
      -> starts it and calls /health; if it does not answer, nothing is published
      -> pushes ghcr.io/<owner>/sports-tournament-manager:v0.2.0 and :latest
```

- Only **version tags** (`v*`) publish a release image. Normal merges to `main` update the Railway live demo only.
- Before tagging, `package.json` gets the same version number (Sprint 4: `1.0.0` for the `v1.0.0` tag).
- The image name is lowercase on purpose: GHCR rejects capital letters.
- No secrets are needed. The workflow uses the `GITHUB_TOKEN` that GitHub creates for every run.
- Each green **Deploy** run = one deployment. Use them for the DORA table (`docs/project/dora.md`).
  A red Deploy run counts as a failed deployment.

Run a released image anywhere that has Docker:

```powershell
docker run --rm -p 3000:3000 ghcr.io/martin-milad-98/sports-tournament-manager:v0.2.0
```

### After the first release: make the package public (Martin)

GitHub repo → **Packages** (right side of the main page) → `sports-tournament-manager` → **Package settings** →
**Change visibility** → **Public**. Skip this if it already says Public.

## Backup demo on Back4app (temporary link)

The Back4app app `sports-tournament-manager` is already created: source = this GitHub repo, branch `main`,
build = Dockerfile, port `3000`, health check `/health`, plan **Free**, auto deploy **off**.

To get a live link for a review or a user test:

1. https://www.back4app.com → sign in → **My Apps** → `sports-tournament-manager`.
2. **Action → Redeploy**. The first build took about 10 minutes, so start it **at least 20 minutes before** you need the link.
3. When the status is **Running** the window "Your app is ready" shows the temporary URL (`...back4.app`). Check
   `<url>/health` first, then the home page.
4. The link works for **60 minutes** from the start of the deploy, then it stops. Redeploy again for a new link.

Back4app builds `main`, not the tag. Redeploy after the release is merged so the demo shows the newest code.
Do not click "Get a permanent URL" (paid).

## Known limits

- **The Back4app link is temporary** (60 minutes). The Railway URL is fixed, but it lives only as long as the Railway trial.
  The permanent proof of a release is the green Deploy run and the image under **Packages**.
- The disk is **not persistent**: `data/db.json` is rebuilt from `data/seed.json` after every restart or deploy.
  That is fine for a demo with test data. Do not keep real tournament data on the live site.
- Back4app's free build is slow (about 10 minutes) and has only 256 MB of memory. If a build hangs at
  "Taking snapshot of full filesystem", press **Redeploy** once. Our own CI build is not affected.
- If the Deploy run fails at **Smoke test**, the image does not start. Read the container logs printed in that step.
- Codespaces is a backup for a demo: open the repo → **Code → Codespaces → Create**, run `npm ci && npm start`,
  then set port 3000 to **Public** in the **Ports** tab.

## Old setup values to delete (Martin)

GitHub repo → **Settings → Secrets and variables → Actions**: delete the secret `HF_TOKEN` and the variables `HF_SPACE`
and `HF_SPACE_URL`. Delete the old Hugging Face Space too (Space → Settings → Delete this Space).
