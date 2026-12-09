# Sprint 4 plan (Week 11) - Fix the user feedback and release v1.0

**Dates:** Tue 8 Dec 2026 → Wed 9 Dec 2026 (two days; the final evaluation is Thu 10 Dec 2026)

**Sprint goal:** Fix the top user-feedback findings, move the live demo to a fixed Railway URL, and release v1.0.

**Capacity / forecast:** 6 points. The sprint has only two days, so the team takes the three small stories that came out of the
user feedback (2 points each) plus the release work. Velocity was 13, 15 and 16 points in Sprints 1 to 3.

**Team:** Nour stays Product Owner and Andrew stays Scrum Master (team decision, no rotation). Martin, Kiro and Omar are
developers (Martin also does CI/CD). US-16 (organiser login) is dropped.

| Jira key | Item | Feedback from | Points | Owner | Reviewer |
|---|---|---|---|---|---|
| SPORT-35 | US-19 Make correcting a result easy to find | Users 1 and 3 | 2 | Kiro (Dev) | Nour |
| SPORT-36 | US-20 Enter scores easily on a phone | User 2 | 2 | Nour (PO) | Kiro |
| SPORT-33 | US-21 Filter fixtures by team | User 3 | 2 | Omar (Dev) | Martin |
| SPORT-37 | DevOps: move the live demo to Railway and release v1.0 | - | - | Martin | Omar (setup), Andrew (release) |
| SPORT-38 | Sprint 4 docs | - | - | Andrew | Nour (plan), Martin (final) |

## One owner per file

| File | Owner | Change |
|---|---|---|
| `src/logic/correction.js`, `src/routes/fixtures.js` | Kiro | A corrected match is saved with `corrected: true` and the fixture list returns it |
| `public/js/organiser.js`, `public/css/organiser.css`, `public/organiser.html` | Kiro | "Edit result" button, 8-second confirmation, "Corrected" label, and the `<link>` line for Nour's phone styles |
| `public/css/organiser-mobile.css` (new), `tests/organiser-mobile.test.js` (new) | Nour | Phone layout of the Organiser page |
| `src/logic/matchFilter.js`, `src/routes/matchFilter.js`, Fixtures page files | Omar | Team filter on top of the All / Upcoming / Played filter |
| `docs/project/deploy.md`, `package.json` (version) | Martin | Railway setup and the `v1.0.0` release |
| All other Sprint 4 docs, `stories.md`, README | Andrew | Plan, stand-ups, review, retro, DORA, feedback record, AI log |

**The one merge order:** Kiro's US-19 PR is merged before Nour's US-20 PR, because Kiro adds the `<link>` line in his own
`organiser.html` and Nour styles the new Edit result button. Every other PR can be merged in any order.

## Definition of Done (additions for Sprint 4)

Everything in `definition-of-done.md`, plus:
- Each story has tests; US-19 and US-21 also have Gherkin scenarios. US-20 is checked on a phone-size screen (375 × 667) and the PR has a screenshot.
- The PO accepts each story on the **Railway URL**, not only on a laptop.
- Sprint 3 action item: before asking for a review, the author compares the PR with the file list above and runs `npm test`.

## Deliverables

- US-19, US-20, US-21 merged and accepted by the PO (at least 2 feedback findings delivered)
- Live demo on Railway, deployed from `main`, `/health` ok; `deploy.md` updated
- Release `v1.0.0`: version bump → tag → Deploy workflow green → image in GHCR → Railway shows `main`
- Stand-ups Tue 8 and Wed 9, review and retro with action items, DORA Sprint 4 column, README v1.0,
  feedback record "Delivered?" column, AI log rows

## Timeline

| When (Cairo) | What happens |
|---|---|
| Tue 8 Dec | Sprint Planning over chat: scope, owners and file split agreed; Jira stories SPORT-33, 35 to 38 created |
| Wed 9 Dec, 12:00 | Stand-up. Sprint 4 started in Jira. Martin sets up Railway |
| Wed 9 Dec, 13:00-16:00 | Kiro (US-19) and Omar (US-21) open and merge their PRs |
| Wed 9 Dec, 16:00-18:00 | Nour (US-20) after Kiro's PR is merged |
| Wed 9 Dec, 18:00 | Sprint Review on the Railway URL: Nour accepts each story |
| Wed 9 Dec, 18:30 | Martin tags `v1.0.0`; Retrospective; final docs PR |

## Out of scope
US-16 organiser login (dropped), US-17 top scorers, US-18 knock-out stage.
