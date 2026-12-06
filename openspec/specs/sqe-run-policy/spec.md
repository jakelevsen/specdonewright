# sqe-run-policy Specification

## Purpose
What the shipped SQE skill tells a project's SQE agent about running tests: verify each scenario at the cheapest layer that can fail for the right reason, classify and rerun a failure by a fixed protocol, give a triage agent one failure class per round and ask for summaries only, and check that each new check can fail for the right reason. It says what the skill states, not how an agent behaves at run time; each scenario is checked by a key-phrase grep and a read.
## Requirements
### Requirement: The SQE skill carries four run-policy rules
The shipped SQE skill (`layers/delivery/.claude/skills/team-sqe/SKILL.md`) SHALL state four run-policy rules, so that a project's SQE agent, reading it, verifies each scenario at the cheapest layer that can fail for the right reason, handles a failure by a fixed protocol, gives a triage agent one failure class per round and asks for summaries only, and reviews each new check for whether it can fail for the right reason. Each rule is checked by a key phrase present in that file. The requirement covers what the skill says; it does not cover how an agent behaves at run time, which R23 may add later.

#### Scenario: Verify at the cheapest layer
- **WHEN** the skill is searched for the phrase "cheapest layer"
- **THEN** it is present, in a rule that says each scenario is verified at the cheapest layer that can fail for the right reason
- **AND** the same rule says a higher-layer check is replaced by a lower one only once the lower test exists and has been "seen failing without" the fix

#### Scenario: Handle a failure by the protocol
- **WHEN** the skill is searched for the phrases "flow, machine or app", "once, alone" and "same failure shows in two parts"
- **THEN** each is present, in a protocol that classifies a failure as flow, machine or app before anyone fixes it
- **AND** the protocol reruns the failure once, alone, where a pass is logged as a flake and a second failure is a finding
- **AND** the protocol stops the run when the same failure shows in two parts
- **AND** the protocol says that after a fix the failed check is rerun with everything that uses what the fix touched

#### Scenario: Triage is one class per round, summaries only
- **WHEN** the skill is searched for the phrases "one failure class per round" and "summaries only"
- **THEN** both are present, in a rule that a triage agent takes one failure class per round and reports summaries (counts, check names, verdict), not logs

#### Scenario: Each new check is reviewed
- **WHEN** the skill is searched for the phrases "fail for the right reason" and "seen failing without"
- **THEN** both are present in its "Judge your output" list, in a line that each new check can fail for the right reason and that a unit test was seen failing without its fix

