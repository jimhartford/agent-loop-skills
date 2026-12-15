# kata

kata is a harness that makes agentic development more trustworthy, for an individual developer and for a team or company. It is one set of [Agent Skills](https://agentskills.io) that loads in Cursor, Claude Code, Codex, GitHub Copilot, Gemini CLI, Grok Build, and any tool that reads `SKILL.md`.

An agent that says "done" is not evidence. kata's skills set up the checks and records that let you see for yourself that the work is right:

- **Checks that can fail, plus proof the work got done.** `design-agent-loop` writes the green check before any edits. The check must be fast and deterministic, run without a human, and sit outside the agent's write scope. It should fail before the fix, and a pass is tied to the version of the artifact it checked. Each unit of work carries its own proof.
- **Verification paths.** When behavior matters, a runbook brings the workspace to a known-good start, exercises the flow, and captures evidence. Where a reference already knows the right answer, such as the old implementation or replayed real requests, the result is compared against it on the same inputs.
- **Fail-closed gates.** A check before an action that errors, times out, returns unknown, or has no data counts as failed. A must-pass gate is not outvoted by good scores elsewhere, and time-sensitive checks run again on the final state right before the action.
- **Safe autonomy rungs.** Agents move from investigate to draft to act with approval to autonomous, and only after clean runs at each rung. Promotion to autonomous also needs the owner's explicit approval. Irreversible or outside-facing steps stop for a human. `run-autonomous-loop` adds a harness-enforced budget, drift checks against a frozen spec, and a kill switch.
- **Catching recurring failures.** `encode-agent-lessons` turns a correction that is needed a second time into a check, code, or a skill instead of another chat message. `review-agent-systems` reviews loops, crews, and skills against a failure-mode checklist and ranks evidence from deterministic automation down to the model's own report.
- **Specs signed off before work starts.** `clarify-spec` derives what it can from the repo and the conversation, asks only about what is still unknown, and never guesses. No build starts until its checker prints READY and the owner has approved the spec's current fingerprint.

**Solo or in a team.** On your own, you are the owner who signs off specs and approves irreversible steps, and the ladder sync keeps the engineering ladder in your project's `AGENTS.md`. In a corporate team, that same `AGENTS.md` block is a shared ladder for everyone working in the repo, and it can be reviewed and versioned like any other file. Policy goes into gates in code rather than the model's confidence, and approvals cover only the exact action and artifact version a person reviewed. `review-agent-systems` gives reviewers a checklist to audit a system with, `run-autonomous-loop` records each run with evidence links and checks for drift from the frozen spec, and `staff-a-crew` splits work across a small crew where a separate checker reviews the artifact and check output, not the author's reasoning. Working memory (progress, run memory, specs) lives in each repo's own `.kata/` folder with the repo and commit it came from, so in a multi-repo workspace one repo's notes never steer another, and committed specs and rules go through review like code.

Paraphrased from public writing; full attributions in [SOURCES.md](./SOURCES.md) (no article text in repo).

Public evidence that autonomous loops improve outcomes is still thin: an analysis of 217 public “loop” repositories reported no systematic evidence yet, and most lacked verifiers, stop rules, durable state, or cost records ([@iiiichigo_chan](https://x.com/iiiichigo_chan/status/2118397992239571196)). This plugin focuses on making loops **safe and checkable** anyway.

## Skills (8)

| Skill | Focus |
| --- | --- |
| `clarify-spec` | Vague ask to signed spec: derive from context first, ask only what is unknown, no guesses, green-check acceptance |
| `design-agent-loop` | Ladder, green checks, verification paths, feedback, gates, autonomy |
| `staff-a-crew` | Smallest crew, board, checker, cost, guardrails |
| `write-agent-skill` | Repeatable SKILL.md methods |
| `review-agent-systems` | Failure-mode checklist + evidence ladder |
| `encode-agent-lessons` | Inverted pyramid, lesson encoding order |
| `create-bot-from-spec` | Bot spec to bot, only after the owner approves the exact spec |
| `run-autonomous-loop` | Self-proposed triggers, decisions, and learned rules inside hard budgets, human gates, and drift checks |

Also: the agentic engineering ladder as a Cursor rule (`rules/agentic-engineering-ladder.mdc`) and as `AGENTS.md`, `/review-loop` (→ `review-agent-systems`) and `/sync-ladder` commands where the tool supports plugin commands, a dependency-free spec checker (`skills/clarify-spec/scripts/check-spec.mjs`), and session-start hooks that keep the ladder in your project's `AGENTS.md` (see [Install](#install)).

Tools that don't support slash commands are invoked by name, for example "use the design-agent-loop skill" (or `$design-agent-loop` in Codex).

## Other skill libraries (optional)

kata is a **standalone** library: it does not depend on any other skill collection. Install the kata skills together so their cross-skill links resolve (see [Install](#install)).

The Cursor [pstack](https://github.com/cursor/plugins/tree/main/pstack) plugin and [mattpocock/skills](https://github.com/mattpocock/skills) are separate, optional extras. kata does not depend on either one, and neither is needed to install or run kata.

## When to use which skill

- A vague ask: `clarify-spec` (start here when the request is a sentence or two and nobody has written down what done means).
- Project kickoff: `design-agent-loop` (start here when you're designing how the agent will work and check itself).
- Staffing subagents: `staff-a-crew` (start here when one agent should split work across a crew).
- A repeated pattern appears: `write-agent-skill` (start here when you keep doing the same workflow by hand).
- After a model or runtime change, or a failure: `encode-agent-lessons` (start here when the agent repeats a mistake or the setup changes).
- Before trusting it in production: `review-agent-systems` (start here when you want to know if the agent system is safe to rely on).
- Building or changing a bot from a spec: `create-bot-from-spec` (start here when a described bot should be created after you approve the exact spec).
- Running a proven loop with less steering: `run-autonomous-loop` (start here when a loop that already works should start itself and learn from its runs).

For a worked example, see [USAGE.md](./USAGE.md).

## Install

Install the whole set: skills point at each other's helper files (`../<skill>/file.md`), so a skill installed on its own loses those links.

"Tested" means installed with that tool's CLI on Linux on 2026-12-15 and every kata skill of that release showed up in its plugin or skill list. Current releases ship 8 skills. Nothing was run inside a signed-in agent session.

| Tool | Install | Status |
| --- | --- | --- |
| **Claude Code** | `/plugin marketplace add jimhartford/kata` then `/plugin install kata@kata` (one step on 2.1.275+: `/plugin install kata --marketplace jimhartford/kata`) | Tested (v2.1.347): `claude plugin validate` passes; all 5 skills of v1.5.0 + `/review-loop` |
| **Codex** (CLI, ChatGPT desktop) | `codex plugin marketplace add jimhartford/kata`, then `/plugins` in Codex (or `codex plugin add kata@kata`). Start a new session. | Tested (codex-cli 0.177.4): installs, all 5 skills of v1.5.0 in the plugin |
| **GitHub Copilot CLI** | `copilot plugin marketplace add jimhartford/kata` then `copilot plugin install kata@kata` | Tested (1.0.126): "Installed 5 skills" (v1.5.0) |
| **Gemini CLI** | `gemini extensions install https://github.com/jimhartford/kata` | Tested (0.73.0): all 5 skills of v1.5.0 in `gemini skills list`; `/review-loop` ships as `commands/review-loop.toml` |
| **Cursor** | Add `jimhartford/kata` as a plugin per the [Plugins reference](https://cursor.com/docs/reference/plugins). Reads `.cursor-plugin/` (skills, rule, command). | Docs only |
| **Grok Build CLI** | `grok plugin marketplace add jimhartford/kata` then `grok plugin install kata --trust` (reads `.claude-plugin/marketplace.json`) | Docs only. Doesn't load `.mdc` rules. |
| **Grok Build Agents Window** | Import the repo; it reads `.cursor-plugin/marketplace.json` | Docs only |
| **Grok Bot** | Install from a plugin marketplace; loads `skills/*/SKILL.md` only | Docs only |
| **VS Code, Kiro, other [Agent Plugins](https://agent-plugins.org/compatible-clients) clients** | Point the client at this repo; root `plugin.json` is an Agent Plugins 1.0 manifest | Docs only |
| **Windsurf / Devin, OpenCode, Amp, and other `SKILL.md` readers** | `npx skills add jimhartford/kata` (copies `skills/*` into the tool's skills folder), or copy `skills/*` into `~/.agents/skills/` | `npx skills add --list` found all 5 skills of v1.5.0; per-tool loading is docs only |

**Ladder in your own projects:** kata keeps the ladder in your project's root `AGENTS.md` (read by Codex, Windsurf/Devin, Copilot, and Grok Build) between `<!-- kata:ladder:begin … -->` and `<!-- kata:ladder:end -->` markers. It creates the file if missing, appends the block if absent, refreshes only the block when the ladder changes, and otherwise writes nothing. A session-start hook does this automatically in Claude Code, Gemini CLI, and Cursor (git repository roots only); elsewhere run `/sync-ladder`, or `node skills/design-agent-loop/scripts/ensure-agents-ladder.mjs` (`--check`, `--dry-run`, and `--all-roots` for every repo in a multi-repo workspace), and `design-agent-loop` runs it on first use. Opt out with `<!-- kata:ladder:off -->` in `AGENTS.md`, or `KATA_NO_AGENTS_LADDER=1`. Cursor also loads the ladder as `rules/agentic-engineering-ladder.mdc`, and every tool gets it with `design-agent-loop` as `engineering-ladder.md`.

### Not supported

- **Plugin commands outside Cursor, Claude Code, and Gemini CLI.** Codex, Copilot, and Agent Plugins 1.0 carry skills (and MCP) only; use the `review-agent-systems` skill directly.
- **Automatic ladder sync in Codex, Copilot CLI, Grok Build CLI, and other Agent Plugins 1.0 clients.** kata ships no hooks for them; `design-agent-loop` runs the script on first use instead.
- **Agent-requested rules outside Cursor.** The `.mdc` rule format (`alwaysApply`, `description`) is Cursor's. Other tools get the same text as `AGENTS.md` (always on, repo-scoped) or as a skill helper (on demand).

## Layout

```
skills/<name>/SKILL.md + helpers     canonical playbooks (Agent Skills format)
plugin.json                          Agent Plugins 1.0 (Codex, Copilot, VS Code, Cursor, Grok Bot, ...)
.cursor-plugin/                      Cursor plugin + marketplace (also Grok Build Agents Window)
.claude-plugin/                      Claude Code plugin + marketplace (also Grok Build CLI, Copilot CLI)
.agents/plugins/marketplace.json     Codex repo marketplace
gemini-extension.json                Gemini CLI extension
rules/*.mdc, AGENTS.md               ladder rule (generated from skills/design-agent-loop/engineering-ladder.md)
commands/*.md | *.toml               /review-loop, /sync-ladder (Cursor + Claude Code | Gemini CLI)
hooks/hooks.json                     SessionStart ladder sync (Claude Code, Gemini CLI)
hooks/cursor-hooks.json              sessionStart ladder sync (Cursor, via .cursor-plugin/plugin.json)
scripts/sync-adapters.mjs            regenerates the rule, AGENTS.md, and manifest versions
scripts/validate-plugin.mjs          checks skills, refs, and every manifest
scripts/*.test.mjs                   node:test suites for the ladder sync and spec checker (part of npm run validate)
```

## Contributing

1. Edit only `skills/` (and `skills/design-agent-loop/engineering-ladder.md` for the rule).
2. Bump `version` in `.cursor-plugin/plugin.json`, then `npm run sync`.
3. `npm ci && npm run validate`: checks that every manifest parses, names and versions match, marketplace sources exist, the root `plugin.json` passes the Agent Plugins 1.0 schema, generated files are in sync, and skills reference only skill-relative paths.

**Format docs:** [Agent Skills](https://agentskills.io/specification) · [Agent Plugins](https://agent-plugins.org) · [Cursor plugins](https://cursor.com/docs/reference/plugins) · [Claude Code plugins](https://code.claude.com/docs/en/plugins-reference) · [Codex plugins](https://developers.openai.com/codex/plugins/build) · [Copilot CLI plugins](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/plugins-creating) · [Gemini CLI extensions](https://geminicli.com/docs/extensions/reference/) · [Windsurf/Devin skills](https://docs.windsurf.com/windsurf/cascade/skills)

License: [MIT](./LICENSE).
