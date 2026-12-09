# Sprint 2 review and retrospective

**Date:** Review not recorded. Sprint completed in Jira on Fri 4 Dec 2026.
**Attendees:** Martin, Andrew, Kiro, Nour, Omar (and the TA)

## Sprint review

Sprint goal: Finish team and player registration, harden fixtures and results, add BDD, and publish a Docker image on every release tag (GHCR), with a temporary live demo on Back4app.

| Jira key | Item | Points | Demo done by | Accepted by PO? |
|---|---|---|---|---|
| SPORT-11 | US-02 Add players to a team | 3 | Nour | Not recorded |
| SPORT-12 | US-03 Edit or remove a player | 3 | Nour | Not recorded |
| SPORT-13 | US-04 View registered teams | 2 | Andrew | Not recorded |
| SPORT-15 | US-06 Block invalid fixture generation | 3 | Kiro | Not recorded |
| SPORT-16 | US-07 View fixtures by round | 2 | Omar | Not recorded |
| SPORT-18 | US-09 Validate match results | 2 | Martin | Not recorded |
| SPORT-29 | DevOps (BDD, coverage, Docker, deploy) | - | Martin | Not recorded |
| SPORT-30 | Sprint 2 docs | - | Andrew | Not recorded |

**Velocity:** planned 15 points, completed 15 points (Jira status Done when the sprint was completed; PO acceptance at a review was not recorded).
**Release:** Docker image for `v0.2.0` in GHCR (GitHub repo → Packages).
**Live demo:** temporary Back4app link (valid 60 minutes). Martin redeploys it shortly before the review.

## Retrospective

| What went well | What did not go well | What we will try next sprint |
|---|---|---|
| A release tag now tests the code, builds the Docker image, checks `/health` and publishes it to GHCR automatically. One owner per file let the PRs merge in any order with no conflicts: 128 tests, 98.67% coverage, 20 Gherkin scenarios (Martin). | Free hosting limits (Render asks for a card, Hugging Face quota, 60-minute Back4app link) showed up only when we tried them (Martin, Omar). | Check a host's card and quota rules first (Martin). |
| | Critical npm vulnerability (Omar). Martin: it is in a dev-only dependency (`cross-spawn`), not in the Docker image, so it does not block Sprint 2. | Update the dev dependencies (`npm audit fix`) in Sprint 3 and re-run the tests (Martin). |
| | The Organiser page showed `[object HTMLDivElement]` (Omar). Fixed in SPORT-15; Kiro confirmed it works (after the sprint was closed). | |

**Action items for Sprint 3:**
1. Before picking any tool or host, check its free-plan limits first: card, quota, link expiry (Martin).
2. SPORT-31: update the dev dependencies (`npm audit fix`) and re-run the tests (Martin).
3. Redeploy the Back4app demo 20 minutes before every review (Martin).
