# unverified-checks Specification

## Purpose
What the shipped Engineer, SQE and team-lead skills tell an agent: report a script or check it did not run as unverified, never as passing; when reviewing a change that removes code, compare the names defined before and after with the uses after; and verify the result of a manual step with a read-only check where one exists, saying when none does. It says what the skills state, not how an agent behaves at run time; each scenario is checked by a key-phrase grep and a read.
## Requirements
### Requirement: The Engineer, SQE and team-lead skills carry the unverified-check rules
The shipped Engineer, SQE and team-lead skills (`layers/delivery/.claude/skills/team-engineer/SKILL.md`, `layers/delivery/.claude/skills/team-sqe/SKILL.md`, `layers/delivery/.claude/skills/team-lead/SKILL.md`) SHALL state three rules, so that an agent in any project reports a script or check it did not run as unverified and never as passing, a reviewer of a change that removes code compares the names defined before and after with the uses after, and the lead verifies the result of a manual step with a read-only check where one exists and says when none does. Each rule is checked by key phrases present in the named file; each phrase is searched in its named file only, because shorter phrases such as "read-only check" already occur in other files. The requirement covers what the skills say; it does not cover how an agent behaves at run time.

#### Scenario: The Engineer skill reports an unrun check as unverified
- **WHEN** `layers/delivery/.claude/skills/team-engineer/SKILL.md` is searched for the phrases "never as passing" and "a syntax check is not a run"
- **THEN** both are present, in a rule that a script or check the agent did not run is reported as unverified, never as passing, and that a syntax check is not a run

#### Scenario: The SQE skill reports an unrun check as unverified
- **WHEN** `layers/delivery/.claude/skills/team-sqe/SKILL.md` is searched for the phrases "never as passing" and "a syntax check is not a run"
- **THEN** both are present, in the same rule as in the Engineer skill

#### Scenario: A reviewer of a removal compares names before and after
- **WHEN** `layers/delivery/.claude/skills/team-engineer/SKILL.md` is searched for the phrase "names defined before and after"
- **THEN** it is present, in the review mode, in a rule that a change which removes code is reviewed by comparing the names defined before and after with the uses after
- **AND** the same rule says a removed name still in use is a blocker

#### Scenario: The lead verifies a manual step
- **WHEN** `layers/delivery/.claude/skills/team-lead/SKILL.md` is searched for the phrases "verify the result with a read-only check" and "say when none does"
- **THEN** both are present, in the bullet on `[manual: <who>]` steps, in a rule that the lead verifies the result with a read-only check where one exists and says when none does
- **AND** the same bullet still says to record what the human reports where the step says

