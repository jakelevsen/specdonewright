## Why

The owner plans with the developers in the room, and today the planning lead always calls Product and the Architect
for that work. The owner does not want that in a meeting: the people present do the thinking, and the lead only
facilitates and writes down what the room decides. Without it, planning meetings either run without the planning lead
(no shape checks, no one writing decisions into the roadmap) or fight its skill.

Planning meetings are loose and iterative. Someone in the chat saying where a thing goes is enough direction for the
lead to write it, so this change adds no attendee list and no formal notes file.

This delivers part of roadmap item R34 (an optional planning meeting in the planning layer, S2 and S6). It serves S2
(the planning layer drives proposals, so its decisions must be checked) and S3 (product and engineering plan together,
and the developers answer product questions themselves).

R34 covers four things: a due-check, a standing agenda, meeting notes, and a vision-impact line. This change delivers
the meeting run, which is the owner's need, and takes in the vision-impact line: after the meeting Product reviews
whether the roadmap edits affect the strategy or vision, and keeps the roadmap coherent with them. Meeting notes are dropped
(the owner wants nothing heavier than the chat). The due-check and the standing agenda stay on the roadmap as the rest
of R34.

## What Changes

- The planning lead gets a fourth run, the meeting run, beside the first run, the roadmap review and the vision or
  strategy draft. The owner asks for it when planning with the team in the room.
- In a meeting run the lead calls no agents during the meeting. The people in the room do Product's and the
  Architect's thinking.
- The lead keeps no attendee list and no dated notes file. When someone in the chat says where a thing goes, the lead
  writes it there.
- The lead checks the result against the roadmap rules (each milestone has a goal and an exit test, each item names its
  milestone and strategy point, the order is approved) and names gaps for the room to settle, without filling them.
- The lead writes only what the room approves into the roadmap and vision.
- Anything said in a meeting with no clear place is written at once, with no question to the room, as one line in an
  Ideas section of `ROADMAP.md` (a title and a link, not an item, not ordered, never the top ready item) that links to
  its own short doc under `docs/ideas/`, which holds the idea and the context said in the room. The doc is kept when the
  room places or drops the idea, and the room places it later or a roadmap review proposes it.
- After the meeting, Product reviews the roadmap edits only for whether they affect the strategy or vision and stay
  coherent with them, and names what does not fit. Product drafts no work items or proposals from the meeting: the
  room owns those.
- The run ends by naming the top ready item, as the other runs do. Meeting edits may stay marked not final until the
  person running the session closes it. How the marking works and how the session closes are open for design (see
  review-notes.md).
- Roadmap: R34 is reworded to the part left over. Recommended reading: "An optional weekly planning meeting in the
  planning layer, started by the owner: a due-check, a standing agenda", S2, S6, owner, `later`. The owner orders it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `planning-lead`: the list of planning runs gains the meeting run, and the rule that the lead calls Product and the
  Architect no longer applies during that run.

## Impact

- `layers/planning/.claude/skills/team-planning-lead/SKILL.md`: the description line ("Calls Product and the
  Architect") and step 1 (the run list) name the meeting run, and step 2 (the hand-off) is replaced in it by Product's
  coherence review after the meeting. Net growth is a few lines; the file is 1.3 KB.
- `layers/planning/.claude/team/planning.md`: a short paragraph for the meeting run in the Roadmap review section. Keep
  the section's order and its **First run** paragraph, which `scripts/roadmap-review.test.mjs` checks. The text must name
  no delivery role, `team-lead` or `review-notes.md`: `scripts/installed-tree.test.mjs` fails a planning-only install that
  does. Neither test caps size.
- `README.md`, "Using planning alone", steps 2 and 3: they list the runs and say the lead "calls Product and the
  Architect", so they gain the meeting run.
- `.claude/` copies of the two files above in this repository: installed from `layers/planning/`, so re-installed by the owner
  from the release tag after this change ships, not edited by hand.
- `openspec/specs/planning-lead/spec.md` (changed through this change's delta).
- `ROADMAP.md`: the R34 row, reworded as above to the due-check and the standing agenda.
- `ROADMAP.md`: an `## Ideas` section after the Items table (this change creates it with its opening line);
  `docs/ideas/` holds one doc per idea, created by the first idea, not by this change; `planning.md` gains one sentence
  on ideas and the SKILL.md meeting step gains the rule for the idea doc; `docs/ideas/` is not added to the doc map's
  roles.
- Nothing changes for delivery runs or for the planning-only install, which still carries the lead as a skill only.
