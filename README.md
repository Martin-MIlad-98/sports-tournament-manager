# Sports Tournament Manager
[![CI](https://github.com/Martin-MIlad-98/sports-tournament-manager/actions/workflows/ci.yml/badge.svg)](https://github.com/Martin-MIlad-98/sports-tournament-manager/actions/workflows/ci.yml)

Agile Software Engineering (SET 312) - Group 2 Team Project

## Product vision
For faculty tournament organisers, team captains and spectators, the Sports
Tournament Manager replaces paper fixtures and disputed standings with
automatic round-robin fixtures, result entry and a live standings table.

**Stack:** HTML + CSS + vanilla JavaScript (frontend) · Node.js + Express (small server) · JSON file as the database.
Test data only: no real student records.

## Team
Team Mavin (Group 2, Team 16)

| Name | GitHub | Role (all sprints) |
|------|--------|--------------------|
| Nour Romany | nourromany05-dev | Product Owner |
| Andrew Sela | Andrew-Sela | Scrum Master |
| Kirolos Ayman Abdelmalk | kiro-ayman | Developer |
| Martin Milad | Martin-MIlad-98 | Developer |
| Omar Magdy | oalsafory-code | Developer |

## How to install, run and test

Requires **Node.js 22 or newer**.

```bash
npm install
npm start
```

Open http://localhost:3000. The first start creates `data/db.json` from `data/seed.json` (4 fake teams).

| Command | What it does |
|---|---|
| `npm start` | Start the server on port 3000 (PowerShell: `$env:PORT=4000; npm start` to change it) |
| `npm run dev` | Start with auto-restart on file changes |
| `npm test` | Run all tests (Node's built-in test runner) |
| `npm run test:coverage` | Run the tests with the coverage gate (fails below 80%) |
| `npm run bdd` | Run the Gherkin scenarios in `features/` (Cucumber) |
| `npm run lint` | Run ESLint |
| `npm run seed` | Reset `data/db.json` to the seed data |

## Pages (no login in the MVP)

| Page | Role | Purpose |
|---|---|---|
| `/` | everyone | Overview and quick stats |
| `/teams.html` | Team Captain | Register a team |
| `/players.html` | Team Captain | Add, edit or remove players |
| `/teams-overview.html` | Organiser | Check all teams and their players |
| `/organiser.html` | Organiser | Generate fixtures, enter results, correct a wrong result |
| `/fixtures.html` | Spectator | Fixtures grouped by round, with progress per round and an All / Upcoming / Played filter |
| `/standings.html` | Spectator | Live standings table with every tie-break rule |

## API

| Method | Path | Story |
|---|---|---|
| GET | `/api/teams` | US-01 |
| POST | `/api/teams` `{ name }` | US-01 |
| GET | `/api/teams/:id` | US-04 |
| GET | `/api/teams/:teamId/players` | US-02 |
| POST | `/api/teams/:teamId/players` `{ name, shirtNumber }` | US-02 |
| PUT | `/api/players/:id` `{ name, shirtNumber }` | US-03 |
| DELETE | `/api/players/:id` | US-03 |
| GET | `/api/fixtures` | US-05 |
| POST | `/api/fixtures/generate` `{ confirm }` | US-05, US-06 |
| GET | `/api/fixtures/rounds` | US-07 |
| GET | `/api/fixtures/view?show=all\|upcoming\|played` | US-15 |
| PUT | `/api/matches/:id/result` `{ homeGoals, awayGoals }` | US-08, US-09 |
| PUT | `/api/matches/:id/correction` `{ homeGoals, awayGoals }` | US-10 |
| GET | `/api/standings` | US-11 to US-14 |
| GET | `/health` | Docker / Back4app health check |

Errors are JSON: `{ "error": "message" }` with status 400 (invalid input), 404 (not found) or 409 (conflict).

## Project structure

```
src/logic/     business rules as pure functions (no I/O) -> unit tested (TDD)
src/repo/      reads/writes the JSON database
src/routes/    one file per story; loaded automatically by src/app.js
src/store/     the JSON file store (queued, atomic writes)
public/        the frontend (HTML, CSS, JS modules)
tests/         unit tests + API test (node:test)
features/      Gherkin scenarios + Cucumber step definitions
docs/project/  vision, Definition of Done, sprint plans, reviews, retros and feedback
data/seed.json test data; data/db.json is created locally and is git-ignored
```

## Business rules

- Round-robin: every team plays every other team exactly once (N x (N-1) / 2 matches). With an odd number of teams one team rests each round.
- Win = 3 points, draw = 1, loss = 0.
- Teams with equal points are ranked by goal difference, then goals scored, then the match between them (head-to-head).
  Teams still level after that share a position (shown as 2=).
- A played result can be corrected by the organiser; the standings follow the corrected score.
- Standings are always calculated from the saved match results, never stored.

## Conventions
- Branch names: `feature/SPORT-14-us-05-fixtures`, `chore/skeleton`, `docs/short-description`
- Commit messages: `SPORT-14: short description` (the Jira issue key first)
- Never commit directly to `main`; open a pull request and get one review
- Merge pull requests with "Create a merge commit" so the small commits stay in the history

## Run with Docker

```bash
docker build -t sports-tournament-manager .
docker run --rm -p 3000:3000 sports-tournament-manager
```

When a version tag (`v*`) is pushed, GitHub Actions tests the app, builds the Docker image, checks `/health` and publishes the image to GitHub Container Registry (GHCR). A temporary live demo of the same image runs on Back4app (the link lasts 60 minutes). See [docs/project/deploy.md](docs/project/deploy.md).

## Sprint status

- Sprint 1 (walking skeleton): US-01 register a team, US-05 generate fixtures, US-08 enter a result, US-11 standings table. **Done.**
- Sprint 2: US-02 add players, US-03 edit or remove a player, US-04 view registered teams, US-06 block invalid fixture generation,
  US-07 fixtures by round, US-09 validate results, plus Gherkin scenarios, coverage gate, Docker and deploy.
  Plan: [docs/project/sprint-2-plan.md](docs/project/sprint-2-plan.md) · DORA metrics: [docs/project/dora.md](docs/project/dora.md) **Done.**
- Sprint 3 (in progress): US-10 correct a result, US-12 points, US-13 and US-14 tie-breaks, US-15 upcoming / played filter,
  user feedback from 3 users, release `v0.3.0`.
  Plan: [docs/project/sprint-3-plan.md](docs/project/sprint-3-plan.md) · Feedback: [docs/project/user-feedback.md](docs/project/user-feedback.md) · AI log: [docs/ai-log.md](docs/ai-log.md)

## Contributors
- Martin Milad
- Nour Romany
- kirolos ayman
- Andrew Sela
- Omar Magdy

## Links
- [Jira board (SPORT)](https://andrewsela7.atlassian.net/jira/software/projects/SPORT/boards/1/backlog)
- [Deploy guide](docs/project/deploy.md)
