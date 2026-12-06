# agent-models Specification

## Purpose
Every role runs on Sonnet unless the project's profile names another model for it; the profile template ships an editable rule with Opus for Complex design work; and each run's model is recorded beside its tokens, so a project runs cheaply by default, tunes models without editing installed files, and sees what each run used; a test checks that every installed agent file names a model.
## Requirements
### Requirement: Every role runs on Sonnet by default
With the team installed and a profile that names no model, every role's run SHALL be on Sonnet, Security included, whatever model the main session uses.

#### Scenario: Empty model section
- **WHEN** a profile names no model for any role and a role is called
- **THEN** the run is on Sonnet

#### Scenario: Planning layer alone
- **WHEN** only the planning layer is installed and Product or the Architect is called with no model named
- **THEN** the run is on Sonnet

#### Scenario: Main session on another model
- **WHEN** the main session runs on a model other than Sonnet and a role is called with no model named
- **THEN** the role still runs on Sonnet

### Requirement: A profile can name a model for any role
An owner SHALL be able to name a model for a role in the profile, without editing an agent file. The caller SHALL pass that model on the call, and only that role's runs change.

#### Scenario: One role overridden
- **WHEN** the profile names Opus for the Architect and nothing else
- **THEN** the Architect's runs are on Opus and every other role's runs are on Sonnet

#### Scenario: Planning layer alone, one role overridden
- **WHEN** only the planning layer is installed and the profile names Opus for the Architect
- **THEN** the Architect runs on Opus and Product runs on Sonnet

#### Scenario: Agent files untouched
- **WHEN** an owner sets a model for a role in the profile
- **THEN** the installed-files check still passes

#### Scenario: Existing choices kept
- **WHEN** a project that already names models in its profile upgrades
- **THEN** those roles keep the models it named

### Requirement: The model is recorded beside each run's tokens
The model each run used SHALL be recorded, in the same place and at the same time as that run's tokens, with the role and artifact.

#### Scenario: Default run
- **WHEN** a role runs with no model named in the profile
- **THEN** its record shows the model it ran on (Sonnet), not a blank

#### Scenario: Overridden run
- **WHEN** a role runs on a model the profile names
- **THEN** its record shows that model beside its tokens

### Requirement: The profile template states the model rule
The profile template SHALL state the default model rule as profile text the owner can edit: Sonnet for every role; the Architect on Opus for the review, design, tasks and design amendments of a Complex change; the Data engineer on Opus for its design notes and amendments. The template SHALL include a neutral test for what makes a change Complex.

#### Scenario: New project gets the rule
- **WHEN** an owner installs the team in a new project
- **THEN** the new profile contains the rule with its two Opus exceptions and the Complex test

#### Scenario: Complex change
- **WHEN** a change is rated Complex and the profile keeps the rule
- **THEN** the Architect's review, design, tasks and design-amendment runs are on Opus and every other run on Sonnet, except the Data engineer's design notes and amendments, which are on Opus

#### Scenario: Rule deleted
- **WHEN** an owner deletes the rule from the profile
- **THEN** every run is on Sonnet

#### Scenario: Existing profile
- **WHEN** an existing project reinstalls
- **THEN** its profile is not rewritten, and it has the Sonnet default but not the Opus exceptions until the owner copies the rule

### Requirement: Every installed agent file names a model
A planning install, and a planning plus delivery install, SHALL write only agent files whose frontmatter has a non-empty `model:` line. An automated test SHALL fail, naming the file, when an agent file has none. The test SHALL read the agent files from what the install writes, so a role added later needs no change to the test. The value is not required to be a particular model: a profile may name another, and Sonnet is the default the spec already states.

#### Scenario: Planning-only install
- **WHEN** a clean planning-only install is made and the test runs
- **THEN** every agent file it wrote has a non-empty `model:` line and the test passes

#### Scenario: Planning and delivery install
- **WHEN** a clean planning plus delivery install is made and the test runs
- **THEN** every agent file it wrote has a non-empty `model:` line and the test passes

#### Scenario: No model line
- **WHEN** an installed agent file has no `model:` line in its frontmatter
- **THEN** the test fails and its message names that file

#### Scenario: Empty model line
- **WHEN** an installed agent file has a `model:` line with nothing after it
- **THEN** the test fails and its message names that file

#### Scenario: Model line only in the body
- **WHEN** an installed agent file has `model:` only below the frontmatter, in its body
- **THEN** that is not a model line, and the test fails and names the file

