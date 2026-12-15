# agent-loop-skills

**Cursor plugin** for **agent-system design**: harnesses, loops, graphs, crews, gates, and cost control—for engineers using Cursor agents.

Paraphrased from public writing; full attributions in [SOURCES.md](./SOURCES.md) (no article text in repo).

Public evidence that autonomous loops improve outcomes is still thin: an analysis of 217 public “loop” repositories reported no systematic evidence yet, and most lacked verifiers, stop rules, durable state, or cost records ([@iiiichigo_chan](https://x.com/iiiichigo_chan/status/2118397992239571196)). This plugin focuses on making loops **safe and checkable** anyway.

## Skills (5)

| Skill | Focus |
| --- | --- |
| `design-agent-loop` | Ladder, green checks, verification paths, feedback, gates, autonomy |
| `staff-a-crew` | Smallest crew, board, checker, cost, guardrails |
| `write-agent-skill` | Repeatable SKILL.md methods |
| `review-agent-systems` | Failure-mode checklist + evidence ladder |
| `encode-agent-lessons` | Inverted pyramid, lesson encoding order |

Also: rule `agentic-engineering-ladder`, command `/review-loop` (→ `review-agent-systems`).

## Works alongside pstack

This plugin targets **how agents are organized and trusted** (loops, crews, cost, gates). The Cursor [pstack](https://github.com/cursor/plugins/tree/main/pstack) plugin targets **code-quality verification** (create-verification-skill, statecharts, etc.). Use both: pstack for *what green means in the repo*; agent-loop-skills for *harness, handoffs, and when humans step in*.

Related: [mattpocock/skills](https://github.com/mattpocock/skills) for other complementary agent skills.

## Install

1. **Cursor Plugins** — add this repo per [Plugins reference](https://cursor.com/docs/reference/plugins).
2. **Validate locally:** `npm ci && npm run validate`

**Format docs:** [cursor.com/docs/reference/plugins](https://cursor.com/docs/reference/plugins), [cursor/plugins](https://github.com/cursor/plugins).

## Layout

```
.cursor-plugin/plugin.json
rules/  commands/  skills/<name>/SKILL.md + helpers
scripts/validate-plugin.mjs
```

License: [MIT](./LICENSE).