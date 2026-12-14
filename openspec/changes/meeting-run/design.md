## Context

The planning lead (`layers/planning/.claude/skills/team-planning-lead/SKILL.md`, 22 lines) has three runs and always
hands off to Product and the Architect. The owner wants a fourth run for planning with the developers in the room: the
lead facilitates and writes, calls no agents during the meeting, and keeps no attendee list or notes file (owner
decisions 1 and 3). Product's only part is a coherence review of the roadmap edits against strategy and vision, with no
work items or proposals (decision 4). The skill is text in the main session, so a rule in it can be departed from;
design must put the rule where it is a numbered step and say how it is checked (round 1 finding 6).

Constraints: the lead's text names no delivery step (spec); `planning.md` text names no delivery role, `team-lead` or
`review-notes.md` (`scripts/installed-tree.test.mjs`); `planning.md` keeps its section order and **First run**
paragraph (`scripts/roadmap-review.test.mjs`). No test reads `ROADMAP.md` or `VISION.md`, so a marker in them breaks
none. Core stays free of project names.

## Goals / Non-Goals

**Goals:**
- A meeting run in the skill, with "calls no agents during the meeting" as its own numbered step.
- A way to mark meeting edits not final, a close step, and a holding place for ideas with no clear place (owner decision
  7), all with no new file.
- Product's review at the close, limited as decision 4 says.

**Non-Goals:**
- Due-check, standing agenda (rest of R34), meeting notes, attendee list, a dated notes file.
- Any Architect part after the meeting (round 2 answer to question 6).
- Product drafting work items or proposals from a meeting.

## Decisions

**1. Not-final marker (question 3): the text `[not final]` appended to each roadmap row or vision heading the lead
changes in the meeting.** The lead adds it when it writes; the close removes it. Why: it is visible in the file the
room is looking at, needs no new file, and tells Product exactly which rows to review. Rejected: (a) the uncommitted git
diff as the marker, since it needs no text but is invisible to the room and lost if anything is committed mid-session;
(b) a list of changed rows in a notes file or in chat only, which is the new file or format the owner declined, or
scrolls away; (c) a front-matter or status column, a new format. The marker must never reach a pull request: the close
removes it, and the final check on any roadmap-editing pull request already reads the docs.

**2. The skill's meeting steps (question 4, round 1 finding 6).** The skill is renumbered; the meeting run uses these
steps, in order:
- *Name the run* (step 1) gains "or a meeting, when the owner asks to plan with the team in the room".
- *Step 2, "In a meeting run, call no agents."* The room does Product's and the Architect's thinking; the lead only
  facilitates and writes. It stands as its own step, not a note.
- *Step 3, write what the room says.* The lead writes into `ROADMAP.md` and `VISION.md` only what the room approves
  and only where someone in the chat says it goes, marking each change to an existing row or heading `[not final]`.
  Anything said with no clear place goes at once into the roadmap's Ideas section (decision 4), with no question to the
  room. It checks the result against the
  roadmap rules in `planning.md` and names each gap (for example a milestone without an exit test) for the room to
  settle, without filling it.
- *Step 7, close.* See decision 3.
The hand-off, triage and record steps stay for the other runs and are marked "other runs"; in a meeting run the hand-off
is replaced by the close. Why a separate step per duty: each can be checked on its own.

**3. The close (questions 4 and 5).** The person running the session closes it by saying so in the chat. Then the
lead, in this order:
1. Hands Product, one fresh agent, the marked rows, the vision and the strategy. Product answers in its report, one
   line each, with a reason: does a marked edit affect the vision or strategy, does it fit them, and is anything missing
   in strategy or roadmap (owner decisions 2 and 4). Product drafts no work items or proposals and edits no doc. The
   lead passes the model as the README says.
2. Prints Product's lines to the room. A misfit is settled by the room through the usual chat direction; the lead
   writes no fix on Product's word. A misfit the room leaves open is listed in the closing message as open.
3. Removes every `[not final]` and names the top ready item. The closing message also carries Product's model, tokens
   and duration, since there is no notes file to record them in.
Product runs before the marks go, so it can find what changed. Review runs at every close: this is the lead's reading of
decision 4, held as assumed (see Open Questions). Rejected: running the review on request only (round 2 finding 1's
wording), which the owner's "keep roadmap coherent" in decision 4 reads past; the Architect in the review (answered
no in round 2); marks removed before the review, which leaves Product nothing to find.
A session that ends without a close leaves its marks. The next meeting run starts by listing any `[not final]` it finds
and asking the room to close or settle them; no other run is changed.

**4. Ideas with no clear place (question 7, superseded by owner decision 7): the lead captures it at once in an
`## Ideas` section of `ROADMAP.md`, after the Items table, and does not ask the room.** Why: asking slows the meeting
(decision 7), and a line in a holding section is not a claim about where the thing belongs. Rejected: asking the room
and writing nothing (the old Q7 answer, which the owner overruled); a best guess in the Items table (an unapproved row);
a new ideas file (a new file; the roadmap is already what the room looks at).
- *Entry:* one plain line, the idea in the room's words. No ID, milestone, strategy point, owner or state. The lead adds
  nothing else, not even a date. The section opens with one line saying what it is.
- *Marker:* none. An idea is not final by definition, so `[not final]` would add nothing, and the close has nothing to
  remove from it.
- *Roadmap rules* (one sentence in `planning.md`, next to "Every item names its milestone"): an idea is not an item, is
  not ordered, is not counted toward a milestone's exit test, and is never the top ready item. The rule "an item that
  cannot name its milestone and strategy point is listed as such, not ordered" stays as it is; an idea is simply not
  yet an item.
- *Who moves it:* the room, at a later meeting or at the close, by saying where it goes; the lead then writes the row
  (or vision text) marked `[not final]` and removes the line from Ideas (moved, not copied). A roadmap review may also
  propose a placement or a drop as a one-line proposal for the owner to approve, like any other roadmap proposal. Product
  drafts no work item from an idea (decision 4 of the owner), at the close or elsewhere. The lead never places an idea
  on its own.
- *Product's close review reads the Ideas section: no.* It reads only the marked edits. An idea is not yet a claim on
  the strategy, so there is nothing to check, and reading ideas invites Product to draft from them. The roadmap review
  reads the whole roadmap, ideas included, as it reads everything else.
- *Tests and specs:* no test reads `ROADMAP.md`, so none breaks. `planning.md` gains the one sentence, so it names
  "idea" but no delivery role (installed-tree test) and leaves the section order and **First run** paragraph alone.
  `roadmap-review-mode` and `planning-layer` need no change: ideas are not items, so "every item names its milestone"
  is untouched. The `planning-lead` delta gains one scenario: a thing said with no place is written to Ideas and the
  room is not asked.

**5. How "calls no agents" is checked.** Text cannot stop a session, so two checks, neither claiming to prevent it:
- A text check: `scripts/roadmap-review.test.mjs`, or a small test beside it, asserts the skill has a numbered step
  that names the meeting run and says it calls no agents, with a planted copy lacking it reported (the repository's
  pattern for its other checks).
- A record check: the closing message lists every agent called. Any agent before the close is a breach; at the
  closing it must show Product only. The retro for the change reads the usage record and the closing message against it.

**6. Rounds and approval.** A meeting run has no notes file, so no `Rounds:` line and no round cap: Product's one
review is not a round. The approval that counts is the owner's, who is in the room; an agent's report never is. Spec
text must say this (round 1 finding 2).

**7. Files and size.** `SKILL.md`: description line loses "Calls Product and the Architect" for "Calls Product and the
Architect, except in a meeting run"; step 1 +clause; new steps 2, 3 and 7; steps 2 to 4 of today move to 4 to 6 and
gain "other runs". About +11 lines net. `planning.md`, Roadmap review: one paragraph after **First run**, about +8
lines: what a meeting run is, the marker, the close, Product's limited review, the roadmap-rules check, the Ideas rule. It names no
delivery role, `team-lead` or `review-notes.md`. `README.md` "Using planning alone" steps 2 and 3: the run list gains
the meeting run, and "It calls Product and the Architect" gains "except in a meeting run", about +3 lines. The `.claude/`
copies are re-installed from `layers/planning/`. Total in skills and core files is about 22 net lines (11 + 8 + 3), over the 10 a
change may add without the owner's yes (see Open Questions).

## Risks / Trade-offs

- A marker left in a file by a session that never closes, later committed → the next meeting run lists marks first;
  the final check on a pull request reading the roadmap sees it.
- "Calls no agents" is text and can still be departed from → the two checks in decision 5 catch it after the fact only.
- Review at every close adds an agent run to a quick meeting → Product's task is small (marked rows only); the owner
  can correct the assumption.
- Product's lines on an open misfit live only in the chat → listed in the closing message; the room can say where to
  write them, for example a roadmap open item.

## Migration Plan

Edit the two sources in `layers/planning/`, README and ROADMAP.md (R34 row and the new Ideas section), re-install the
`.claude/` copies, run the tests. Rollback is reverting the pull request; nothing in a project's data changes.

## Open Questions

- Net lines about 22 in skills and core files, over the 10 allowed without the owner's yes. The `ROADMAP.md` Ideas
  section is a project doc, not counted. Recommendation: yes. Cut list, in order, if no: the unclosed-session clause
  (-2), the README gain (-3), the Product-model line in the closing message (-1) leaves about 16; getting to 10 also
  needs the `planning.md` paragraph cut to 3 lines, which drops the roadmap-rules sentence the Ideas rule needs, so the
  Architect does not recommend going that far. Triage: blocks this change; owner decides.
- Review at every close (not on request) is the lead's reading of decision 4, which the owner may correct. Triage:
  assumed; the design states it.
- Proposal wording for the Ideas section: applied to the proposal by the lead.
