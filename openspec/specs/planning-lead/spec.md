# planning-lead Specification

## Purpose
Planning runs have one runner: the planning lead names the run, calls Product and the Architect, keeps the notes and the round cap, asks the owner one question at a time, and hands over at approved docs.
## Requirements
### Requirement: The planning lead runs planning
The planning layer SHALL include a planning lead that runs these planning runs: vision and strategy creation, roadmap creation (the first run), and reviews of the roadmap, vision and strategy using the roadmap-review mode. It SHALL call Product and the Architect for their work and SHALL NOT do their work itself.

#### Scenario: Each run is named and handed off
- **WHEN** the owner asks to plan, or the project has no roadmap
- **THEN** the planning lead names the run (first run, roadmap review, or a vision or strategy draft)
- **AND** hands it to Product and the Architect, each a fresh agent, with the notes file and the round

#### Scenario: A new project
- **WHEN** the project has no roadmap
- **THEN** the planning lead runs the first run

### Requirement: The planning lead applies the questions rules
In a planning run, the planning lead SHALL keep the notes file, apply the README's triage and the round cap of two, start the notes file at `Rounds: 0` and add 1 after each review. It SHALL put each question to the owner one at a time, with a recommendation, and SHALL record each owner answer under Owner decisions with the date. It SHALL record each agent's model, tokens and duration in the notes file. An agent's report SHALL NOT count as the owner's approval.

#### Scenario: Questions go one at a time
- **WHEN** a planning run has three open questions for the owner
- **THEN** the planning lead asks one, with a recommendation, and waits for the answer before the next
- **AND** records each answer with its date

#### Scenario: Blockers after the cap
- **WHEN** a blocker is left after two rounds
- **THEN** the planning lead takes it to the owner and does not run a third round

#### Scenario: The README names one runner
- **WHEN** the README's section on questions is read
- **THEN** it names the planning lead as the one who applies the triage and the round cap in a planning run

### Requirement: The planning lead hands over at approved docs
The planning lead SHALL end a run when the owner has approved what the run drafted and the roadmap's top ready item is named. It SHALL hand over the approved docs, the top ready item and what the notes file says is open, and SHALL stop. Its text SHALL NOT name a delivery step.

#### Scenario: The run is done
- **WHEN** the owner has approved the drafted docs
- **THEN** the planning lead reports the docs, the top ready item and the open questions, and stops
- **AND** it starts no work on the item

#### Scenario: Its text names no delivery step
- **WHEN** the planning lead's text is searched for `team-lead`, delivery files, delivery roles and archive steps
- **THEN** nothing is found

### Requirement: A planning-only install has the planning lead as a skill only
A planning-only install SHALL include the planning lead as a skill, and SHALL NOT include an agent file for it. The planning lead SHALL be run from the main session, because it must reach the owner and call the roles.

#### Scenario: Planning-only install
- **WHEN** a project installs only the planning layer
- **THEN** the planning lead's skill is installed and the manifest lists it
- **AND** no agent file for the planning lead is installed
- **AND** the planning-only checks (no `team-lead`, no delivery role, no archive step) still pass

#### Scenario: The checks can fail
- **WHEN** a test copy of the planning-only install lacks the skill, or has an agent file for it
- **THEN** the check reports it

