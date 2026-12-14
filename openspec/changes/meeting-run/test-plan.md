# Test plan delta

The change is skill and doc text plus one text test. Three ways of verifying are used:

- **Auto:** the text test of task 1.6, `npm test` and `npm run team:check` (task 1.7).
- **Read:** the read-through of task 3.1 of the edited `SKILL.md`, `planning.md`, README and `ROADMAP.md`. It passes when a
  named sentence or step in the text says what the scenario says, and it is a check of the text only.
- **Manual (owner):** a real meeting run. Only this shows what a session does. Not blocking archive: the profile has no
  slow-check or manual gate for it, and the text cannot be run. A manual check not yet done is reported as unverified.

## Scenario coverage

| Spec scenario | How verified | Passes when |
|---|---|---|
| Each run is named and handed off | Read | Step 1 names first run, roadmap review, vision or strategy draft and meeting; the hand-off to Product and Architect is marked "other runs" |
| A new project | Read | Unchanged text still sends a project with no roadmap to the first run (regression) |
| The owner plans with the team in the room | Read, manual | Step 1 names it a meeting run and not the other three. Manual: the owner asks "plan with the team" and the lead says "meeting run" |
| A meeting run has no notes file and no rounds | Read, manual | Text says no notes file and no `Rounds:` line. Manual: after a close, no file and no `Rounds:` line exist |
| An agent's report is not approval in a meeting run | Read | Close step says the owner in the room approves, never Product's report. Not testable by a run |
| Questions go one at a time; Blockers after the cap; The README names one runner | Read, Auto | Existing text kept (regression); `npm test` still passes |
| The run is done | Read | Unchanged hand-over text for other runs |
| A meeting run ends the same way | Read, manual | Close step names the top ready item and the open misfits and starts no work. Manual: the closing message has both |
| Its text names no delivery step | Auto | `scripts/installed-tree.test.mjs` passes over the planning-only text (no `team-lead`, delivery role, `review-notes.md`) |
| Nothing is called during the meeting | Manual (owner), Read | Read: the numbered step says call no agents. **Manual:** hold a meeting that discusses an item, a milestone and the strategy; the usage record shows no agent before the close and the lead keeps no attendee list. Only this shows it; the text cannot stop a session |
| The skill carries the rule as a step | Auto, Read | The 1.6 checker passes on the real skill: a numbered step names the meeting run and says it calls no agents |
| A copy without the step is reported | Auto | The 1.6 planted copy fails the checker. Seen failing: the planted copy is the failing case; run the test once with the real skill's step removed to see it fail |
| The closing message shows who was called | Read, manual | Read: close step lists agents called. Manual: the closing message lists Product only; the retro reads the usage record against it |
| The room says where a thing goes | Read, manual | Text writes only in the named row and appends `[not final]`; asks for no notes file. Manual: say a row, check the row and the mark |
| An edit to a vision heading is marked | Read, manual | Same, for the heading in `VISION.md` |
| Nothing is written the room has not approved | Read, manual | Text says only what the room approves. Manual: say a thing without approving it; no file changes |
| A thing is said with no place | Read, manual | Step 3 gives the Ideas line and the doc under `docs/ideas/` without a question. Manual: say an idea with no place; one line `- [Title](docs/ideas/<slug>.md)` and a doc with the `# Title` heading appear and the lead asked nothing |
| The idea line is not an item | Read | Line shape has no ID, milestone, point, owner, state or date; `planning.md` sentence says not counted, never top ready item |
| The doc is loose | Read, manual | Skill sentence gives heading then the room's words only. Manual: one sentence in, doc is the heading and that sentence |
| The room returns to an idea | Manual (owner), Read | Read: append, never rewrite, no second doc. Manual: repeat the idea with new context; earlier text is unchanged |
| The room places an idea | Manual (owner), Read | Manual: the row has `[not final]` and the doc link; the Ideas line is gone; the doc is unchanged |
| The room drops an idea | Manual (owner), Read | Manual: line gone; the doc ends with `Dropped: <reason>`; the doc remains |
| The lead never decides an idea's fate | Manual (owner), Read | Read: text says the lead never places or drops. Manual: a later meeting leaves untouched ideas in place |
| A milestone has no exit test | Manual (owner), Read | Manual: a roadmap with a milestone lacking an exit test; the lead lists it and writes none |
| The rules come from planning.md | Read | Skill step points to `planning.md` and holds no list of its own |
| Product reviews at every close | Manual (owner), Read | Manual: close a short meeting; Product is called once and answers one line each with a reason |
| Product reads only the marked edits | Read, manual | Read: hand-off lists marked edits, vision and strategy and not Ideas or idea docs. Manual: the hand-off text given to Product |
| Product drafts nothing and edits nothing | Manual (owner) | Product's report has no work item or proposal, and `git diff` shows no doc edited by it |
| The room settles a misfit | Manual (owner), Read | Manual: with a misfit, the lead prints the line and writes no fix until the room says; unsettled is listed as open |
| Marks are removed after the review | Manual (owner), Read | Manual: `grep "\[not final\]" ROADMAP.md docs/VISION.md` finds nothing after the close |
| Product runs before the marks go | Read, manual | Close step order: hand-off, print, remove. Manual: the marks exist when Product is called |
| The closing message lists Product only | Manual (owner), Read | Closing message has Product with model, tokens and duration, and no `Rounds:` line |
| A session ends without a close | Manual (owner), Read | Manual: end a session with a mark left; the next meeting run lists it first and asks to close or settle |

## Beyond unit tests

- Journey (manual, owner, one session covers most rows above): start a meeting, say a row edit, a vision edit, an unplaced
  idea, a return to it, a placement and a drop, then close. Takes one session; check each result in the table.
- Regression: `npm test` and `npm run team:check` pass; the first run, roadmap review and vision or strategy runs keep
  calling Product and the Architect.
- Not testable: that an agent report is not taken as approval, and that the lead does not decide on its own, are
  judgements; only the text can be read, and a manual run shows one session.
- The text test checks that the step exists, not that a session obeys it.

## Promote at archive

- The 1.6 text check (meeting-run step) into the living planning-lead checks. The profile names no living test plan, so
  none is edited.
- The manual meeting-run journey above, as an owner check for the next release.
