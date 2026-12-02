# Sprint 1 plan (Week 8) - Walking skeleton

**Sprint goal:** One thin end-to-end slice per member, merged through pull requests, with CI running tests and the linter on every PR.

**Capacity / forecast:** 13 points (assumed velocity 15, lower because of setup work). See `forecast.md`.

The four stories are one from each column of the story map (Register → Schedule → Play → Follow results),
so together they form a thin slice across the whole product.

| Jira key | Story | Points | Owner | Reviewer |
|---|---|---|---|---|
| SPORT-10 | US-01 Register a team | 2 | Andrew (SM) | Martin |
| SPORT-14 | US-05 Generate round-robin fixtures | 5 | Kiro (Dev) | Nour |
| SPORT-17 | US-08 Enter a match result | 3 | Martin (Dev) | Kiro |
| SPORT-20 | US-11 View the standings table | 3 | Nour (PO) | Andrew |

Martin also owns the **project skeleton** (server, JSON store, shared UI, CI). It is a task, not a story, so it has no points.

## Merge order

1. **PR 1 - skeleton** (Martin). Everyone branches from `main` after it is merged.
2. **PR 2a - US-05** (Kiro) and **PR 2b - US-01** (Andrew), in parallel.
3. **PR 3 - US-08** (Martin), finished after US-05 is merged (it needs fixtures to exist). Martin starts the rule and its tests earlier.
4. **PR 4 - US-11** (Nour), with the API test last (it uses every story).
5. **Docs PR** (Andrew): sprint plan, stand-up log, review and retro.

## Rhythm of the week

| When | What happens |
|---|---|
| Lab day (start) | Sprint Planning: confirm stories, write the Sprint goal in Jira. Martin starts the skeleton. |
| Day 1-2 | Skeleton merged, CI green, branch protection on. Everyone starts their story branch. |
| Day 2-4 | Stories built test-first, PRs reviewed. At least 3 stand-ups logged by Andrew. |
| Day 5 | All PRs merged. Sprint Review with the TA (Nour accepts or rejects). Retrospective. |

## Out of scope for Sprint 1
Players (US-02, US-03), team list polish (US-04), fixture rules (US-06), full fixtures page (US-07), result validation (US-09),
corrections (US-10), full points/tie-break rules (US-12 to US-14), filters (US-15), Gherkin, Docker/deploy.

## Open question for the PO (Nour)
Should team registration close after fixtures are generated? Today a captain can still register, and the new team will not be in the fixtures.
Decide and add it to the backlog (probably with US-06).
