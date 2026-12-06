# pull-request-checks Specification

## Purpose
Every pull request to `main` is checked automatically with the same tests and drift check a person runs by hand, and shows one clear `checks` result, so a contributor and the owner can see whether a change is safe to merge without running anything themselves.
## Requirements
### Requirement: Checks run on every pull request to main
The project SHALL automatically run its two existing checks, the tests and the drift check, on every pull request that targets `main`, and again when new commits are pushed to that pull request. A person SHALL NOT need to run or request them.

#### Scenario: A pull request is opened
- **WHEN** a contributor opens a pull request to `main`
- **THEN** the checks start without any further action
- **AND** the pull request shows their progress

#### Scenario: More commits are pushed
- **WHEN** a contributor pushes a new commit to an open pull request
- **THEN** the checks run again on the new state
- **AND** the result shown is for the latest commit, not an earlier one

#### Scenario: Other events do not run the checks
- **WHEN** a commit is pushed to a branch with no pull request to `main`, or directly to `main`
- **THEN** these checks do not run

### Requirement: The checks are the ones a person runs by hand
The automatic run SHALL install the project's dependencies exactly as locked, then run the tests, then run the drift check. It SHALL add no other check.

#### Scenario: Same checks as locally
- **WHEN** the checks run
- **THEN** they cover the same tests and the same drift check that `npm test` and `npm run team:check` run on a contributor's machine

#### Scenario: Dependencies out of step with their lock
- **WHEN** the dependency list and its lock file disagree
- **THEN** the run fails at the install step, before any test runs

### Requirement: One named result with a clear pass or fail
The pull request SHALL show a single result named `checks`. It SHALL be a pass only when the install, the tests and the drift check all succeed, and a fail when any of them fails. The name `checks` is part of this contract: renaming it is a change to this spec.

#### Scenario: Everything passes
- **WHEN** the install, the tests and the drift check all succeed
- **THEN** the pull request shows `checks` as passed

#### Scenario: A test fails
- **WHEN** a test fails
- **THEN** the pull request shows `checks` as failed
- **AND** the step that failed is identifiable by name in the run, without reading the whole log

#### Scenario: The drift check fails
- **WHEN** the installed team no longer matches the core it was installed from
- **THEN** the pull request shows `checks` as failed, and the failing step is the drift check

#### Scenario: A run hangs
- **WHEN** a run does not finish within ten minutes
- **THEN** it stops and `checks` shows as failed rather than staying pending

### Requirement: The result is trustworthy
A passing `checks` result SHALL mean the pull request's own commit was checked, in a clean environment, on the Node version the project supports. The run SHALL NOT have access to secrets or the ability to change the repository.

#### Scenario: Same result for the same code
- **WHEN** the checks run twice on the same commit
- **THEN** they give the same result, and they do not depend on a contributor's machine or git settings, or on anything beyond the lock file and the locked dependencies it names

#### Scenario: A pull request from an untrusted change
- **WHEN** a pull request changes the workflow or the code it runs
- **THEN** the run still has no secrets and read-only access to the repository

### Requirement: A failing result stops an unreviewed merge
Where the owner has marked `checks` as required for `main`, a pull request whose `checks` has not passed SHALL NOT be mergeable by ordinary means. Where that setting is not available, `team-lead` SHALL still merge only a pull request whose `checks` has passed, as the profile's checkpoint rule says; the project SHALL NOT claim GitHub enforces it.

#### Scenario: Required is on and checks fail
- **WHEN** `checks` is required and shows failed or pending
- **THEN** the merge is blocked until it passes

#### Scenario: Required is not available
- **WHEN** the repository's plan offers no required checks
- **THEN** `team-lead` waits for a passing `checks` before merging
- **AND** the profile says CI runs on every pull request, without saying it is enforced

#### Scenario: The owner overrides
- **WHEN** the owner, as admin, merges a pull request whose `checks` has not passed
- **THEN** that is the owner's decision and is allowed

### Requirement: Marking the check required is a manual owner step
Turning on "required" for `checks` SHALL be done by the owner in GitHub settings, once, after `checks` has run green for the first time (the name only appears in the settings picker after a run). Until then the owner keeps merging every pull request, as the profile says.

#### Scenario: First green run
- **WHEN** `checks` has passed on this change's own pull request
- **THEN** the owner may mark it required for `main`, if the plan allows

