# Sprint 2 plan (Week 9) - Registration, fixture rules, BDD and deploy

**Dates:** 3 Dec 2026 → 10 Dec 2026 (one week; fill in when the sprint is started in Jira)

**Sprint goal:** Finish team and player registration, harden fixtures and results, add BDD, and publish a Docker image on every release tag (GHCR), with a temporary live demo on Back4app.

**Capacity / forecast:** 15 points (assumed velocity 15). Sprint 1 delivered all 13 planned points, so the forecast in `forecast.md` still holds.

**Team:** 5 people from this sprint. Omar Magdy joins as a developer. Nour stays Product Owner and Andrew stays Scrum Master for all sprints.

| Jira key | Item | Points | Owner | Reviewer |
|---|---|---|---|---|
| SPORT-11 | US-02 Add players to a team | 3 | Nour (PO) | Andrew |
| SPORT-12 | US-03 Edit or remove a player | 3 | Nour (PO) | Andrew |
| SPORT-13 | US-04 View registered teams | 2 | Andrew (SM) | Nour |
| SPORT-15 | US-06 Block invalid fixture generation | 3 | Kiro (Dev) | Martin |
| SPORT-16 | US-07 View fixtures by round | 2 | Omar (Dev) | Kiro |
| SPORT-18 | US-09 Validate match results | 2 | Martin (Dev) | Kiro |
| SPORT-29 | DevOps: BDD runner, coverage gate, Docker + /health, CI docker job, GHCR release + Back4app demo | - | Martin | Kiro |
| SPORT-30 | Sprint 2 docs: DORA table, README, plan and stand-ups | - | Andrew | Nour |

## One owner per file

Every file is changed by exactly one person this sprint, so pull requests never conflict and can be merged in any order.
New routes go in their own file in `src/routes/` (loaded automatically), and each new page has its own CSS file.
The only order inside one person's work: Nour merges US-02 before she starts US-03 (same files).

## Definition of Done (additions for Sprint 2)

Everything in `definition-of-done.md`, plus:
- Each story has at least one Gherkin scenario in `features/` that passes with `npm run bdd`.
- Coverage stays at 80% or more (`npm run test:coverage`).

## Deliverables

- At least 5 Gherkin scenarios (planned: about 13 across 6 feature files)
- Dockerfile with a `/health` endpoint, and a CI job that builds and checks the image
- Coverage gate in CI
- Release on a `v*` tag: the pipeline builds the Docker image, checks `/health` and publishes it to GitHub Container Registry (GHCR). First release planned: `v0.2.0`.
  We first planned Render (asks for a credit card), then tried Hugging Face Spaces (our Space was paused by its free quota), so the live site is a temporary demo on Back4app (free, no card, link lasts 60 minutes).
- DORA metrics table (`dora.md`)
- README updated (Omar added, new pages, API, Docker)

## Rhythm of the week

| When | What happens |
|---|---|
| Day 1 | Sprint Planning, sprint started in Jira. Omar sets up his laptop. Martin opens the DevOps PR early. |
| Day 2-4 | Stories built test-first, PRs reviewed by the named reviewer. At least 3 stand-ups logged. |
| Day 5 | All PRs merged, `v0.2.0` tagged and deployed. Sprint Review (Nour accepts or rejects). Retrospective. |

## Out of scope for Sprint 2
US-10 correct a result, US-12 to US-14 points and tie-breaks, US-15 filters, user feedback (Sprint 3).
