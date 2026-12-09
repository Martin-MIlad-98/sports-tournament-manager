# User feedback record

Real people (friends or classmates, not team members) try the live app and tell us what they think.
We need **at least 3 users**. The Product Owner turns at least **2 findings** into Jira stories, and they are delivered in Sprint 4.

## How we run a feedback session

1. Martin redeploys the Back4app demo (the link works for 60 minutes) and shares the link.
2. The user gets 3 short tasks, without help:
   - As an organiser: register 4 teams, generate the fixtures and enter 2 results.
   - As a spectator: open the Standings and say who is first and why.
   - On the Fixtures page: find the matches that are still to be played.
3. The team member watches, notes where the user got stuck, then asks:
   - What was easy? What was confusing?
   - Is anything missing that you expected?
   - Score from 1 (hard) to 5 (easy).
4. Write it down below the same day. No real names are needed: use a first name or "User 1".

## Sessions

| # | User (first name or role) | Date | Tested by | Device | Easy | Confusing or broken | Missing | Score (1-5) |
|---|---|---|---|---|---|---|---|---|
| 1 | Ahmed (classmate) | Mon 7 Dec 2026 | Martin | Laptop | Generating fixtures and entering scores | The Edit option is not very noticeable | A clear confirmation after editing a result (the message exists but disappears too fast) | 5 |
| 2 | Omar M. (classmate) | Mon 7 Dec 2026 | Martin | Phone | Viewing standings and upcoming fixtures | Entering scores on the phone is hard (finished the organiser task with difficulty) | A mobile-friendly organiser page | 3 |
| 3 | Mostafa (classmate) | Mon 7 Dec 2026 | Martin | Laptop | Navigation and the fixtures page | Took time to find how to edit an existing result | A filter to find a specific team's matches | 4 |

Average score: 4.0 / 5. As reported by Martin, all 3 users finished the tasks and explained the standings correctly.

## Findings and the stories they produced

The PO decides which findings become stories. At least 2 must be delivered in Sprint 4.

| Finding | From user(s) | Decision (story / not now / not a problem) | Jira key | Sprint | Delivered? |
|---|---|---|---|---|---|
| Edit button is hard to find, and the "corrected" message is easy to miss | 1, 3 | Story | SPORT-35 (US-19) | Sprint 4 | Yes: "Edit result" button, confirmation shown for 8 seconds, "Corrected" label (PR #49) |
| Entering scores on the phone is hard | 2 | Story | SPORT-36 (US-20) | Sprint 4 | Yes: phone layout with 48 px inputs and buttons, no sideways scrolling at 375 px (PR #50) |
| Filter the fixtures by team | 3 | Story | SPORT-33 (US-21) | Sprint 4 | Yes: team dropdown on the Fixtures page, kept when switching All / Upcoming / Played (PR #48) |

**Result:** 3 of 3 findings were delivered in Sprint 4 and accepted by the PO on the Railway URL on Wed 9 Dec 2026.
