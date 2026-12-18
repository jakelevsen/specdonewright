# Review notes

## Open questions

1. Closed (owner, round 1): R34 leftover is the due-check and the standing agenda; the vision-impact line is taken in
   by Product's after-meeting review; meeting notes are dropped. Recommended row: "An optional weekly planning meeting
   in the planning layer, started by the owner: a due-check, a standing agenda", `later`. The owner approves the row.
2. Closed (Architect, round 1): only `planning-lead` is modified.
3. Design: how are meeting edits marked not final? The owner said "potentially marking the updates as non-finalized"
   and "just workflow", so I did not invent a mechanism. Recommendation: the lightest thing that works with no new
   file, for example a plain marker line on the changed roadmap or vision rows that the closing step removes. Triage:
   settle in design; owner confirms if it adds any file or format.
   Closed (design): a `[not final]` text appended to each changed row or heading; no file; removed at the close.
4. Design: how does the person running the session close it, and what does each close do? Recommendation: one explicit
   close step in the skill (the person says so in the chat), which removes the not-final marks and then runs or skips
   Product's review. Triage: settle in design.
   Closed (design): the person says close in chat; Product reviews, then the marks go and the top ready item is named.
5. Design: does Product's review depend on how the meeting closes (owner: "may be dependent on how meeting ends")?
   Recommendation: it runs when the person closing asks for it, and not otherwise, so a quick meeting adds nothing.
   Triage: owner decides, since "may" leaves it open.
   Closed (owner, 2026-12-14): see Owner decisions 4.
6. Architect: does the after-meeting review need the Architect too? The owner named only Product, so it is left out.
   I think it is not needed: the room already did the Architect's thinking, and the review's questions are about
   vision, strategy and roadmap gaps. Triage: Architect to confirm in design; owner decides if the Architect asks to be
   kept.
7. Design (from owner decision 1): with no notes file and no attendee list, what does the lead write when the chat
   gives no clear direction on where a thing goes? Recommendation: it asks the room, and writes nothing until told.
   Triage: settle in design.
   Closed (design): the lead asks the room and writes nothing until told.
   Superseded by owner decision 7: an idea with no clear place goes at once to an Ideas section of `ROADMAP.md`, with
   no question to the room (design decision 4).
8. Design: the design adds about 22 net lines in skills and core files (round 2, with the Ideas rule), over the 10 the
   process allows without the owner's yes. Recommendation: yes (cut list in design.md; cuts reach about 16, not 10). Triage: blocks this change; owner decides.
9. Design: Product's review runs at every close, the lead's reading of owner decision 4. Triage: assumed; the design
   states it and the owner may correct it.

10. Proposal wording for the Ideas section (What Changes and Impact lines) is listed in design.md Open Questions for the
    lead to apply. Triage: lead.

11. Specs: round 1 finding 2 said `Rounds:` stays 0 unless the optional review runs; design 6 and owner decision 10 (review at every close) say no `Rounds:` line at all. The delta follows design 6. Triage: non-issue (design and owner decision 10 supersede the finding).
12. Specs: the Purpose line of `planning-lead` still says the lead calls Product and the Architect; a doc fix at archive, not in the delta (round 1 finding 1). Triage: defer to archive.

## Architect review, round 1

Scope fits the owner's input; no wording goes beyond it. R34 leftover as one `later` row is sound (answer to 1 stands as
a recommendation; owner decides).

**Answer to open question 2:** `planning-layer` and `roadmap-review-mode` do not list the planning runs or require the
lead to call Product and the Architect, so neither is modified. `first-run` only defines the first run, also unchanged.
Only `planning-lead` is modified. Settled.

Findings:
1. Non-blocker: the Modified Capabilities line names only the runs list and the "calls Product and the Architect" rule.
   The spec also says it in the Purpose line and the scenario "Each run is named and handed off". The delta in specs
   must cover the requirement "The planning lead runs planning" in full (a MODIFIED block replaces the whole
   requirement), and the Purpose is a doc fix at archive.
2. Non-blocker, for specs: the requirement "applies the questions rules" says the owner approves, records each agent's
   model and tokens, and starts at `Rounds: 0`. In a meeting run there are no agents and the room approves. The specs
   must say the owner, who is in the room, is the one whose approval counts (an agent's report never does), that the
   token record is empty, and that `Rounds:` stays 0 unless the optional review runs.
3. Non-blocker, for specs: the requirement "hands over at approved docs" demands a top ready item named. Say whether a
   meeting run must end the same way, or ends at the notes and the approved edits. Recommendation: the same ending, so
   one rule holds for all runs.
4. Non-blocker, for specs: "the lead checks against the roadmap rules and names gaps" needs a testable scenario (a
   roadmap with a milestone lacking an exit test: the lead lists it and does not write one). Tie it to the rules in
   `planning.md`, not a restated list.
5. Non-blocker: the proposal said the Impact lacked the source paths. Fixed: the source is `layers/planning/`, the
   `.claude/` copies are installed from it, and `README.md` also lists the runs. The tests that bind the two files are
   named in Impact; no size cap binds either.
6. Non-blocker, design: the lead's tool is a skill, so the "no agents" rule is text the session can still depart from
   (the owner's own reason for rejecting the ad hoc option). Design should place the rule in the skill's numbered steps,
   not as a note, and name how it is checked.

No blockers. One change, no split.

## Architect review, round 2

Checked the revision against the owner's input and the three owner decisions. Nothing is added beyond the owner's
words, and the dropped items (attendee list, dated notes file, meeting notes) are the ones decisions 1 and 2 removed.
No blockers.

**Answer to open question 6:** the Architect is not needed after the meeting. The room, with the developers in it, has
already done the Architect's thinking, and the review's three questions (vision impact, strategy impact, gaps in
strategy and roadmap) are Product's. The cost of leaving the Architect out is that a meeting edit is not checked for
fit with the architecture by an agent; that is covered by the developers present, and the owner can still ask for a
roadmap review run afterwards. Closed (Architect, round 2); the owner decides only if they want the Architect kept.

Findings:
1. Non-blocker: the owner's input said the hand-off is "optionally, only if asked in that meeting". The proposal says
   "After the meeting, Product reviews ..." and only that it "may depend on how the meeting closes", which reads as the
   default. Reword to: the review is optional and runs only when the person closing asks for it (this is also the
   recommendation in question 5, which is still the owner's to confirm).
2. Non-blocker: Impact says step 2 (the hand-off) "is skipped during" the meeting run. That is no longer true: the
   optional Product-only review is a hand-off. Say that step 2 is replaced in the meeting run by the optional review,
   with Product only and no Architect.
3. Non-blocker: Why ties the change to S3 ("developers answer product questions themselves"); the owner did not name
   S3. It is a fair reading, but the owner should see it as Product's mapping, not their words. The R34 row keeps
   S2, S6 only; say whether S3 is added to the row or only cited in the proposal.
4. Non-blocker: Impact is otherwise accurate (files, the two binding tests, README steps, `.claude/` copies, spec delta,
   R34 row). The R34 row in ROADMAP.md still has the old four-part text until the change is built, as intended.
5. Carried forward, unchanged: round-1 findings 1, 2, 3, 4 and 6 are for specs and design; open questions 3, 4, 5 and 7
   are design. Finding 2 of round 1 also needs "Rounds:" to stay 0 unless the optional review runs.

## Architect review, specs round 1

Checked the delta against the design, owner decisions 1 to 10 and the current `planning-lead` spec. The three MODIFIED
blocks repeat their whole requirement (runs, questions rules, hands over), with all earlier scenarios kept. Each
requirement is testable and states behaviour. Open questions 11 and 12 are accepted as triaged. No blockers.

Findings:
1. Non-blocker: "The meeting run writes only where the room says" marks only a change "to an existing roadmap row or
   vision heading", but "The room places an idea" writes a row marked `[not final]`, and Product reviews only marked
   edits. A new row or heading the room adds would be unmarked and never reviewed. Say that a row or heading the lead
   adds or changes is marked (design decision 1 says "changes"). Tasks follow the wider reading.
2. Non-blocker: "The close" says Product reads "only the marked edits" and also hands it the vision and the strategy.
   Say Product reads the marked edits, the vision and the strategy, and not the Ideas section or idea docs (the scenario
   already says it that way).
3. Non-blocker: the idea requirement is long and holds about ten rules in one block. It is testable through its seven
   scenarios; consider no split, only awareness at archive.
4. Non-blocker: the spec does not require the `## Ideas` section, its opening line or the `planning.md` sentence on
   ideas. They are in the design and covered by tasks; no spec change needed.
5. Escalation, process (not spec): the design's Migration Plan says to re-install the `.claude/` copies. The profile
   says only the owner reinstalls, from a tag, and to stop and ask before reinstalling; `layers/` changes reach the
   installed copy only after a release. The tasks mark the reinstall owner-gated and do not run it in apply.

## SQE review, tasks round 1

Checked every scenario in `test-plan.md` against tasks.md. Verification is by text test (1.6, 1.7) and read-through (3.1);
the manual meeting run is the owner's and is not a task. No blockers.

Findings:
1. Non-blocker: no task runs a real meeting. "Nothing is called during the meeting", the idea scenarios and the close
   scenarios are only shown by a session; 3.1 reads text. Marked manual, owner, not blocking archive in the test plan; the
   retro reads the usage record. Consider noting it under Open for the owner.
2. Non-blocker: task 3.1 lists areas but not the scenario "Its text names no delivery step" (covered by 1.7) or the
   `ROADMAP.md` Ideas section; 3.1 should also read `ROADMAP.md`. Every scenario still has a task (1.1 to 1.4 write it,
   1.6 and 1.7 or 3.1 verify it).
3. Non-blocker: 1.6 asserts the step exists; the planted-copy failing case is in the task, so the check is seen failing.

## Engineer review, group 1 round 1

Rounds: 5

Checked `git diff change/meeting-run..HEAD` against tasks 1.1 to 1.7, design decisions 1 to 7 and the planning-lead
delta. `npm test` (273 pass, 0 fail, 2 skipped) and `npm run team:check` (32 files match) both ran and pass. Net size:
SKILL.md +10, planning.md +6, README +0 lines (two lines made longer), about 16 in all, inside the design's 24. No
delivery role, `team-lead` or `review-notes.md` in the planning-layer text. The test fails on a copy without step 2
(planted copy, one report) and passes on the installed skill.

Findings:
1. Non-blocker: design decision 3 says the next meeting run starts by listing leftover `[not final]` marks and asking
   the room to close or settle them. SKILL.md step 7 lists them at the close instead, and nothing says to ask the room.
   Move the sentence to step 3 (or the start of a meeting run) and add "ask the room to close or settle them", or the
   lead records the deviation in Lead notes.
2. Non-blocker: README lines 88 and 90 now run to 154 and 144 characters, past the 120 wrap the file mostly keeps;
   re-wrap them. SKILL.md line 3 (description) is one long line as before.
3. Non-blocker: the checker needs "meeting run" and "call no agents" on one line, so re-wrapping step 2 would fail the
   test on the real skill. It fails loudly, so acceptable; no change needed.
4. Deviation, step 3 says "the roadmap and vision" for backticked file names: accepted. The install link test would
   break on a backticked name that is not a path in the installed tree, and the meaning is the same. Non-blocker.
5. Deviation, planning.md says "never first on the ready list" for "never the top ready item": accepted. The planted
   copy test replaces the first "top ready item", so the original wording would have moved the target; the meaning is
   the same. Non-blocker. Task 1.2's wording could be corrected in tasks.md by the lead.
6. Non-blocker: no blockers. The ROADMAP edits match task 1.4 (R34 reworded, Ideas section after Items, no
   `docs/ideas/` folder, no other mention of R34's old wording).

## Engineer review, group 1 round 2

Rounds: 6

Checked `git diff 5b6d361..HEAD` (README, SKILL.md, tasks.md note) against design decisions 3 and 4 and the spec.
`npm test` (273 pass, 0 fail) and `npm run team:check` pass; ran again at HEAD.

Round 1 findings: 1 fixed (SKILL.md step 3 now lists leftover marks and asks the room to close or settle them, as
design 3 says). 2 fixed (README steps 2 and 3 re-wrapped under 120). 5 recorded in tasks.md 1.2.

Round 2 additions match design 4: unmarked Ideas line, no front matter, date or sections, append and never rewrite, no
second doc, placing (marked row, link, remove the line, keep the doc), dropping (`Dropped: <reason>`), never delete,
never place or drop unasked, Product reads the marked edits and not Ideas. Done when covers the no-notes-file case.
SKILL.md is 35 lines (+13 against the design's +12); about 19 net in all, inside 24. No delivery role, `team-lead` or
`review-notes.md` named.

Findings (no blockers):
1. Non-blocker: SKILL.md lines 29 and 35 are 137 and 147 characters, past the 120 wrap (step 7's closing-message
   sentence and the Done when line); re-wrap. Step 7 also wraps mid-sentence oddly ("A meeting run / has no").
2. Non-blocker: the design says "an idea may also be added by hand"; the skill's "never place or drop an idea
   unasked" does not conflict. The roadmap-review proposal of a placement is not in the skill, which is fine as design
   puts it in `planning.md`'s review, unchanged here.

## Architect pre-archive review

Read every project doc the change touches. Roadmap edits: none (R34 already reworded, Ideas section present; the Ready
list does not mention R34's old wording).

1. Non-blocker, fixed: `CHANGELOG.md` had no entry. Added an Unreleased entry for the meeting run and Ideas section.
2. Non-blocker, fixed: root `README.md` step 3 read as if a meeting run kept the notes file. Reworded.
3. Non-blocker, fixed: the layer `README.md` said the lead applies triage and the round cap in "a planning run" with no
   exception. Added a one-line pointer saying a meeting run has none.
4. Non-blocker, not fixed: the skill's frontmatter description still lists "applies the round cap" after the meeting
   exception. A source edit with a text test beside it; fine to leave, or fold into a later skill change.
5. No blocker. `docs/VISION.md`, the planning-layer and roadmap-review-mode specs and `team-profile.md` need no change.
   The `planning-lead` spec delta modifies the three requirements that said "calls Product and the Architect" and
   "keeps the notes", so archive fixes the main spec. Open for the owner: tasks 2.1 and 2.2, not blocking archive.

## Lead notes

- Round 2, Architect finding 2: Impact reworded by the lead (step 2 is replaced by the optional Product-only review, not
  skipped). Findings 1 and 3 wait on the owner (Q5, and whether S3 goes on the R34 row).

- Design round 2: merged the duplicated Migration Plan and Open Questions sections in design.md; applied the Ideas
  wording (Q10) to the proposal's What Changes and Impact.

- Design: no engineering role notes; the change is docs and skill text only, with no code, data or server.

- Specs round 1: findings 1 (mark added or changed rows) and 2 (Product reviews only marked edits, reading the vision
  and strategy to judge them) fixed in the spec by the lead. Finding 5 is not a new owner question: reinstalls are
  already an owner stop after a release, so the design and proposal now say the owner re-installs from the release tag;
  tasks group 2 is that owner step. Findings 3 and 4 need no change (scenarios cover 3; design and tasks cover 4).

- Tasks round 1 (SQE): finding 1 added as task 2.2 (owner's real meeting run, manual, not blocking archive); finding 2
  added the `ROADMAP.md` Ideas section to task 3.1. Finding 3 needs no change.

- Group 1 round 2: the lead re-wrapped SKILL.md lines 29 and 35 to 120 (engineer round 2 non-blocker). SQE's
  read-through round 2 found every scenario covered and ticked task 3.1.

- Pre-archive: the lead fixed the skill description the Architect flagged ("applies the round cap" now sits before
  "except in a meeting run"). Phase step 8: the profile names no living test plan and no help doc changes, so SQE has
  nothing to promote; Product does not join, since the vision and strategy do not change. Tasks 2.1 and 2.2 (owner
  steps) moved to `docs/process/owner-queue.md` under Manual steps waiting, so their boxes became plain lines.
- Usage, all agents on Sonnet, tokens as each completion notice reported:
  Product 3 runs, about 64k (proposal 17k, revision 16k, specs 31k).
  Architect 7 runs, about 193k (proposal reviews 27k and 15k, design 31k, design revisions 23k and 33k, spec review and
  tasks 40k, pre-archive 25k).
  SQE 2 runs (one continued), about 72k (test plan 27k, read-through 21k and 24k).
  Engineer: builder about 68k (group 1 30k, round 2 39k); reviewer about 56k (25k and 32k).
  Main session (Opus) tokens and time not captured; cost not recorded for any run.

- Archive link repoint: no link changed. The one `../` target, `../ideas/` in tasks.md 1.5, is inside a code span and
  was skipped; none left unresolved.

- Final check (Architect): the docs agree with the merged spec. Fixed the planning-lead spec's Purpose, which still said
  the lead calls Product and the Architect in every run (open question 12). Left for the owner: `docs/ideas/` does not
  exist yet, so the `../ideas/` link in `docs/process/team-profile.md` points at nothing until the first idea is
  captured; ROADMAP's R34 row stays `later` because the weekly due-check is not built.

## Owner decisions

2026-12-14, on the round-1 proposal (owner's words quoted):

1. Notes: "the 'dated notes' line sounds a little strict. I do not think we need a list of people in the room. Planning
   meetings are generally a little loose and iterative. Just someone in chat saying where to put it is enough." No
   attendee list and no formal notes file; someone in the chat saying where a thing goes is the direction to write it.
2. Rest of R34 (open question 1): "I am ok with product reviewing to see if strategy or vision is impacted (or anything
   missing in strategy and roadmap). It may be dependent on how meeting ends." Product's review after the meeting
   covers vision and strategy impact and gaps in the strategy and roadmap; whether it runs may depend on how the
   meeting ends.
3. Ending (Architect finding 3): "agreed. Though it may just be workflow (potentially marking the updates as
   non-finalized) and it is up to the person running the session to close." The run ends by naming the top ready item,
   but meeting edits may stay marked not final until the person running the session closes it.

4. Product's review (Q5, Architect round 2 finding 1): "product does NOT work on proposals of any work items. Just
   reviews if roadmap impacts strategy or vision. Still leverage product to keep roadmap coherent with strategy and
   vision." Product's after-meeting review is limited to that coherence check and drafts no work items or proposals.
   Lead's reading, for the owner to correct: the review runs at the session's close (not only on request).
5. The R34 row as recommended: "An optional weekly planning meeting in the planning layer, started by the owner: a
   due-check, a standing agenda", S2, S6, `later`. S3 stays cited in the proposal only, not on the row (Architect
   round 2 finding 3).
6. Go to design: approved.

7. Holding place for ideas (on design Q7, "ask the room and write nothing until told"): "we would want a holding place
   (just throw ideas out there and we would review later) ... I don't want the flow of meeting to be slowed by always
   asking where it should be placed. It should be ok to just capture the idea, to be placed / finalized later." The
   owner thought an unprioritized "ideas" place already exists; it does not in this repo (the roadmap has milestones
   and items only, each item needing a milestone and strategy point), so the change adds one. Q8 (size) and Q9 (Product
   at every close) are still open for the owner.

8. Ideas shape (refines decision 7): "the 'ideas' are just in a separate section of the roadmap with 'links' to a
   docs/ideas (next to docs/architecture). It's a holding tank so ideas and context aren't lost." Each idea is a line
   in the roadmap's Ideas section linking to its own doc under `docs/ideas/`, which keeps the context said in the room.

9. Idea docs are loose: "The formatting and what to capture is really loose. As an analogy, it is the same as writing a
   post-it note to not forget. It could be a sentence or two, or a well thought out idea but de-scoped or to be
   revisited." Only the heading is fixed; the lead adjusted design decision 4 to say so.

10. Q8 size: "yes" (about 24 net lines in skills and core files). Q9: "yes", Product's coherence review runs at every
    close.

Usage: missing: main-session tokens and all dollar costs were not captured; agent tokens are in Lead notes.

Rounds: 7
