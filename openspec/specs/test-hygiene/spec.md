# test-hygiene Specification

## Purpose
After a normal test run the suite leaves no `specdonewright-test-*` scratch folders in the temporary folder: the test helper removes the folders it made when its process exits, and only those, so the temporary folder does not fill up over many runs. A killed run may leave some.
## Requirements
### Requirement: The test suite removes its own scratch folders
When a test process exits normally, the project's test suite SHALL remove the scratch folders (`specdonewright-test-*` in the temporary folder) that the test helper made in that process, without changing any test result or exit code. It SHALL remove only folders the helper made. A run that crashes or is killed hard (SIGKILL, power loss) may leave its folders; that is out of scope and no scenario here covers it.

#### Scenario: A normal run leaves none
- **WHEN** `npm test` runs to the end
- **THEN** the number of `specdonewright-test-*` folders in the temporary folder equals the number before the run
- **AND** this is checked by hand: the lead counts before and after one run and records both counts and the date in `review-notes.md`; no automated test reads this count

#### Scenario: A process that makes a folder leaves none
- **WHEN** a process imports the test helper, makes a folder through it, and exits normally
- **THEN** that folder no longer exists after the process has exited
- **AND** this is checked by `scripts/helpers.test.mjs`, which runs under `npm test` and in CI and fails if the cleanup is missing

#### Scenario: A folder already gone does not fail the run
- **WHEN** a folder the helper made has already been removed (for example by a test) when the process exits
- **THEN** the process exits with the code it would have had, and the run reports no extra failure
- **AND** this is checked by `scripts/helpers.test.mjs`, which removes the folder itself before exit and asserts the exit code is 0

#### Scenario: A folder that cannot be removed does not fail the run
- **WHEN** removing a folder fails at exit (for example it is locked)
- **THEN** the failure is ignored and the exit code is unchanged
- **AND** this is not covered by an automated test (CI cannot lock a folder); it is confirmed by a read of the try/catch in the exit hook, which must ignore every error and set no exit code

#### Scenario: Other folders are left alone
- **WHEN** the temporary folder holds a folder the helper did not make, whether or not its name starts with `specdonewright-test-`
- **THEN** that folder is still there after the process exits
- **AND** this is checked by `scripts/helpers.test.mjs`, which makes a prefixed folder without the helper and asserts it survives (the test then removes it)

