# agent-loop-skills

A **Cursor plugin** that packages agentic-engineering guidance for designing and reviewing **skills**, **harnesses**, **loops**, **graphs**, and **multi-agent crews**. Written for engineers using Cursor agents and their human partners.

Ideas are paraphrased from public articles—see [SOURCES.md](./SOURCES.md) for attribution and extension policy.

## What’s inside

| Kind | Name | Purpose |
| --- | --- | --- |
| Rule | `agentic-engineering-ladder` | Harness → loop → graph ladder (on request) |
| Command | `/review-loop` | Structured review using the failure-mode checklist |
| Skill | `design-agent-loop` | Green checks, feedback shape, exits, PROGRESS memory |
| Skill | `write-agent-skill` | Repeatable SKILL.md methods with validation |
| Skill | `review-skill-or-loop` | Evidence-ranked checklist before automation |
| Skill | `give-agents-eyes` | Verification paths and receipts |
| Skill | `encode-lessons-in-structure` | Inverted pyramid, ablation, fix copied examples |
| Skill | `staff-a-crew` | Six-seat crew, work board, handoffs, unattended approval notes |
| Skill | `cut-agent-cost` | Wake-ups × re-reads, time baseline, batch caps, pre-checks |

Templates live beside each skill (green-check, handoff note, crew sheet, etc.).

## Install

Follow Cursor’s plugin model:

1. **From a Git repository** — In Cursor, open **Settings → Plugins** (or the marketplace publish/install flow described in the docs), add this repo URL, and enable the plugin for your team or user. Exact UI labels change between releases; see the official reference below.
2. **Marketplace submission** — To distribute publicly, use Cursor’s [plugin submission checklist](https://cursor.com/docs/reference/plugins#submitting-a-plugin) (valid manifest, README, tested locally).

**Docs used for this plugin’s layout** (canonical as of plugin authoring):

- [Plugins reference](https://cursor.com/docs/reference/plugins) — manifest, folder discovery, rules/skills/commands/hooks
- [Cursor plugins repository](https://github.com/cursor/plugins) — examples and `schemas/plugin.schema.json`
- [Agent Plugins](https://agent-plugins.org/) — portable `plugin.json` + `SKILL.md` conventions (this repo uses the Cursor layout with `.cursor-plugin/plugin.json`)

## Development

```bash
npm ci
npm run validate
```

Validation checks:

- `.cursor-plugin/plugin.json` parses and `name` is kebab-case
- Every `skills/*/SKILL.md` has `name` + `description`, folder name matches `name`
- Skill `description` length ≤ 1024 characters (conservative limit; official max not documented)
- Rules include `description` frontmatter

## Repository layout

```
.cursor-plugin/plugin.json
rules/
commands/
skills/
scripts/validate-plugin.mjs
.github/workflows/validate.yml
SOURCES.md
LICENSE
```

## Attribution

- Grok, [*Reinventing the SDLC around superintelligence*](https://grok.com/news/reinvent-the-sdlc-around-superintelligence)
- @m4lkxx, [*Harness, Loops, Graphs*](https://x.com/m4lkxx/status/2114338456750997922)
- @fleyta88, [*Stop Chatting With Grok Bot and Start Staffing a Crew*](https://x.com/fleyta88/status/2129530751725064296)

License: [MIT](./LICENSE).