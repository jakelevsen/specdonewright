# planning-layer Specification

## Purpose
A project that installs the planning layer alone keeps a round counter in its notes files, puts a spike's brief in its planning-notes folder, names no doc role that only the delivery layer defines (a test fails if one is named), settles an assumption that decides the order as a question or a read-only check, records owner decisions in its notes, runs the final check on a pull request that rewrites a doc in the doc map, ships a narrow security default, and ships a check script that lints clean in the project's own ESLint, so the first planning run works with no delivery layer and no lint ignore.
## Requirements
### Requirement: A planning run's notes file keeps a round counter
In a project with the planning layer installed, a planning run's dated notes file SHALL carry a round counter that goes up by one each time a review finishes, and the layer's README SHALL say where the counter is and who raises it. The cap of two rounds per artifact SHALL apply, with blockers left after it going to the human. The layer's README is the only place that says this for a planning-only project.

#### Scenario: The README says where the counter is and who raises it
- **WHEN** a reader opens `layers/planning/.claude/team/README.md`, section "Questions and the round cap"
- **THEN** it says the planning run's dated notes file holds the counter and who adds 1 after each review
- **AND** it says the cap is two rounds and that blockers left after it go to the human

#### Scenario: The wording uses no delivery-only name
- **WHEN** `npm test` runs the planning-only install checks
- **THEN** the README's counter text names no delivery role or file, and the checks pass

### Requirement: A spike brief goes in the planning-notes folder
A spike's brief SHALL be written in the project's planning-notes folder (the profile's `planning-notes` row, `docs/planning/` if the profile names none), under a dated name that says it is a spike. It SHALL be found through the profile's doc map like every other planning run's notes, and the planning layer SHALL define no separate folder or doc role for it.

#### Scenario: The spike text names a folder that resolves
- **WHEN** a reader opens the Spikes section of `layers/planning/.claude/team/planning.md`
- **THEN** it says the brief goes in the planning-notes folder under a dated name that says "spike"
- **AND** it names no folder that the README's doc-role table does not define

#### Scenario: The folder is found through the profile
- **WHEN** a reader follows that wording in a project whose profile has a `planning-notes` row
- **THEN** the brief's folder is the one that row names
- **AND** with no such row, the folder is `docs/planning/`

### Requirement: An assumption that decides the order or a proof step is not assumed
In a project with the planning layer installed, an open question whose answer decides the order of work or a proof step SHALL NOT be closed as an assumption. It SHALL stay a blocker until the owner answers it or a read-only check settles it, and its entry SHALL say which. Other assumptions SHALL stay as the triage list defines them. The rule SHALL use the existing triage values, so the list has no new one.

#### Scenario: The README's triage list states the rule
- **WHEN** a reader opens `layers/planning/.claude/team/README.md`, section "Questions and the round cap", at the "assumed" value
- **THEN** it says an assumption that decides the order of work or a proof step is not assumed
- **AND** it says the question blocks until the owner answers or a read-only check settles it, and that the entry says which

#### Scenario: A reviewer flags a breach
- **WHEN** a reviewer reads a notes file in which an order-deciding or proof-step question is triaged "assumed"
- **THEN** the reviewer flags it for the author, as a new entry, and does not re-triage it
- **AND** this is a review step, not an automated check

#### Scenario: Other assumptions are untouched
- **WHEN** a reader compares the README's triage list with its values before this change
- **THEN** the values are the same four, and a question that decides neither the order nor a proof step can still be "assumed"

### Requirement: The final check covers a pull request that rewrites a doc in the doc map
The Architect's final check SHALL run on any pull request that rewrites a doc in the doc map, as well as on any other pull request the team's process names; the delivery layer's step 10 names the archive pull request as one, and the planning-layer text does not name it. A rewrite is a change to a fact other docs may repeat: it replaces or restructures a section, or renames, renumbers or reorders milestones or rows. A status tick, typo, link fix or appended row is not a rewrite. A planning-only install SHALL name the trigger in a place the main session reads when it picks the Architect, and a delivery install SHALL name it where the Lead reads the pull request steps. A process pull request SHALL still get the check.

#### Scenario: The Architect's final-check mode names the trigger
- **WHEN** a reader opens `layers/planning/.claude/skills/team-architect/SKILL.md`, mode "final check"
- **THEN** it says the check runs on any pull request that rewrites a doc in the doc map, and on any other pull request the team's process names
- **AND** it names no archive step

#### Scenario: The trigger is where the main session picks the Architect
- **WHEN** a reader opens the `description` line of `layers/planning/.claude/skills/team-architect/SKILL.md` and that of `layers/planning/.claude/agents/team-architect.md`
- **THEN** at least one of them names a pull request that rewrites a doc in the doc map as a time to use the Architect
- **AND** the change edits no other file for this trigger

#### Scenario: The delivery step keeps its old case and adds the new one
- **WHEN** a reader opens step 10 of `layers/delivery/.claude/team/delivery.md`
- **THEN** it names a process pull request and a pull request that rewrites a doc in the doc map as getting the final check

#### Scenario: A small edit is not a rewrite
- **WHEN** a reviewer judges a pull request that only ticks a status, fixes a typo or link, or appends a row to a doc in the doc map
- **THEN** the pull request is not a rewrite, and the archive check still covers its facts
- **AND** this is a review step, judged by reading the pull request, not an automated check

### Requirement: A notes file has an Owner decisions section
A notes file SHALL have an **Owner decisions** section, one line per decision, with the date and the owner's words in short. In a planning run the planning lead SHALL record each of the owner's answers there, not in an ad hoc section. The section SHALL sit above the `Rounds:` line, so the notes file still ends with it. In a planning-only project, the layer's README is the one place that defines this. In a project with the delivery layer, the change notes template SHALL carry the heading.

#### Scenario: The README says what the section is and who writes it
- **WHEN** a reader opens `layers/planning/.claude/team/README.md`, the paragraph on what the planning lead applies
- **THEN** it names the Owner decisions section, says each answer of the owner's goes there, and says one line each with date and the owner's words in short
- **AND** it names no delivery role and no delivery file, and `npm test` passes

#### Scenario: The change template has the heading above the counter
- **WHEN** a reader opens `layers/delivery/openspec/schemas/team-driven/templates/review-notes.md`
- **THEN** it has an "Owner decisions" heading, and the heading comes before the `Rounds:` line
- **AND** the `Rounds:` line is still the last line

#### Scenario: A notes file made before this change is not wrong
- **WHEN** a reader opens a notes file written before this requirement, such as this change's own `review-notes.md`
- **THEN** it is not a breach for lacking the section: the requirement binds the README text and the template, and notes files made from the template after it

### Requirement: `trials` is a defined doc role
The doc-role table in the planning layer's README SHALL define a `trials` role, the log of each trial run and its rubric scores, so a profile's doc map can point at it. The role SHALL be a planning role, defined in the planning-only install. The check is a read of the table; no automated test checks the `trials` row.

#### Scenario: The table has the row
- **WHEN** a reader opens `layers/planning/.claude/team/README.md`, section "Doc roles"
- **THEN** the table has a `trials` row that says what the role holds and who owns it
- **AND** the row names no delivery role

#### Scenario: No regression
- **WHEN** `npm test` installs the planning layer alone into a scratch project
- **THEN** the doc-role test still passes with the row added
- **AND** this shows no regression only; it does not check the `trials` row, which is checked by reading it

### Requirement: A new profile's security text is the narrow default
The profile template SHALL start a new project's Security scope with a narrow default in place of a prompt: the production code, as the paths that handle sign-in, payment or user data, which Security reviews only a pull request that touches; the hard stops, as a real secret (a password, key, session token or payment detail) written into code, a commit or a log, with a hard stop stopping the work until the human clears it; and what is not a finding, a risk that does not say what real credentials, money or user data it exposes, and how. The text SHALL name no project. It reaches projects that install after it ships; an installed profile is the project's own and is not changed.

#### Scenario: The template's Security scope has the three parts
- **WHEN** a reader opens `templates/team-profile.md`, section "Security scope"
- **THEN** it has production code, hard stops and what is not a finding, each as text and not as a comment prompt
- **AND** it says a hard stop stops the work until the human clears it

#### Scenario: The text is a default a project can edit
- **WHEN** a reader looks for a project name or path in that section
- **THEN** there is none; the production-code paths are a `<...>` placeholder the project fills in

### Requirement: The installed check script lints clean in a consuming project
The installed `.claude/team/check.mjs` SHALL report zero errors under a consuming project's default ESLint configuration, classic or flat, whether or not that configuration declares Node globals, with no ignore entry for the file and no ESLint setting written by the installer. The script SHALL do what it did before: the same checks, messages, output streams and exit codes. "Default configuration" means `eslint:recommended` (classic, with module parsing) or `js.configs.recommended` (flat). Lint cleanliness is checked by a manual run in a scratch folder outside this repo, recorded in the change's notes and repeatable by anyone; ESLint is not a dependency of this repo, so no `npm test` lints the file. `npm test` checks only that the script still works.

#### Scenario: Flat configuration, Node globals not configured
- **WHEN** ESLint 9 runs `npx eslint check.mjs` in a scratch folder holding a copy of the installed file and an `eslint.config.mjs` of one line, `import js from '@eslint/js'; export default [js.configs.recommended];`
- **THEN** it reports zero errors, with no ignore entry
- **AND** the same run on the file as it was before this change reports `no-undef` errors for `console` and `process`, so the result shows the file was fixed

#### Scenario: Flat configuration, Node globals configured
- **WHEN** the same run uses an `eslint.config.mjs` of one line, `import js from '@eslint/js'; import globals from 'globals'; export default [js.configs.recommended, { languageOptions: { globals: globals.node } }];`
- **THEN** it reports zero errors, with no `no-redeclare` error for `console` or `process`

#### Scenario: Classic configuration, default
- **WHEN** ESLint 8 runs `npx eslint check.mjs` in a scratch folder holding the file and an `.eslintrc.json` of one line, `{ "root": true, "extends": "eslint:recommended", "parserOptions": { "ecmaVersion": 2022, "sourceType": "module" } }`
- **THEN** it reports zero errors, with no ignore entry

#### Scenario: Classic configuration with the node environment
- **WHEN** the same run uses an `.eslintrc.json` of one line, `{ "root": true, "env": { "node": true }, "extends": "eslint:recommended", "parserOptions": { "ecmaVersion": 2022, "sourceType": "module" } }`
- **THEN** it reports zero errors, with no `no-redeclare` error for `console` or `process`

#### Scenario: The script still works
- **WHEN** `npm test` runs, which installs the real layer file into a test project and runs it with `node` (the install tests call `check` from `scripts/helpers.mjs`)
- **THEN** the install tests that run the installed script still pass
- **AND** this shows no regression only: it does not lint the file, and the four runs above are done by hand and recorded in the notes

### Requirement: A planning-only install names no delivery-only doc role
In a project with only the planning layer installed, no installed file SHALL name a doc role that the delivery layer defines and the planning README's doc-role table does not (a delivery-only role). A role is named when it appears in backticks or in an Always or When relevant list; plain prose does not count. The check script and the README's Layers line, which list all layers, are exempt. An automated test SHALL check this and fail, saying which file and which role. The test SHALL read each layer's own table, so a role added later needs no change to the test. A role defined in no table is not caught.

#### Scenario: A clean planning-only install passes
- **WHEN** `npm test` installs the planning layer alone into a scratch project
- **THEN** the doc-role test passes, because no installed file names a delivery-only role

#### Scenario: A delivery-only role fails the test
- **WHEN** `npm test` plants a file in a scratch planning-only install that names a delivery-only role
- **THEN** the doc-role finder reports that file and that role

#### Scenario: Plain prose is not a hit
- **WHEN** an installed file uses a role's word in ordinary prose, such as "a critical or high security finding"
- **THEN** the doc-role test does not fail on it

#### Scenario: A role defined nowhere is not caught
- **WHEN** a file names a word that is in no doc-role table
- **THEN** the doc-role test does not fail on it

#### Scenario: With both layers installed the delivery roles are expected
- **WHEN** `npm test` installs the planning and delivery layers together
- **THEN** the doc-role test passes with the delivery layer's roles defined in its own table

