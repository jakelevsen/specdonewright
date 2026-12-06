# retro-baseline Specification

## Purpose
What step 11 (the Retro) of the shipped delivery file tells an agent: for a change that alters how work is run, record the old figures as a baseline, when to judge the change and the figure that reopens the decision, and carry an escapes line (defects found later that a dropped or moved check would have caught) into each later retro until the judging point. It says what the file states, not how an agent behaves at run time, and sets no format for the figures; each scenario is checked by a key-phrase grep (a read).
## Requirements
### Requirement: The retro step carries the process-change baseline rule
Step 11 (the Retro) of the shipped delivery file (`layers/delivery/.claude/team/delivery.md`) SHALL state that, for a change that alters how work is run, the retro records the old figures as a baseline, when to judge the change, and the figure that reopens the decision, and carries an escapes line (defects found later that a dropped or moved check would have caught) that each later retro repeats until the judging point, so that an agent in any project gives the human evidence about such a change and not only what it saved. Each sentence of the rule is checked by a key phrase; each phrase is searched in that file only, case-insensitive. The requirement covers what the file says; it does not cover how an agent behaves at run time, and it sets no format for the figures.

#### Scenario: The rule names the kind of change it applies to
- **WHEN** `layers/delivery/.claude/team/delivery.md` is searched for the phrase "alters how work is run"
- **THEN** it is present, in step 11, in the sentence that says what the retro records for such a change

#### Scenario: The retro records the old figures as a baseline
- **WHEN** the file is searched for the phrase "as a baseline"
- **THEN** it is present, in the same sentence, saying the retro records the old figures as a baseline

#### Scenario: The retro says when to judge the change
- **WHEN** the file is searched for the phrase "when to judge the change"
- **THEN** it is present, in the same sentence, among the items the retro records

#### Scenario: The retro names the figure that reopens the decision
- **WHEN** the file is searched for the phrase "figure that reopens the decision"
- **THEN** it is present, in the same sentence, among the items the retro records

#### Scenario: The retro carries an escapes line
- **WHEN** the file is searched for the phrase "found later that a dropped or moved check"
- **THEN** it is present, in the same sentence, describing the escapes line as defects found later that a dropped or moved check would have caught

#### Scenario: Each later retro repeats the escapes line
- **WHEN** the file is searched for the phrase "until the judging point"
- **THEN** it is present, in the same sentence, saying each later retro repeats the escapes line until the judging point

#### Scenario: The existing step 11 sentences are still present
- **WHEN** the file is searched for the phrases "drafts it from data: tokens, rounds", "each design names, per file" and "over 10 net lines per change"
- **THEN** each is present in step 11, so the rule adds to the retro and removes no existing sentence

