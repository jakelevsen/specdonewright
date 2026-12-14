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
- A way to mark meeting edits not final, a close step, and a holding place for ideas with no clear place (owner decisions
  7 and 8: a roadmap line and one small doc per idea), with no notes file.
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

**4. Ideas with no clear place (question 7, superseded by owner decisions 7 and 8): the lead captures it at once, with
no question to the room, as one line in an `## Ideas` section of `ROADMAP.md` (after the Items table) that links to
the idea's own doc under `docs/ideas/`.** Why: asking slows the meeting (decision 7), a line in a holding section is not
a claim about where the thing belongs, and the doc keeps the context so neither idea nor context is lost (decision 8).
Rejected: asking the room and writing nothing (the old Q7 answer); a best guess in the Items table (an unapproved row);
one shared ideas file (a long file the room does not read, and context from many ideas mixed); the context inline in the
roadmap (the roadmap is a table of rows, and context would grow it).
- *Roadmap line:* `- [Title](docs/ideas/<slug>.md)`: the title in the room's words, and the link. No ID, milestone,
  strategy point, owner, state or date. The section opens with one line saying what it is. No marker: an idea is not
  final by definition, and the close has nothing to remove.
- *Idea doc, loose by design (owner decision 9):* a post-it so nothing is forgotten. Only a `# Title` heading (the
  same words as the roadmap line) is fixed; the rest is whatever the room said, in its words, from one sentence to a
  well-thought-out idea that was de-scoped or is to be revisited. No front matter, date, owner, state or required
  sections. The lead writes it at once in the meeting, in the same step as the roadmap line, without asking the room.
- *Template: none.* One sentence in the skill step gives the rule (a heading, then the room's words). A template would
  make a post-it into a form. An idea may also be added by hand or from another run (for example work cut from a
  change); this change sets only how the meeting run adds one.
- *File name:* `docs/ideas/<slug>.md`, the slug the title in lower case with hyphens. No date, number or ID, so a name
  never needs to change when the idea is placed. A slug already in use is the same idea, so see the next point.
- *Room returns to an idea:* yes, the lead adds to the existing doc, also without asking: it appends the new context
  below the old, in the room's words, and never rewrites or deletes earlier text. It does not write a second doc for
  the same idea.
- *Placed or dropped:* the doc is kept as the record and is never deleted by the lead. When the room places the idea,
  the lead writes the row (or vision text) marked `[not final]`, links the idea doc from it for context, removes the
  line from Ideas (moved, not copied) and leaves the doc as it is. When the room drops it, the lead removes the line
  from Ideas and appends one line to the doc, `Dropped: <the room's reason>`, so a reader of the doc knows. Why keep:
  the owner's point is that context is not lost, and a deleted doc loses it; a kept doc is small and costs nothing to
  carry. Rejected: deleting on place or drop (loses the context the owner asked to keep); keeping a "Placed" line with a
  row ID (an ID can change, and the row's link already says it).
- *Roadmap rules* (one sentence in `planning.md`, next to "Every item names its milestone"): an idea is a line linking
  to its doc under `docs/ideas/`, not an item, not ordered, not counted toward a milestone's exit test, and never the
  top ready item. The rule "an item that cannot name its milestone and strategy point is listed as such, not ordered"
  stays; an idea is simply not yet an item.
- *Who moves it:* the room, at a later meeting or at the close, by saying where it goes. A roadmap review may also
  propose a placement or a drop as a one-line proposal for the owner to approve. Product drafts no work item from an
  idea (decision 4 of the owner), at the close or elsewhere. The lead never places or drops an idea on its own.
- *Product's close review reads the Ideas section and the idea docs: no.* It reads only the marked edits. An idea is
  not yet a claim on the strategy, and reading ideas invites Product to draft from them. The roadmap review reads the
  whole roadmap, ideas included, and may open an idea doc to write a placement proposal.
- *Doc map: `docs/ideas/` does not join it.* The doc map names roles other docs rely on, and the roadmap's links
  already lead to each idea doc. An idea doc holds no fact other docs repeat, so editing one is never a "rewrite of a
  doc in the doc map" and starts no final check. The layer's README doc-role table gains no row (no core growth); this
  repository's profile adds `docs/ideas/` to its "Also read when relevant" line, a project doc. A planning-only project
  gets the path from the skill step and `planning.md` sentence, as `docs/planning/` is the default for planning notes.
  The owner's example "next to `docs/architecture`" is only a pointer: this repository has no such folder (the
  architecture doc is `README.md`), and the path stays `docs/ideas/`.
- *Tests and specs:* no test reads `ROADMAP.md`, `docs/ideas/` or the skill's step text for ideas, so none breaks. The
  install tests and `scripts/installed-tree.test.mjs` check names of delivery roles, `team-lead` and `review-notes.md`;
  `docs/ideas/` is a path, not a name they list, so the new text passes. No test checks links in the roadmap. `planning.md`
  keeps its section order and **First run** paragraph. `planning-layer` (doc roles, final check) and
  `roadmap-review-mode` need no change: ideas are not items, and `docs/ideas/` is not a doc role. The `planning-lead`
  delta gains scenarios: a thing said with no place is written as a roadmap line linking to a new idea doc and the room
  is not asked; the room returning to an idea appends to its doc; a placed idea's doc is kept and linked from the row.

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
Architect, except in a meeting run"; step 1 +clause; new steps 2, 3 and 7 (step 3 also gives the idea-doc rule); steps 2 to 4 of today move
to 4 to 6 and gain "other runs". About +12 lines net. `planning.md`, Roadmap review: one paragraph after **First run**, about +9
lines: what a meeting run is, the marker, the close, Product's limited review, the roadmap-rules check, the Ideas rule
and `docs/ideas/`. It names no
delivery role, `team-lead` or `review-notes.md`. `README.md` "Using planning alone" steps 2 and 3: the run list gains
the meeting run, and "It calls Product and the Architect" gains "except in a meeting run", about +3 lines. The `.claude/`
copies are re-installed by the owner from the release tag after this change ships. Total in skills and core files is about 24 net lines (12 + 9 + 3), over the 10 a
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

Edit the two sources in `layers/planning/`, README and ROADMAP.md (R34 row and the new Ideas section), this profile's
"Also read when relevant" line (`docs/ideas/`), run the tests; the owner re-installs the
`.claude/` copies from the release tag after this change ships. Rollback is reverting the pull request; nothing in a project's data changes. `docs/ideas/` is created by the first idea, not by this change.

## Open Questions

- Net lines about 24 in skills and core files (12 + 9 + 3), over the 10 allowed without the owner's yes. The
  `ROADMAP.md` Ideas section, the idea docs and the profile line are project docs, not counted. Recommendation: yes.
  Cut list, in order, if no: the unclosed-session clause (-2), the README gain (-3), the Product-model line in the
  closing message (-1) leaves about 18; getting to 10 also needs the `planning.md` paragraph cut to 3 lines, which drops
  the roadmap-rules sentence the Ideas rule needs, so the Architect does not recommend going that far. Owner: yes
  (decision 10).
- Review at every close (not on request) is the lead's reading of decision 4, which the owner may correct. Owner: yes
  (decision 10).
- Proposal wording for the Ideas section (owner decision 8): applied to the proposal by the lead.
