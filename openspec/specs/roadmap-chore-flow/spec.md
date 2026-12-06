# roadmap-chore-flow Specification

## Purpose
What the Chores section of the shipped delivery file tells an agent: a chore is a docs edit that changes no installed behaviour and touches no file under the installed folder, the specs or any path the profile names as source; who builds it, who reads the diff (with the one exception for a status-doc edit the owner asked for or that follows a merge), who merges it, and where it is noted and counted. It says what the file states, not how an agent behaves at run time, and sets no size number; each scenario is checked by a key-phrase grep (a read).
## Requirements
### Requirement: The delivery file carries the chore rules
The `## Chores` section of the shipped delivery file (`layers/delivery/.claude/team/delivery.md`) SHALL state what a chore is (a docs edit that changes no installed behaviour), and that an edit to code, a test, config, a spec or the installed copy is NOT a chore but a change; who builds it, who reads the diff (with the one exception), who merges it, and where it is noted and counted, so that an agent in any project runs a small piece of work the same way and the lead no longer improvises. The section SHALL set no size number: the lead decides what a larger edit is. Each rule is checked by a key phrase; each phrase is searched in that file only, case-insensitive (`git grep -i` limited to `-- layers`, because the phrase "changes no installed behaviour" also occurs in `ROADMAP.md`). The requirement covers what the file says; it does not cover how an agent behaves at run time.

#### Scenario: The section exists
- **WHEN** `layers/delivery/.claude/team/delivery.md` is searched for the phrase "## Chores"
- **THEN** it is present, as the heading of a section placed after the phase flow and the Spikes paragraph

#### Scenario: A chore changes no installed behaviour
- **WHEN** the file is searched for the phrase "changes no installed behaviour"
- **THEN** it is present, in the sentence that says what a chore is

#### Scenario: The path test uses the profile's source
- **WHEN** the file is searched for the phrase "path the profile names as source"
- **THEN** it is present, in the sentence that says an edit to code, a test, config, a spec or the installed copy is a change and not a chore

#### Scenario: The lead builds the small chore
- **WHEN** the file is searched for the phrase "builds a typo or a status-doc edit"
- **THEN** it is present, saying the lead builds those, and that Engineer or Product build a larger edit

#### Scenario: Another role reads the diff
- **WHEN** the file is searched for the phrase "Another role reads the diff"
- **THEN** it is present, as the review rule for a chore

#### Scenario: A status-doc edit the owner asked for needs no reader
- **WHEN** the file is searched for the phrase "status-doc edit the owner asked for"
- **THEN** it is present, in the same sentence, as the exception to the reader rule, together with the edit that follows a merge

#### Scenario: A chore has no notes file
- **WHEN** the file is searched for the phrase "one line in the pull request body"
- **THEN** it is present, saying that one line states what and why, in place of a notes file

#### Scenario: A chore is counted in the next retro
- **WHEN** the file is searched for the phrase "next change's retro lists it"
- **THEN** it is present, saying the chore has no retro of its own

