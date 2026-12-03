# Docker and deploy (SPORT-29)

The app is deployed as a Docker container to a free **Hugging Face Space** (no credit card needed).
We first planned Render, but Render asks for a card to verify the account, even on the free plan.

## Run with Docker on your laptop

Requires Docker Desktop.

```powershell
docker build -t sports-tournament-manager .
docker run --rm -p 3000:3000 sports-tournament-manager
```

Open http://localhost:3000 and http://localhost:3000/health (should show `{"status":"ok",...}`).

## How a release reaches the live site

```
merge PRs into main  ->  git tag v0.2.0  ->  git push origin v0.2.0
      -> GitHub Actions "Deploy": lint, coverage gate, BDD
      -> copies only the app files (Dockerfile, src, public, ...) into the Hugging Face Space and pushes them
      -> Hugging Face builds the Dockerfile and starts the container on port 3000
      -> the workflow waits until <HF_SPACE_URL>/health answers
```

- Only **version tags** (`v*`) deploy. Normal merges to `main` do not.
- Each green **Deploy** run = one deployment. Use them for the DORA table (`docs/project/dora.md`).

## One-time setup (Martin)

1. **Account:** https://huggingface.co/join (email + password, then confirm the email). No card.
2. **Space:** https://huggingface.co/new-space
   - Space name: `sports-tournament-manager`
   - License: leave empty (or MIT)
   - SDK: **Docker** → template **Blank**
   - Hardware: **CPU basic · FREE**
   - Visibility: **Public** (so the TA and users can open it)
   - **Create Space**. It is empty for now. The first deploy fills it.
3. **Token:** avatar → **Settings → Access Tokens → Create new token**
   - Token type: **Write**, name: `github-deploy` → **Create token** → copy it (shown once).
   - It is a secret: never put it in a commit, README or chat.
4. **GitHub:** repo → **Settings → Secrets and variables → Actions**
   - **Secrets** tab → New repository secret: `HF_TOKEN` = the token
   - **Variables** tab → New repository variable: `HF_SPACE` = `<your-hf-username>/sports-tournament-manager`
   - **Variables** tab → New repository variable: `HF_SPACE_URL` = `https://<your-hf-username>-sports-tournament-manager.hf.space`
     (no slash at the end; you can copy it from the Space page: **⋮ → Embed this Space → Direct URL**)
5. **Delete the old Render values** if you created them: secret `RENDER_DEPLOY_HOOK_URL`, variable `RENDER_URL`.

## First deploy

```powershell
git checkout main
git pull
git tag v0.1.1
git push origin v0.1.1
```

GitHub → **Actions → Deploy** → both jobs green. The Space page shows **Building**, then **Running**.
Open `<HF_SPACE_URL>/health`, then the home page.

## Known limits of the free Space

- The Space **sleeps after about 48 hours** without visits. The first visit after that wakes it (about a minute).
- The disk is **not persistent**: `data/db.json` is rebuilt from `data/seed.json` after every restart or deploy.
  That is fine for a demo with test data. Do not keep real tournament data on the live site.
- If a deploy fails on the Hugging Face side, open the Space → **Logs** (Build / Container) to see why.
