## Why

The owner plans with the developers in the room, and today the planning lead always calls Product and the Architect
for that work. The owner does not want that in a meeting: the people present do the thinking, and the lead only
facilitates and records. Without it, planning meetings either run without the planning lead (no notes, no shape
checks, no record of decisions) or fight its skill.

This delivers part of roadmap item R34 (an optional planning meeting in the planning layer, S2 and S6). It serves S2
(the planning layer drives proposals, so its decisions must be recorded and checked) and S3 (product and engineering
plan together, and the developers answer product questions themselves).

R34 covers four things: a due-check, a standing agenda, meeting notes, and a vision-impact line. This change delivers
the meeting run and its notes, which is the owner's need. The due-check, the standing agenda and the vision-impact
line stay on the roadmap as the rest of R34.

## What Changes

- The planning lead gets a fourth run, the meeting run, beside the first run, the roadmap review and the vision or
  strategy draft. The owner asks for it when planning with the team in the room.
- In a meeting run the lead calls no agents. The people in the room do Product's and the Architect's thinking.
- The lead keeps a dated notes file with who attended and each decision.
- The lead checks the result against the roadmap rules (each milestone has a goal and an exit test, each item names its
  milestone and strategy point, the order is approved) and names gaps for the room to settle, without filling them.
- The lead writes only what the room approves into the roadmap and vision.
- Only if asked in that meeting, the lead hands the result to Product and the Architect afterwards for a review.
- Roadmap: R34 is reworded to the part left over (due-check, standing agenda, vision-impact line). The owner orders it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `planning-lead`: the list of planning runs gains the meeting run, and the rule that the lead calls Product and the
  Architect no longer applies in that run.

## Impact

- `layers/planning/.claude/skills/team-planning-lead/SKILL.md`: the description line ("Calls Product and the
  Architect") and step 1 (the run list) name the meeting run, and step 2 (the hand-off) is skipped in it. Net growth is a
  few lines; the file is 1.3 KB.
- `layers/planning/.claude/team/planning.md`: a short paragraph for the meeting run in the Roadmap review section. Keep
  the section's order and its **First run** paragraph, which `scripts/roadmap-review.test.mjs` checks. The text must name
  no delivery role, `team-lead` or `review-notes.md`: `scripts/installed-tree.test.mjs` fails a planning-only install that
  does. Neither test caps size.
- `README.md`, "Using planning alone", steps 2 and 3: they list the runs and say the lead "calls Product and the
  Architect", so they gain the meeting run.
- `.claude/` copies of the two files above in this repository: installed from `layers/planning/`, so re-installed, not
  edited by hand.
- `openspec/specs/planning-lead/spec.md` (changed through this change's delta).
- `ROADMAP.md`: the R34 row.
- Nothing changes for delivery runs or for the planning-only install, which still carries the lead as a skill only.
