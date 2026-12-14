## 1. Meeting run: skill, planning text, README, roadmap, profile, test [agent: team-engineer]

Docs-only change plus one text test, so one group, one branch and pull request. Each step names the spec requirement it
covers. Keep to the design's net size (about 24 lines in skills and core files, owner decision 10).

- [x] 1.1 Edit `layers/planning/.claude/skills/team-planning-lead/SKILL.md` as design decisions 2, 3, 4 and 7 say:
  description line gains "except in a meeting run"; step 1 names the meeting run; new numbered step 2 "In a meeting run,
  call no agents"; new step 3 (write only what the room approves and only where it says, mark each row or heading the
  lead adds or changes `[not final]`, capture an unplaced thing at once as an Ideas line plus a doc under `docs/ideas/`
  with the one-sentence doc rule, check the result against the roadmap rules in `planning.md` and name each gap without
  filling it); the old hand-off, triage and record steps become 4 to 6 marked "other runs"; new close step 7 (Product,
  one fresh agent, handed the marked edits, vision and strategy; print its lines; remove every mark and name the top
  ready item; closing message lists Product only, with model, tokens, duration, and open misfits; a close with no
  `Rounds:` line; leftover marks listed by the next meeting run). Covers "The meeting run calls no agents", "writes
  only where the room says", "captures anything unplaced as an idea", "names gaps", "The close".
- [x] 1.2 Edit `layers/planning/.claude/team/planning.md`: one paragraph after **First run** in the Roadmap review section
  (what a meeting run is, the marker, the close, Product's limited review, the gap check) and one sentence next to
  "Every item names its milestone" on ideas (a line linking to a doc under `docs/ideas/`, not an item, not ordered, not
  counted toward an exit test, never first on the ready list; changed from "top ready item" because the First run planted-copy test replaces the first such phrase). Keep the section order and the **First run** paragraph. Name no
  delivery role, `team-lead` or `review-notes.md`.
- [x] 1.3 Edit `README.md`, "Using planning alone" steps 2 and 3: the run list gains the meeting run, and "It calls
  Product and the Architect" gains "except in a meeting run".
- [x] 1.4 Edit `ROADMAP.md`: reword the R34 row to "An optional weekly planning meeting in the planning layer, started
  by the owner: a due-check, a standing agenda" (S2, S6, owner, `later`); add an `## Ideas` section after the Items
  table with its one opening line saying what it is (a holding place for ideas with no place yet, each line linking to a
  doc under `docs/ideas/`; not items, not ordered). Create no `docs/ideas/` folder. Check the Ready list and Open for
  the owner for any mention of R34's old wording.
- [x] 1.5 Edit `docs/process/team-profile.md`: add `[ideas](../ideas/)` to the "Also read when relevant" line. Do not add
  `docs/ideas/` to the doc map's roles.
- [x] 1.6 Add the text test in `scripts/roadmap-review.test.mjs` or a small test beside it, in the repository's checker
  pattern (one checker over the skill text, returning what is missing): the skill has a numbered step naming the meeting
  run that says it calls no agents. Include a planted copy of the skill lacking that step, and assert the checker reports
  it; assert the real installed-layer skill passes. Covers "The skill carries the rule as a step" and "A copy without
  the step is reported".
- [x] 1.7 Run `npm test` and `npm run team:check`; both pass, including `scripts/installed-tree.test.mjs` (planning-only
  text names no delivery role, `team-lead` or `review-notes.md`) and the roadmap-review test.

## 2. Reinstall the `.claude/` copies [owner step, not run in apply]

The profile says only the owner reinstalls here, from a tag, and to stop and ask before it. The design's Migration Plan
lists the reinstall; it cannot happen in this pull request without the owner. Do not edit the `.claude/` copies by hand
(`npm run team:check` fails on an edit).

- 2.1 (moved to the owner queue at archive) Owner, after the next release tag: reinstall with
  `node scripts/install.mjs install --target . --layers planning,delivery --ref <tag>`, then `npm run team:check`.
  Apply leaves this open and records it under Open for the owner; archive does not wait for it.
- 2.2 (moved to the owner queue at archive) Owner, after 2.1: run one real meeting run and report whether any agent was called before the close, whether
  unplaced things went to Ideas without a question, and whether the close ran Product once and removed the marks. The
  manual scenarios in the test plan pass on this report. Recorded under Open for the owner; archive does not wait.

## 3. Check the scenarios by reading [agent: team-sqe]

- [x] 3.1 Read the edited skill, `planning.md`, README and the `ROADMAP.md` Ideas section against each scenario in the delta (runs named, no agents,
  write where the room says, ideas, gaps, close, no `Rounds:` line, no notes file) and list any scenario no text covers.
