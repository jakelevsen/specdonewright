---
name: team-usage
description: "Reports a change's tokens and cost from this project's session records: the main session and each agent apart, per model, the dollar figure recorded or missing. Use when team-lead records usage or fills a cost left to add."
---

# Team usage

1. **List** the sessions: `node .claude/skills/team-usage/usage.mjs`. Each line has the id, start, branches, messages
   and cost. Pick the change's sessions by branch and time.
2. **Report** them: `node .claude/skills/team-usage/usage.mjs <id> <id>`. Leave out agents of other work (read their
   labels), and say in the retro what else the session held.
3. **Quote each figure with its source.** Tokens are summed from the session records. The dollar figure is recorded
   only from the session's `cost-state` (the `/usage` figure, written when it ends); otherwise it is missing. Never
   work out a price from tokens.
4. **A missing cost** leaves the retro at "cost to add" with the session ids; a later run of step 2 fills it. If a
   session still has none, or the folder is not found, ask the human for `/usage`'s Session block, and say so beside
   the figure.

The first run asks the human to allow the command. The script reads only this project's records under
`~/.claude/projects/` and writes nothing.
