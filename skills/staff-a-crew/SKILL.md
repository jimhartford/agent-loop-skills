---
name: staff-a-crew
description: >-
  Design a small multi-agent crew with one job per bot, handoffs, checker, and
  triggers. Use when a single chat mixes roles or quality depends on you
  rereading everything.
---

# Staff a crew

Generic pattern for any platform with durable agents, skills, and automation. *(Product-specific limits—model routing, shared runtime, billing—vary by vendor; treat docs as source of truth.)*

## Principles

- **One job per agent** — ownership is a result you can verify, not a vague role.
- **Never-line** — what the agent must leave empty rather than guessing.
- **Front door** — one coordinator routes; specialists do not each become your inbox.
- **Checker never fixes** — reviewer points; author revises; checker re-verifies.
- **Handoff note** — state without replaying full threads.
- **Tripwires over clocks** — event-driven runs beat polling busy channels.
- **One good run → skill → schedule** — no cron on an unwritten method.
- **Six-seat cap** — chief, ops, checker, two specialists, misc; see `six-seat-roles.md`.
- **Board over chat** — five statuses; agents move own cards (`work-board-template.md`).
- **Cost** — routines not on chief; see `cut-agent-cost`.
- **Prove it** — log a human-week baseline before/after (`cut-agent-cost/prove-value-baseline.md`).
- **Guardrails** — spend limits, credential scope, escalation, drafts-only send (`operating-guardrails.md`).

## When to use

- Memory bleeds between research, writing, and review in one bot.
- Parallel browser or tool work collides on one agent.
- You still read every line because there is no receipt + checklist.

## Process

1. Fill `crew-sheet-template.md` and `six-seat-roles.md` before creating agents.
2. Send each hire a **first message**: job, sources, approvals, never-line; ask them to **repeat rules back** before real work.
3. **Dry run:** rehearse steps without side effects; fix misreadings cheaply.
4. After one happy path, capture `write-agent-skill` and enable automation.
5. Stand up `work-board-template.md`; wire `handoff-note-template.md` as a shared skill.
6. Stand up checker with explicit reject criteria (see `review-skill-or-loop`).
7. Friday-style review: one change per week (pause noisy routine, tighten trigger, patch skill).

## Helpers

| File | Purpose |
| --- | --- |
| `crew-sheet-template.md` | Roster before you create bots |
| `handoff-note-template.md` | Board-aligned handoff fields |
| `six-seat-roles.md` | Chief / ops / checker / specialists / misc |
| `work-board-template.md` | Five-status board |
| `operating-guardrails.md` | Job+summary, spend, creds, escalation, trigger+diff |

## Unattended approvals

Background approval prompts may **expire before a human sees them** (timeout varies by product—do not rely on a fixed number). For overnight runs: **allow-list** the action in advance, or design the routine to **stop at a draft** pending send/merge.

## Return

Completed crew sheet, board schema, coordinator charter, per-bot never-lines, handoff skill text, routine plan (events vs clocks), checker checklist.