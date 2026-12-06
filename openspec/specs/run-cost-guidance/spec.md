# run-cost-guidance Specification

## Purpose
The profile's token guide gives each kind of run a tunable budget, apply steps that edit a document included, and the project keeps a findable script-runner decision with its cost data and revisit trigger, so a change's cost stays bounded and the runner question reopens only on evidence.
## Requirements
### Requirement: The token guide has an apply-step budget
The token guide (the profile's Token budget section, with default numbers from the template) SHALL give a budget for an apply step that edits an existing document, and SHALL say to split a long rewrite by section.

#### Scenario: New project
- **WHEN** an owner reads the new profile's Token budget section
- **THEN** it holds a number for an apply step, beside the numbers for planning, build and spike runs

#### Scenario: Long document
- **WHEN** an apply step would rewrite a long document
- **THEN** the guide says to do it a few sections per run, not in one pass

#### Scenario: Owner tunes it
- **WHEN** an owner changes the apply-step number in the profile
- **THEN** the profile's number is the one that applies

### Requirement: The project holds a findable script-runner decision
The project SHALL hold a findable decision on whether the phase flow should run from a script, with the cost data it rests on and the trigger for revisiting it.

#### Scenario: Decision readable
- **WHEN** an owner looks for the decision
- **THEN** they find it with the retro cost data it rests on and the trigger for revisiting

#### Scenario: Build proposed later
- **WHEN** the trigger is met and the decision becomes "build"
- **THEN** it is a new roadmap item for the owner to order

