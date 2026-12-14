# Review notes

## Open questions

1. Owner: should the leftover of R34 stay one row (due-check, standing agenda, vision-impact line), or should it be
   dropped in part? Recommendation: keep one reworded row, `later`. The owner's input does not say whether the
   vision-impact line belongs to the meeting notes, so I left it out of this change. Triage: owner decides.
2. Architect: is `planning-layer` or `roadmap-review-mode` also modified by the new run (they may list the planning
   runs)? I changed only `planning-lead` after reading it; I did not read the other two. Triage: settle in design.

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

Rounds: 1
