# Docker and deploy (SPORT-29)

Every release is a **Docker image** published to **GitHub Container Registry (GHCR)**. For a live demo we run the same
image on **Back4app Containers**. Both are free and need no credit card.

Why this setup: we first planned Render, but it asks for a card even on the free plan. Hugging Face Spaces worked for
one deploy, then paused our Space because its free CPU quota ran out (tag `v0.1.1`). Back4app works, but its free plan
gives a link that lives only 60 minutes. So the release itself goes to GHCR (permanent), and the live site is a temporary demo.

## Run with Docker on your laptop

Requires Docker Desktop (optional: CI and GHCR build the image for you).

```powershell
docker build -t sports-tournament-manager .
docker run --rm -p 3000:3000 sports-tournament-manager
```

Open http://localhost:3000 and http://localhost:3000/health (should show `{"status":"ok",...}`).

## How a release works

```
merge PRs into main  ->  git tag v0.2.0  ->  git push origin v0.2.0
      -> GitHub Actions "Deploy": lint, coverage gate, BDD            (job: test)
      -> builds the Docker image                                      (job: publish)
      -> starts it and calls /health; if it does not answer, nothing is published
      -> pushes ghcr.io/<owner>/sports-tournament-manager:v0.2.0 and :latest
```

- Only **version tags** (`v*`) release. Normal merges to `main` do not.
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

## Live demo on Back4app (temporary link)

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

- **The live link is temporary** (60 minutes). Never write "the site is live" in a report unless the link was open that day.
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
