# Sources

This plugin paraphrases public writing on agentic engineering. It does not reproduce article text. Add new rows when you extend the plugin.

| Title | Author | URL | Date added to plugin | Informed skills / rules / commands |
| --- | --- | --- | --- | --- |
| Reinventing the SDLC around superintelligence | Grok (SpaceX Super Intelligence LLC) | https://grok.com/news/reinvent-the-sdlc-around-superintelligence | 2026-12-15 | `give-agents-eyes`, `encode-lessons-in-structure`, `design-agent-loop` (trust/verification framing), `review-skill-or-loop`, rule `agentic-engineering-ladder` |
| Harness, Loops, Graphs: What Each Layer Fixes and What It Breaks | @m4lkxx | https://x.com/m4lkxx/status/2114338456750997922 | 2026-12-15 | `design-agent-loop`, `review-skill-or-loop`, `encode-lessons-in-structure`, command `review-loop`, rule `agentic-engineering-ladder` |
| Stop Chatting With Grok Bot and Start Staffing a Crew | @fleyta88 | https://x.com/fleyta88/status/2129530751725064296 | 2026-12-15 | `staff-a-crew`, `write-agent-skill`, `review-skill-or-loop` |
| Grok Bot: 6 Bots, 200+ Agents, a Smaller Bill (Full Setup) | @m4lkxx | https://x.com/m4lkxx/status/2115775972536434946 | 2026-12-15 | `cut-agent-cost`, `staff-a-crew`, `design-agent-loop` (`autonomy-rungs.md`), `encode-lessons-in-structure`, `review-skill-or-loop`, `write-agent-skill` |

## Conflicts between sources

| Topic | Source A | Source B | Plugin resolution |
| --- | --- | --- | --- |
| Where standing rules live | @fleyta88: personal bots keep lasting rules in **memory** via early chat; no description field | @m4lkxx: rules belong in **description** read every task; avoid memory-only | Put standing rules wherever the platform **reloads them every run** (description/About, rules, skills). Mirror critical rules in skills the whole crew shares. Do **not** rely only on memory that duplication, resets, or drift can drop. |

## How to extend

1. Read the new article and list which existing skills it reinforces or contradicts.
2. Prefer encoding durable lessons in structure (lint, APIs, skill text) over one-off prompts.
3. Update this table and bump `version` in `.cursor-plugin/plugin.json` when behavior changes.