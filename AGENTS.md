# kata

Portable agent-design playbooks. Each skill lives in `skills/<name>/SKILL.md` (Agent Skills format). Load the matching skill by name instead of improvising.

## Working in this repo

- `skills/` is the only canonical copy of the playbooks. The adapters (`.cursor-plugin/`, `.claude-plugin/`, `.agents/plugins/`, `plugin.json`, `gemini-extension.json`, `commands/*.toml`) only point at it.
- The ladder below and `rules/agentic-engineering-ladder.mdc` are generated from `skills/design-agent-loop/engineering-ladder.md`. Edit the source, then run `npm run sync`.
- `skills/design-agent-loop/scripts/ensure-agents-ladder.mjs` writes the ladder into other projects' `AGENTS.md` (hooks in `hooks/`, command `/sync-ladder`).
- To release, bump `version` in `.cursor-plugin/plugin.json`, run `npm run sync`, then `npm ci && npm run validate`.

## Agentic engineering ladder

<!-- Generated from skills/design-agent-loop/engineering-ladder.md by scripts/sync-adapters.mjs. Edit that file, then run: npm run sync -->

You are not the agent; you are (or replace) parts of the system around it. Climb one level at a time when the level you are on breaks in a predictable way.

| Level | Layer | What it adds | Typical break that pushes you up |
| --- | --- | --- | --- |
| 0 | Chat | Ad hoc Q&A | You are the harness, check, and planner |
| 1 | Harness (hands) | Shell, files, tests, git, browser as needed | No durable state; unconstrained writes |
| 2 | Harness (memory + walls) | PROGRESS files, commits, sandboxes, budgets | Agent says "should work" with no falsifiable check |
| 3 | Loop (failable check) | Produce → check → correct → repeat | Same failure repeats; red with no direction |
| 4 | Loop (converging feedback) | EXPECTED/SAW/FENCE/DEAD ENDS; clear exits | Correct steps in series that should be parallel |
| 5 | Graph | Split work; per-node loops; trim habit-arrows | One failure reruns everything; no per-node gates |
| 6 | Graph (gates + freeze) | Gate on cost of undo; freeze passed nodes | Fast reruns but no memory across tickets |
| 7 | Learning in structure | Lessons become rules, splitters, lint—not chat | (Ongoing) |

**Design from the middle:** before expanding tools or headcount, write the Level 3 green check. If you cannot define falsifiable green, no layer will save the task.

**Evidence ranking (strong → weak):** deterministic automation → observable artifacts (traces, screenshots, logs) → independent second opinion → model self-report. A loop is only as strong as the weakest proof it accepts. A check or review counts only when its output or a link to it is recorded; a claimed pass without either is self-report. Every pass or fail claim in a run log must cite evidence: a **CI run URL**, a **commit SHA**, or a **committed command-output file** path—not bare pass/ok/green.

**Human placement:** spend attention where undo is expensive or impossible; automate or gate everything else.

**Working memory:** each repo keeps task progress, specs, and rule status in `.kata/` at its git root. Read it before starting work there.

For workflows, open the matching kata skill (`clarify-spec`, `design-agent-loop`, `staff-a-crew`, `write-agent-skill`, `review-agent-systems`, `encode-agent-lessons`, `create-bot-from-spec`, `run-autonomous-loop`) instead of improvising.
