> **Historical:** the original idea, kept as written. Version 0 as built is in [README.md](../README.md), which supersedes it where they differ (for example: no Manager agent, one engineer role, one design file).

# Idea: OpenSpec Agent Team

Captured: 2026-10-21 (updated after design interview)

## High-Level Idea
OpenSpec plus core-level skills take AI from vibe coding to production-level code. Core skills create and maintain project docs (architecture, test plan, etc.), and project-level skills close the "project domain" problem: AI trained on general knowledge doesn't know what it doesn't know about project-specific tribal knowledge, so it tends to suggest bad solutions. Capturing that knowledge in docs and skills gives agents the context a human engineer on the team would have.

## Goal
A reusable framework of role agents, each backed by a skill, that other agents invoke in new sessions. OpenSpec drives feature development. Experiment: how far can AI go without human involvement in individual changes? Human focuses on vision, strategy and roadmap order (working with Product and Architect).

## Framework Packaging
- Separate repo for the framework, installable into any project.
- **Core (shared):** customized OpenSpec schema, phase flow, generic skills (product, architect, manager, security, pre-archive review), PR/branch guideline template.
- **Profile (per project):** engineer roles (add/modify per project), project doc map, config.yaml context and rules, escalation triggers.
- Profiles can be saved and reused as templates.
- Project role skills **extend** core skills (core instructions + project additions), not replace them.

## OpenSpec Customization (no patching)
- `openspec/config.yaml`: `context`, `rules` per artifact, `operations` guidance for apply/archive (advisory, injected into instructions).
- Custom schema: `openspec schema fork spec-driven <name>` into `openspec/schemas/` (project-local, survives CLI updates). Needed for new artifacts (test plan delta, per-engineer design files, review-notes.md).
- Rules are instructions, not enforcement.
- OpenSpec patches stay minimal: point each phase at the role skill. The role skill knows what to read and how to write.

## Agents (each backed by a skill)
- Product
- Technical Architect
- Engineers by discipline (profile-defined): DB, Backend, UI/UX, DevOps, ...
- SQE (test plan, automation, help docs)
- Security (design review, PR review)
- Manager (escalates to the human)

## Handoff
- **Prompt (small):** change ID, artifact/phase, role skill, mode (draft/review/revise), iteration number, output location.
- **Skill:** what to read, how to write, quality rubric, done criteria.
- Context lives in files: OpenSpec change docs plus project docs (when it affects scope beyond the change).
- `review-notes.md` in the change folder holds in-flight questions/decisions; archived with the change.

## Phase Flow
1. **Proposal** - Product drafts (user-facing: UI, UX, workflow; not technical). Architect reviews/updates. One iteration cycle.
2. **Design** - Architect writes design. Each engineer writes its own section as a separate doc in the change (parallel or sequential; "nothing" is OK). Security reviews at design so engineers know up front. One full iteration with engineers.
3. **Test plan delta** - SQE writes after design, before tasks.
4. **Tasks** - tasks.md declares the skill/agent per task group. Automation tests always required, derived from the test plan. SQE re-checks every scenario has a task.
5. **Apply** - one branch and one PR per task group. Another engineer role reviews; Security also reviews sensitive changes (auth, data, secrets, dependencies).
6. **Pre-archive review** - single skill reviews all relevant docs for inconsistencies/gaps (see below), then archive.

## Docs Each Role Reads
| Role | Reads |
|---|---|
| Product (proposal) | Vision/strategy docs, roadmap |
| Architect (proposal review, design) | Architecture docs, proposal; roadmap for big picture (avoid designs that force near-term rework) |
| Engineers (design sections) | Architect design, architecture docs, existing code, schemas, style guides (same as a human engineer) |
| SQE (test plan) | Proposal, design, existing help docs, prior test plans, living test plan |

High-level docs: vision/strategy, roadmap, architecture, help, living test plan (more can be added).

## Doc Ownership
| Doc | Owner |
|---|---|
| Roadmap | Product + Architect |
| Architecture docs | Engineering |
| Help docs | SQE |
| Living test plan | SQE |

- Roadmap: Architect **proposes** changes; Product applies product items; Architect has final say on technical debt, spikes and staging work.
- Promotion of change docs to project docs happens at archive, not mid-change.

## Test Plan
- **Living project test plan** (outside the change): strategy, coverage map by feature, automated vs. manual, regression suite.
- **Per-change delta** (inside the change): new/changed behavior mapped to spec scenarios; promoted into the living plan at archive.
- Covers what unit-level automation doesn't: integration, end-to-end user journeys, non-functional (performance, security, accessibility), manual/exploratory, regression impact.

## Iteration Cap
- Triage every open question: **blocks this change**, **defer to roadmap**, or **non-issue**.
- Exit when no blockers remain (not a fixed count). Deferred items go to the roadmap with an owner.
- Author may resolve a question by recording an assumption.
- Hard backstop (e.g. 2 rounds); remaining blockers escalate to Manager.

## Manager Skill
Escalates to the human (configurable list in profile; start broad, loosen as trust grows):
- Blockers left after cap
- Agent conflict after their cycle
- Roadmap order change or additions
- High-severity security finding
- **Roadmap running low:** fewer than 3 groomed items (checked at archive). Product + Architect draft candidates from vision/strategy; human sets direction and order.

## Pre-Archive Review
- Reviews OpenSpec docs and all relevant high-level docs for inconsistencies or gaps.
- Docs-only inconsistencies: fix docs, then archive.
- Code changes needed: decide whether required now. If so, create tasks, apply, and restart the review cycle.

## PR / Branch Strategy (guidelines doc to be written)
- One branch and PR per task group.
- Cross-discipline review; Security joins on sensitive changes.
- Guidelines are a project doc that all skills read and follow strictly.

## Tool Scoping
Each agent gets only the tools its role needs (e.g. Product doesn't edit code; DevOps doesn't edit the roadmap).

## Decisions (round 3)
- SQE owns the test plan only (no spec).
- tasks.md tags the agent once per group heading, e.g. `## 2. API endpoints [agent: backend]`.
- Engineer design sections: separate file per engineer in the change folder (e.g. `design-backend.md`); architect's `design.md` links to them.
- Install: script/CLI that installs for the target tool (Claude Code `.claude/` or VS Code + Copilot), rather than a single plugin format. Core skills/agents are authored once and translated per tool.

## Open Questions
- Exact schema artifacts and dependencies for the forked workflow.
- Branch naming and PR template details.
- Framework repo layout; how skills/agents are translated between Claude Code and Copilot formats.
- Profile format and how saved profiles are shared/versioned.

## Open Question: Validating the Workflow (explore later)
How do we know the agent workflow is working and doing a good job? Candidate approaches:
- **Rebuild a known-good project:** take something already built and judged good, have the workflow rebuild it, compare results, and use the differences as a feedback loop to tune skills and agents. (No such project exists yet.)
- **Start small, build small:** run the workflow on small real changes, review the output, and feed findings back into the skills.
- **Scramble (golf-style):** several instances build the same thing independently, compare who does best, and fold the learnings from the best run (or best pieces of each) back into the skills.
- **Define a rubric before running any comparison** (rebuild or scramble), otherwise judging becomes gut feel. Even a rough starting rubric helps: does it work, does it match the spec, how much rework was needed, how many escalations to the human. Refine it over time.
- To decide: what "good" means (criteria/rubric), what gets measured (quality, rework, tokens, escalations to the human), and how comparisons are scored.

## Next Steps
- **Spike (early):** take one skill (the architect) authored in a neutral format and have the CLI generate both Claude Code and Copilot versions. Main unknown in the framework is how clean this translation is.
- Define the forked schema's artifacts and dependencies.
- Write the PR/branch guidelines doc.
