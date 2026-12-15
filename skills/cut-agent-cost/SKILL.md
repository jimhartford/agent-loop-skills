---
name: cut-agent-cost
description: >-
  Reduce agent spend from wake-ups and history re-reads. Use when usage is high,
  routines poll empty, chats grow long, or many bots duplicate work.
---

# Cut agent cost

**Bill mental model:** cost ≈ **wake-ups × re-read size**. Shrink either before adding smarter models.

## When to use

- Usage exports show most tokens on context/history, not output.
- Routines on the bot you chat with all day.
- Long threads, group chats where every agent wakes per message.
- Tight schedules that usually find nothing.

## Quick wins (do first)

1. **Routines off the front door** — recurring automation on a dedicated agent with a short thread; keep the coordinator for routing only. *(Example: separate “routine runner” bot in Grok Bot-style setups.)*
2. **Reset long chats** — copy durable state to files (`PROGRESS-template.md`, board, state files), then start a fresh thread/session when the platform allows.
3. **Slowest acceptable schedule** — prefer event triggers; if you must poll, add a cheap pre-check (`no-change-precheck-template.md`).
4. **Bot vs skill** — keep an agent only if it needs its own schedule, credentials, private context, or direct channel; else use a skill.

## Process

1. Run `cost-audit.md` (export usage → rank leaks → change one thing → measure).
2. Walk `usage-leaks.md` and fix top two leaks with evidence.
3. Cap agent-to-agent chatter at **two rounds without progress**; then escalate to human or board `Blocked`.
4. Avoid **double runs**: do not message an agent mid-routine; treat “test” as real work where the platform does.
5. Wire spend brake (platform billing limits / pause noisy routines).

## Helpers

| File | Purpose |
| --- | --- |
| `no-change-precheck-template.md` | Stop before full run when state unchanged |
| `cost-audit.md` | 15-minute usage review |
| `usage-leaks.md` | Nine common leak patterns |
| `prove-value-baseline.md` | Log human week before/after automation |
| `run-batch-limits.md` | Cap items per run |

## Return

Leak list with fixes applied, before/after run counts, and one measured usage delta if available.

See also: `staff-a-crew`, `design-agent-loop` (gates), `write-agent-skill` (skill before schedule).