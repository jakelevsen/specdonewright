# project-direction Specification

## Purpose
SpecDoneWright keeps a short vision and strategy and an ordered roadmap, both findable from the project profile, with every roadmap item traced to the vision or a finding and every finding placed as a row, a grouping or a decline, and a consuming project's core lessons sent to SpecDoneWright's findings folder, so the owner can order the work and judge each milestone by an observable exit test. Rows stay terse, history stays in notes, and each milestone has a goal, an exit test and a result a user gets.
## Requirements
### Requirement: Vision and roadmap exist and are findable
SpecDoneWright SHALL keep a short vision and strategy document and a roadmap document, and the project profile's doc map SHALL name both, so a reader starting at the profile reaches each in one step.

#### Scenario: Reader finds both from the profile
- **WHEN** a reader opens the project profile's doc map
- **THEN** the vision row and the roadmap row each link to an existing file

#### Scenario: Profile states why SpecDoneWright exists without repeating the vision
- **WHEN** a reader opens the profile's "Why SpecDoneWright exists" section
- **THEN** it is a short statement that links to the vision document

### Requirement: Every roadmap item traces to the vision or a finding
Each item on the roadmap SHALL name what it serves: a strategy point, the vision, or a finding. The vision's strategy points SHALL be numbered so an item can cite one.

#### Scenario: Item cites its source
- **WHEN** the owner picks any roadmap item
- **THEN** the item names at least one strategy point, the vision, or a finding it serves
- **AND** every strategy point it cites exists in the vision document

### Requirement: Every finding is placed
Each finding in the findings folder SHALL end as a new roadmap row, as grouped into an existing row, or as declined with a reason, and a new row, an order change or a decline SHALL need the human's approval (a plain grouping that changes no order does not). Product SHALL read each finding not yet named in the roadmap's Findings placed table at the start of each roadmap review and at each archive's roadmap-edit review. The Findings placed table SHALL be the one home for where a finding went on the roadmap: the finding file carries no "placed as" or row-pointer line and is not edited to say. (A finding file may record an outcome of the finding itself.) A finding SHALL stay input, never a requirement.

#### Scenario: No finding is left out
- **WHEN** the owner compares the findings folder with the Findings placed table in `ROADMAP.md`
- **THEN** every finding file is named in the table with a row (`R<n>`), `grouped in R<n>`, or a decline with its reason (`Declined: <reason>`); a line that names the settling row, such as `Settled "not yet" by R10`, counts as a row

#### Scenario: A new finding is read and placed
- **WHEN** the roadmap review (or an archive's roadmap-edit review) finds a file in `docs/findings/` that the table does not name
- **THEN** the review's notes file holds one line for it: a proposed row, a grouping, or a decline with a reason
- **AND** the review flags a finding left unplaced; no automated check fails

#### Scenario: The human decides
- **WHEN** a finding is placed as a new row, a grouping that changes the roadmap's order, or a decline
- **THEN** the review shows the human's approval before the table line is written
- **AND** the review flags a decline or a new row written without it

#### Scenario: The table is the one home
- **WHEN** a reader opens a finding file in `docs/findings/`
- **THEN** it has no "placed as" or row-pointer line saying where it went on the roadmap
- **AND** the Findings placed table is the only place that says where it went

#### Scenario: A finding is input, not a requirement
- **WHEN** the roadmap review reads a row served by a finding
- **THEN** the row's work is justified by a strategy point or the vision as well, or the row is flagged
- **AND** no spec or design cites a finding file as the requirement

### Requirement: The roadmap can be ordered and checked by the owner
The roadmap SHALL give each milestone a goal, an observable exit test that covers every row in the milestone, and its rows in the order the owner has set, and SHALL show the questions still waiting for the owner. A milestone SHALL contain a release row, or a row that gives a user a result, and it need not be the last row. A recurring track that states it has no exit test is exempt from the exit test and the user-result rule. A row that is too big SHALL be replaced by new rows, with the old row marked done or dropped, not split into 4a and 4b.

#### Scenario: Milestone can be judged done
- **WHEN** the owner reads a milestone in `ROADMAP.md`
- **THEN** it states a goal and an exit test the owner can check by looking or running something, not "done"
- **AND** the exempt recurring track states it has no exit test

#### Scenario: Exit test misses a row
- **WHEN** the roadmap review reads a milestone whose exit test does not observe every row
- **THEN** the review flags it in one line
- **AND** no automated check fails

#### Scenario: Milestone gives a user a result
- **WHEN** the roadmap review reads a milestone that is not an exempt recurring track
- **THEN** it contains a release row, or another row that gives a user a result they can see
- **AND** the review flags a milestone with neither

#### Scenario: Big row is replaced, not split
- **WHEN** the roadmap review reads a milestone whose row was too big
- **THEN** the old row is marked done or dropped and new rows follow it
- **AND** the review flags rows renumbered or split into 4a and 4b

### Requirement: A roadmap row holds no history
A roadmap row SHALL say what the item is, whom it serves, who owns it and its state. What happened while it was built (review notes, fixes owed, why it changed) SHALL live in the change's notes file and archive, and the row MAY link there. The roadmap review SHALL flag a row that holds history; it SHALL NOT fail a check.

#### Scenario: Row with history is flagged
- **WHEN** the roadmap review reads a row that holds review notes, fixes owed, a reason for a change or a date trail
- **THEN** the review flags it in one line
- **AND** no automated check fails

### Requirement: A roadmap row's item text is short
A row's item text SHALL be about 250 characters, links excluded. The roadmap review SHALL flag a longer one; it SHALL NOT fail a check.

#### Scenario: Long item text is flagged
- **WHEN** the roadmap review reads a row whose item text, links excluded, is well past 250 characters
- **THEN** the review flags it in one line
- **AND** no automated check fails

### Requirement: Strategy stays in the vision doc
The vision and strategy SHALL be two short sections of the vision document, with no separate strategy doc role.

#### Scenario: One home for strategy
- **WHEN** a reader looks for the strategy points
- **THEN** they are in `docs/VISION.md`
- **AND** the project profile's doc map has no strategy row

### Requirement: The profile template keeps the profile short
The profile template SHALL tell a project to keep its profile to decisions and links, not history, and to keep milestones in the roadmap.

#### Scenario: Template says so
- **WHEN** a reader opens the profile template
- **THEN** its opening comment says to keep the profile to decisions and links

### Requirement: A consuming project sends core lessons to SpecDoneWright
A project that is not SpecDoneWright SHALL send a lesson for the core to SpecDoneWright's findings folder, added by the owner on a branch, and SHALL keep a lesson for its own project in its own docs.

#### Scenario: Core lesson goes to SpecDoneWright
- **WHEN** a consuming project's retro finds a lesson that belongs to the core
- **THEN** the owner adds it to SpecDoneWright's `docs/findings/`
- **AND** `docs/findings/README.md` says the project records it and where it went in its trials log, and does nothing more

#### Scenario: Own lesson stays in the project
- **WHEN** the roadmap review (in the consuming project) reads a lesson that concerns only that project
- **THEN** it is in that project's profile or roadmap, not in a findings folder
- **AND** the review flags it if it was sent to SpecDoneWright instead

