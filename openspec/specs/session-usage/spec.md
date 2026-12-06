# session-usage Specification

## Purpose
What the team's usage report gives the lead: a change's tokens by main session and by agent, read from this project's session records without asking the human, with the dollar figure marked recorded (the session's own cost record) or missing and never worked out from tokens, and `/usage` kept as the fallback. It also says how a cost left to add is filled at the next `team-lead` run, and that the skill and its script ship with the delivery layer and are drift-checked.
## Requirements
### Requirement: Usage by main session and by agent without asking the human
The team SHALL give the lead, for a change, the tokens used by the main session and by each agent apart, from this project's session records, without asking the human to read or type any number. Each agent's figure SHALL show its role, its model and its time, and the main session's SHALL show its models. Tokens SHALL be shown per model as input, output, cache read and cache write, so the model recorded beside each run's tokens (agent-models) is kept.

#### Scenario: A change with a main session and two agents
- **WHEN** the lead asks for the usage of a session whose records hold a main thread and two agent threads
- **THEN** the report shows the main session apart from each agent, and each agent with its role, model, time and tokens per model
- **AND** no step asks the human for a number

#### Scenario: A message streamed more than once
- **WHEN** a session's records repeat the same assistant message
- **THEN** its tokens are counted once

#### Scenario: A resumed agent
- **WHEN** an agent was resumed and kept one record file
- **THEN** it appears once, with its whole usage, and no earlier figure is subtracted

#### Scenario: Agents of other work
- **WHEN** a session also holds agents that belong to other work than the change
- **THEN** each agent is shown with its label so the lead can leave those out, and the retro says what else the session held

### Requirement: Sessions can be listed and chosen
With no session named, the usage report SHALL list this project's sessions, newest first, each with its id, its start time, the branches its records name, its message count and its dollar figure or `missing`. With session ids named, it SHALL report those, and the total across them per model. An id that is not letters, digits and hyphens SHALL stop the report with a message and read nothing.

#### Scenario: Picking a change's sessions
- **WHEN** the lead asks for the list
- **THEN** each session shows its branches and start time, so the lead can pick those of the change's branch

#### Scenario: Several sessions
- **WHEN** the lead names two session ids
- **THEN** the report gives each session, then the total across both per model

#### Scenario: An id that could point outside the records
- **WHEN** an id contains a character other than a letter, a digit or a hyphen
- **THEN** the report stops with a message and reads no file for it

### Requirement: Each figure names its source
Every token figure and every dollar figure in a usage report, and in the retro that carries it, SHALL name where it came from. The dollar figure SHALL be marked **recorded** or **missing**, and no other mark. A partial total and an amount covering a session up to its time are labelled amounts, not marks: they say what they cover and never replace the mark.

#### Scenario: Tokens
- **WHEN** a report shows tokens
- **THEN** they are marked as summed from the session records

#### Scenario: Dollars
- **WHEN** a report shows a dollar figure
- **THEN** it is marked recorded, with the session's cost record named as its source, or it is marked missing

### Requirement: The dollar figure is recorded or missing, never worked out
The dollar figure for a session SHALL be recorded only from the last cost-state record in that session's main record file, and only when no assistant record follows it. Otherwise it SHALL be missing. The report SHALL NOT work out, estimate or fill a price from tokens, and SHALL use no price table. An agent SHALL have no dollar figure of its own: its cost is inside its session's. A total over several sessions SHALL be recorded only when every session's figure is recorded; otherwise it SHALL be missing, with the recorded part shown as a labelled partial amount. Recorded and missing are the only marks; a partial amount and a covering amount are labels on a missing figure, not marks.

#### Scenario: A session that ended with a cost record
- **WHEN** no assistant record follows the session's last cost-state record
- **THEN** its dollar figure is that record's total, marked recorded

#### Scenario: A session that ended more than once
- **WHEN** a session was resumed and ended again, so its file holds several cost-state records
- **THEN** the figure is the last record's total, not the first and not a sum of them

#### Scenario: A resumed session still open
- **WHEN** an assistant record follows the last cost-state record
- **THEN** the figure is marked missing, and the last record's amount is shown with the label "covers the session up to its time", not as the total

#### Scenario: No cost record
- **WHEN** a session's records hold no cost-state record
- **THEN** the figure is missing, and no amount is worked out from its tokens

#### Scenario: Two sessions, one without a cost record
- **WHEN** the total is asked over a session with a recorded figure and one with none
- **THEN** the total is marked missing, with the recorded session's amount shown with the label "partial"

### Requirement: Missing cost is filled by the next team-lead run before its first step
When a change's retro is written with a missing dollar figure, the retro SHALL say "cost to add" with the ids of the sessions, and the owner SHALL NOT be blocked or asked for a number. The next `team-lead` run SHALL, before its first step, ask for the usage of those ids again and fill the figure where the last retro was written, for each session that now has a recorded figure. A session that still has none SHALL be put to the human, who gives it from `/usage`'s Session block. Filling a cost SHALL need no hook, no setting outside the repository and no credential.

Checked by a read: the four scenarios below are reads of `layers/delivery/.claude/skills/team-lead/SKILL.md` (the retro and first-step text) and, for "No credential", of that file, `layers/delivery/.claude/skills/team-usage/SKILL.md` and `usage.mjs`. No test, because they are rules for the lead's run.

#### Scenario: A retro written in the session that is still open
- **WHEN** the lead drafts the retro and the session's cost record does not exist yet
- **THEN** the retro says "cost to add" with the session ids, and the retro is complete otherwise

#### Scenario: The next run fills it
- **WHEN** the next `team-lead` run starts and a session named in the last retro now has a recorded figure
- **THEN**, before its first step, the lead writes that figure in the retro, marked recorded

#### Scenario: Still no figure
- **WHEN** a session named in the last retro still has no recorded figure at that point
- **THEN** the lead asks the human for `/usage`'s Session block for it, and does not work out a price

#### Scenario: No credential
- **WHEN** `team-lead` SKILL.md, the `team-usage` SKILL.md and `usage.mjs` are read for the steps that fill a cost
- **THEN** no step asks for or handles a credential (a password, a code or a token)

### Requirement: /usage is the fallback
When the usage report cannot give a figure, the lead SHALL fall back to asking the human for `/usage`, and SHALL say so beside the figure. The report SHALL name what it could not find instead of printing a zero.

#### Scenario: The records folder is not found
- **WHEN** the report is asked for and this project's records folder is not there
- **THEN** it says so, names the folder it looked for, and stops with a failure, and the lead uses `/usage` for the figure

#### Scenario: Records in a shape it does not know
- **WHEN** the records hold no usage the report can read
- **THEN** it says what it could not read, and does not print zero tokens as if they were found

### Requirement: The lead fills only the rubric items it can
When the retro records a trial's rubric, the lead SHALL fill the items it can compute from the records and the change, such as counts, rounds and tokens, and SHALL leave the items the profile marks as scored by the owner blank for the owner.

Checked by a read: both scenarios are reads of the lead's retro text in `team-lead` SKILL.md and of a retro written by a run. No test.

#### Scenario: A rubric with computed and owner-scored items
- **WHEN** the lead writes the retro for a trial
- **THEN** counts and tokens are filled, each with its source, and every owner-scored item is blank

#### Scenario: The lead does not score
- **WHEN** an owner-scored item is blank
- **THEN** the lead has not filled it with a guess, and the retro is not held up for it

### Requirement: The report only reads
Running the usage report SHALL read only this project's session records, SHALL write no file, start no other process and open no network connection, and SHALL print plain text. It SHALL find the records folder itself and take no folder from its input.

#### Scenario: Run on a records folder
- **WHEN** the report runs on a folder of records
- **THEN** every file in the folder, and every file in the project, is unchanged afterwards

#### Scenario: No folder argument
- **WHEN** the report is run with a path in place of a session id
- **THEN** it stops with a message and reads nothing from that path

### Requirement: team-lead records usage from the report and no longer asks
Where `team-lead` records tokens and cost for a change, its skill SHALL tell it to use the usage skill, with the main session and each agent apart and the dollar figure marked recorded or missing, and the delivery file SHALL say the same for the main session's tokens and cost. Neither SHALL tell the lead to take cost from `/usage` as the first source, and `/usage` SHALL remain named as the fallback.

Checked by a read: all three scenarios are reads of the named files (the third by key-phrase search of the delivery file). No test.

#### Scenario: The lead's recording step
- **WHEN** `layers/delivery/.claude/skills/team-lead/SKILL.md` is read at the step that records usage
- **THEN** it names the `team-usage` skill, says the dollar figure is recorded or missing, and says to fill a cost left to add before a run's first step

#### Scenario: The delivery file's handoff
- **WHEN** `layers/delivery/.claude/team/delivery.md` is read where it says how the main session's tokens and cost are recorded
- **THEN** it names the `team-usage` skill and not `/usage` as the source

#### Scenario: Step 11 keeps its sentences
- **WHEN** the delivery file is searched for the phrases "drafts it from data: tokens, rounds", "each design names, per file" and "over 10 net lines per change"
- **THEN** each is present in step 11, as the `retro-baseline` spec requires

### Requirement: The usage skill comes with the delivery layer and is drift-checked
The usage skill, as a skill file and its script, SHALL be part of the delivery layer, installed under `.claude/skills/team-usage/`, listed in the manifest with their hashes, and covered by the drift check like any other `team-*` skill file. The planning layer alone SHALL NOT contain it.

#### Scenario: Delivery install
- **WHEN** a project installs the delivery layer
- **THEN** `.claude/skills/team-usage/SKILL.md` and `.claude/skills/team-usage/usage.mjs` are present and the manifest lists both

#### Scenario: Planning alone
- **WHEN** a project installs only the planning layer
- **THEN** neither file is present

#### Scenario: An edit to the skill or script
- **WHEN** either installed file is edited in place, or is missing, and the check runs
- **THEN** it fails and names the file

#### Scenario: An installed file the manifest omits
- **WHEN** a `team-usage` file is present in the installed copy but the manifest does not list it, and the check runs
- **THEN** it fails and names the file as not in the manifest

#### Scenario: No new prerequisite
- **WHEN** a project that meets the core's prerequisites installs the delivery layer
- **THEN** the usage skill runs with no further tool installed

