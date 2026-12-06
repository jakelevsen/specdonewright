# slow-check-gates Specification

## Purpose
What the installed delivery layer tells a project about slow checks: the owner marks each one `gate` (runs in the change and blocks the merge) or `after-merge` (runs on the merged code, within a cap in minutes, and never blocks), an unmarked check is `gate`, and in every project a run estimated over the long-run limit (30 minutes unless the profile sets another) moves after merge unless the owner says yes; what only a moved run verifies is shown as unverified at merge; and after the last code merge one background run reports passed, findings or unfinished, its findings are recorded once, and the owner decides on app bugs. Two scenarios (a new install, and an upgrade with an existing profile) are checked by install-and-check tests in `scripts/installed-tree.test.mjs`; the rest are checked by key-phrase reads of the installed text and the profile template, with lines joined because a phrase may wrap. The reads show what the text says, not how an agent behaves at run time.
## Requirements
### Requirement: The owner marks each slow check, and an unmarked check is gate
The project profile SHALL let the owner mark each slow check `gate` (it runs in the change and blocks the merge) or `after-merge` (it runs on the merged code, within a cap in minutes, and never blocks a merge). A check the profile says nothing about SHALL be `gate`. Only the owner SHALL move a check to `after-merge`.

#### Scenario: A check the profile does not name
- **WHEN** a role reads the Slow checks section of `layers/delivery/.claude/team/delivery.md`
- **THEN** it finds that a check is `gate`, running in the change and blocking the merge, unless the profile marks it `after-merge` with a cap in minutes (key-phrase read)

#### Scenario: Only the owner moves a check
- **WHEN** a reader looks for who may mark a check `after-merge` in that section and in the profile template's Slow checks comment
- **THEN** the installed text leaves that choice to the project owner, and tells no role to make it (key-phrase read)

#### Scenario: What the owner can set
- **WHEN** the owner reads the Slow checks comment in `templates/team-profile.md`
- **THEN** it explains `gate`, `after-merge` and the cap, says an unnamed check is `gate`, and offers an optional long-run limit and another place for findings (key-phrase read)

### Requirement: A new or upgraded project keeps every check as gate until the owner chooses
Installing or upgrading SHALL NOT move any check to `after-merge`. A new project's profile SHALL show a device suite marked `after-merge` as an example that is off, and an existing profile SHALL NOT be rewritten. The long-run rule applies to every project, with or without the setting.

#### Scenario: New install
- **WHEN** the team is installed in a project that has no profile
- **THEN** the written profile has a Slow checks section whose only `after-merge` line, for device flows on an emulator, is inside a comment, so no check is marked (install-and-check test: install in a scratch project and read the profile)

#### Scenario: Upgrade with an existing profile
- **WHEN** a project with its own profile installs this version
- **THEN** the profile is unchanged and the project's `team:check` passes (install-and-check test: install over a scratch project with an edited profile and compare the file before and after)

#### Scenario: Upgraded project with no setting
- **WHEN** a reader applies the installed Slow checks section to a profile that has none
- **THEN** every check is `gate`, and a run estimated over 30 minutes still moves after merge unless the owner says yes (key-phrase read)

### Requirement: Roles follow the setting before merge
No installed text SHALL tell a role that a check marked `after-merge`, or a long run moved after merge, must run or pass before a pull request opens or merges. Reviews, the other tests and the project's required checks SHALL still come before merge, and manual steps are unchanged.

#### Scenario: Engineer with device flows marked after-merge
- **WHEN** the Engineer's apply mode is read in `layers/delivery/.claude/skills/team-engineer/SKILL.md`
- **THEN** the group's automated device flows pass before the pull request opens, unless the Slow checks section moves them after merge
- **AND** it no longer tells the Engineer to test the app on an emulator whatever the profile says (key-phrase read)

#### Scenario: No other text contradicts the setting
- **WHEN** a reviewer searches the files under `layers/delivery/` for "emulator", "device" and "before the pull request"
- **THEN** no line requires a moved check to run or pass before a pull request opens or merges (key-phrase read)

#### Scenario: Reviews, other tests and manual steps stay
- **WHEN** the phase flow, the Manual steps section, the Engineer's apply mode and the lead's Merge bullet are read
- **THEN** each group is still reviewed, its tests still come with the code, the project's checks are still seen passed before merge, and a `[manual: <who>]` step still stops the agent (key-phrase read)

### Requirement: A long run moves after merge unless the owner says yes
In every project, a run estimated over the long-run limit (the profile's, else 30 minutes) SHALL move after merge, also in a `gate` check, without holding up the change. Running it inside the change SHALL need the owner's yes, given after seeing the estimate; the words "full run" in a handoff are not that yes. A cheaper scoped run that covers the work SHALL be used where there is one.

#### Scenario: A gate check estimated long
- **WHEN** a role reads the Slow checks section
- **THEN** it finds that whoever starts a run estimates it first, from the last measured run or saying how, and that one over the profile's limit, or 30 minutes, moves after merge even in a `gate` check (key-phrase read)

#### Scenario: A handoff says full run
- **WHEN** a handoff asks for a "full run" estimated over the limit and the owner has not said yes
- **THEN** the run does not start inside the change, because the section says those words are not the owner's yes and that the yes comes after seeing the estimate (key-phrase read)

#### Scenario: Choice recorded
- **WHEN** a run's length is estimated in a change
- **THEN** the lead records the estimate and the choice, as the section says (key-phrase read)

#### Scenario: A scoped run covers the work
- **WHEN** a cheaper scoped run covers what the work needs
- **THEN** the section tells the team to use it (key-phrase read)

### Requirement: Merge never shows a moved check as passing
What only an `after-merge` check or a moved long run can verify SHALL be reported as unverified at merge, never as passing. The UI review SHALL happen before merge when the screen can be captured without a moved run; otherwise it SHALL use that run's captures and be shown as pending at merge.

#### Scenario: Behaviour only a moved run covers
- **WHEN** a change merges with a behaviour that only a moved run verifies
- **THEN** it is reported as unverified, as the Slow checks section says (key-phrase read)

#### Scenario: A screen that needs the moved run
- **WHEN** only a moved run can capture a screen
- **THEN** the section says the screen is reviewed from that run's captures and the review is pending at merge (key-phrase read)

#### Scenario: A screen that can be captured without it
- **WHEN** a screen can be captured without a moved run
- **THEN** its UI review happens before merge: phase flow step 6 still asks for it, and the pending case covers only screens that only the moved run can capture (key-phrase read)

### Requirement: One background run follows the change's last code merge
When a change's last code pull request merges, the lead SHALL start one background run on the merged code for that change's `after-merge` checks and moved long runs, within a cap in minutes, and SHALL NOT wait for it. Where no cap is set, the owner SHALL be asked for one before the run starts. Nothing SHALL watch for failures between runs.

#### Scenario: Last code pull request merges
- **WHEN** a role reads the Slow checks section and the lead's Apply and archive part of `layers/delivery/.claude/skills/team-lead/SKILL.md`
- **THEN** the run starts when the last code pull request merges, in the background on that commit and apart from the lead's working copy, and the lead never waits on it (key-phrase read)

#### Scenario: No cap set
- **WHEN** a long run moves after merge in a project that set no cap
- **THEN** the owner gives the cap before it runs, and other work goes on (key-phrase read: "the owner gives a missing cap" and "no one waits")

#### Scenario: No watcher
- **WHEN** the installed text on after-merge runs is read
- **THEN** it starts a run only at the change's last code merge, or again for a run with no result, and sets up no schedule or watcher (key-phrase read)

### Requirement: Each run ends in a short report the next lead run can pick up
Each after-merge run SHALL end its report to the lead with passed, findings or unfinished (cap reached, could not run, or a manual step), and SHALL write no run file. The lead SHALL copy the result, when the run ends, into the run file in the planning-notes folder of its own checkout. Unfinished SHALL never count as a pass. The run SHALL follow the failure protocol and change no code.

#### Scenario: What the report holds
- **WHEN** the owner reads the run file as the Slow checks section describes it
- **THEN** it names the merged commit, the runs and their caps, and ends with passed, findings or unfinished; each finding gives the failing check, its class (flow, machine or app), its rerun result and at most ten log lines with no secret or personal data (key-phrase read)

#### Scenario: The run is isolated
- **WHEN** the run works in a worktree the harness isolates, or one it does not
- **THEN** no step asks it to write outside that worktree, and the result reaches the run file by its report, copied by the lead (key-phrase read: "ends its report, not the file" and "The lead copies the result into the file when the run ends")

#### Scenario: A failure is rerun
- **WHEN** a check fails in an after-merge run
- **THEN** it is rerun once, alone; a pass is logged as a flake and a second failure is a finding, because the section sends the run to the failure protocol in the `team-sqe` skill (key-phrase read)

#### Scenario: The run changes no code
- **WHEN** the `team-sqe` skill's after-merge run mode is read with the Slow checks section
- **THEN** the run writes no run file and changes no code, a flow fault included (key-phrase read: "write no run file; fix nothing, not even a flow fault")

#### Scenario: Result arrives after the session ends
- **WHEN** the lead's session ends before it copies a run's result, or before it acts on a copied one
- **THEN** the next lead run finds the file with no result, reads it as unfinished, never passed, and starts the run again once; a result already copied and not yet acted on is acted on then (key-phrase read)

#### Scenario: Still unfinished
- **WHEN** the repeated run also ends with no result
- **THEN** the owner is told, and it is not started again (key-phrase read)

### Requirement: Findings are recorded once and the owner decides on app bugs
The lead SHALL record each distinct flow or app finding once, in the project's issue tracker unless the profile names another place; with neither, the committed report is the record. A machine failure SHALL only be logged. A flow fault SHALL be left for ordinary fixing and kept off the roadmap. The owner SHALL decide what happens to a confirmed app bug.

#### Scenario: Where a finding goes
- **WHEN** a role reads the Slow checks section
- **THEN** each new flow or app finding is recorded once in the issue tracker, or the profile's place, else the report file, and the report is committed (key-phrase read)

#### Scenario: Machine failure and flow fault
- **WHEN** a finding is classed machine or flow
- **THEN** a machine failure stays in the report, and a flow fault is recorded for ordinary fixing with no roadmap row proposed (key-phrase read)

#### Scenario: App failure
- **WHEN** a finding is classed app
- **THEN** the Architect says whether it is real, how severe and which area; for a confirmed bug Product proposes a roadmap row, a fix in the next change in that area, or a decline, and the owner decides (key-phrase read)

#### Scenario: How soon the owner hears
- **WHEN** a confirmed bug is routed
- **THEN** one that blocks use of the product goes to the owner at once, and any other waits for the next roadmap review (key-phrase read)

