# Sprint 3 plan (Week 10) - Finish the MVP and collect user feedback

**Dates:** Mon 7 Dec 2026 → Sun 13 Dec 2026 (one week; use the dates set when the sprint is started in Jira)

**Sprint goal:** Finish the MVP: organisers can correct a wrong result, the standings use the official points and every tie-break rule (goal difference, goals scored, head-to-head), and spectators can filter played and upcoming matches. Release `v0.3.0` and get feedback from 3 real users.

**Capacity / forecast:** 16 points (velocity 13 in Sprint 1, all its planned points, and 15 in Sprint 2). US-14 (5 points) is the main risk, so it goes to Martin, who knows the standings and test setup best.

**Team:** Nour stays Product Owner and Andrew stays Scrum Master. Martin, Kiro and Omar are developers (Martin also does CI/CD).

| Jira key | Item | Points | Owner | Reviewer |
|---|---|---|---|---|
| SPORT-19 | US-10 Correct a wrong result | 3 | Kiro (Dev) | Omar |
| SPORT-21 | US-12 Calculate points correctly | 3 | Nour (PO) | Martin |
| SPORT-22 | US-13 Break ties by goal difference and goals scored | 3 | Andrew (SM) | Nour |
| SPORT-23 | US-14 Break ties by head-to-head | 5 | Martin (Dev) | Kiro |
| SPORT-24 | US-15 View upcoming and past matches | 2 | Omar (Dev) | Andrew |
| SPORT-31 | Update dev dependencies (`npm audit fix`) | - | Martin | Kiro |
| SPORT-32 | Sprint 3 docs: plan, stand-ups, feedback record, AI log, review, retro, DORA | - | Andrew | Nour |

## One owner per file

Every file is changed by exactly one person this sprint, so pull requests never conflict.
The three standings stories are split by function:

| File | Owner | What it does |
|---|---|---|
| `src/logic/tieBreak.js` (new) | Andrew | Orders rows by points, then goal difference, then goals scored |
| `src/logic/headToHead.js` (new) | Martin | Gives positions; two teams still level are split by their match; otherwise they share the rank (1, 2, 2, 4) |
| `src/logic/standings.js` | Nour | Counts the points and calls the two files above |

**The one merge order:** Nour's US-12 pull request is merged **last**, after US-13 (SPORT-22) and US-14 (SPORT-23), because it uses both files. Every other pull request can be merged in any order.

US-10 uses new files for the rule, data access and route (`correction.js`, `correctionRepo.js`, `corrections.js`), plus Kiro's own Organiser page. US-15 uses a new rule file and route (`matchFilter.js`) plus Omar's own Fixtures page.

## Definition of Done (additions for Sprint 3)

Everything in `definition-of-done.md`, plus:
- Each story has Gherkin scenarios in `features/` (US-14 as a Scenario Outline with an examples table).
- US-13 has unit tests with an examples table.
- Coverage stays at 80% or more, and the `test` check is green before merging.
- One approval before merging, for everyone (branch protection with "Do not allow bypassing").

## User feedback (new this sprint)

At least **3 real users** (friends or classmates) try the live app on the Back4app link. Each one is recorded in
`docs/project/user-feedback.md`. The PO picks at least 2 findings, adds them as stories in Jira, and they are delivered in Sprint 4.

## Deliverables

- US-10, US-12, US-13, US-14, US-15 merged and accepted by the PO
- `npm audit` shows 0 vulnerabilities (SPORT-31)
- Release `v0.3.0`: CI green → tag → Deploy workflow → image in GHCR → Back4app redeploy
- User feedback record (3 users) and `docs/ai-log.md`
- Stand-ups (at least 3), review and retro, DORA Sprint 3 column, README status

## Rhythm of the week

| When | What happens |
|---|---|
| Day 1 | Sprint Planning. Andrew creates the stories in Jira and posts the keys. Martin turns on "Do not allow bypassing". Andrew and Martin open US-13 and US-14 early. |
| Day 2-4 | Stories built test-first, PRs reviewed by the named reviewer. At least 3 stand-ups logged. Nour merges US-12 after US-13 and US-14. |
| Day 4-5 | Martin tags `v0.3.0` and redeploys Back4app. 3 users test the app and their feedback is recorded. |
| Day 5 | Sprint Review (Nour accepts or rejects each story). Retrospective. DORA updated. |

## Out of scope for Sprint 3
Fixes from user feedback (Sprint 4), the `v1.0` release (Sprint 4), US-16 organiser login (Sprint 4, only if there is capacity).
