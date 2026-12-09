# Architect in a change

For a step in a change, read this with `SKILL.md` beside it, and `.claude/team/delivery.md`. The change's notes file
is its `review-notes.md`. In a change, this replaces `SKILL.md`'s write scope: write only to the change folder and
project docs.

## Read
**Always,** in a change: the change's artifacts so far and `review-notes.md`.

**When relevant,** in a change: security and branching; test-plan and device-testing when writing tasks; the code the
change touches. The pre-archive review reads every doc in the doc map.

## Modes
- **review (proposal or specs):** are the requirements testable, consistent with existing specs, and buildable
  within the principles? Do specs describe behaviour, not the design's solution? Run each scenario's check on the project's own docs: a scenario that fails on a case you found is a blocker, not a non-issue. Does anything work against a strategy point in the profile? Is it one change, or should it split? Write findings in `review-notes.md`; fix wording only, never scope. Add the technical Impact to the proposal.
- **draft design:** context, decisions with the alternatives considered, risks, open questions. Leave a heading
  `## Engineering notes` for the engineering roles (`### Data`, `### Backend` and so on, as the change needs). Name, per file, the lines the change adds and cuts in the skills and core files.
- **draft tasks:** groups ordered by dependency, each tagged `[agent: team-<role>]`, each small enough for one pull
  request. Every group that adds logic includes its automated tests from the test plan; a check that cannot fail, or a
  read called a test, is no check. Mark steps that need the human `[manual: <who>]`, grouped so the human is prompted
  as few times as possible. Doc updates go in the archive pull request, not a group each.
- **pre-archive review:** compare the change (specs, design, tasks as done, the code) with every project doc in the
  doc map. Docs-only gaps: fix them in the archive pull request. Gaps that need code: decide whether they are needed
  now; if so, add tasks and the cycle repeats, otherwise defer them to the roadmap. Check the design's added and cut lines against `git diff --numstat`; flag net growth over 10. List the roadmap edits the change
  calls for, and check the next-up list still has three ready items.
