---
name: staff-a-crew
description: >-
  Use when one chat mixes roles or usage outruns value. Staffs the smallest
  multi-agent crew that covers the work: jobs, board, checker, cost control,
  guardrails.
---

# Staff a crew

Platform limits vary; treat vendor docs as truth. Generic patterns below.

## Principles

- **Smallest crew that covers the work** — new task → skill; new domain with own memory/schedule/credentials/channel → agent.
- **One job per agent** — verifiable result, never-line (an **anti-job**: actions it can reach but must never take), periodic **summary** (done/waiting); the summary is your review.
- **Board is the record; chat is conversation** — five statuses (`work-board-template.md`); agents move own cards.
- **Front door routes, never builds** — specialists report to it and post on the board, not to you directly; checker in isolated context, never fixes.
- **Tripwires over clocks** — event + diff before full runs (`no-change-precheck-template.md`).
- **Skill → reliable run → schedule** — no cron on an unwritten method.
- **Proceed on reversible work; stop at irreversible or outside-facing** steps (drafts-only send); the front door **batches** pending approvals into one list, not pings all day.

## Cost (wake-ups × re-read size)

| Lever | Helper |
| --- | --- |
| Routines off the chatty front door | `usage-leaks.md` |
| Reset long threads after file state saved | `usage-leaks.md` |
| Time baseline before/after | `prove-value-baseline.md` |
| Usage export + one change at a time | `cost-audit.md` |
| Cap items per run | `run-batch-limits.md` |
| Bot vs skill | keep agent only if it needs own schedule/creds/context/channel |

Cap agent-to-agent loops at **two rounds without progress**. Avoid mid-routine pings and accidental double runs (tests may do real work).

## When to use

Memory bleeds across roles; you re-read everything; bills grow faster than outcomes.

## Process

1. `crew-sheet-template.md` (+ optional `six-seat-example.md`).
2. First message: job, sources, approvals, never-line; agent **restates rules**.
3. Dry run → `write-agent-skill` → `work-board-template.md` + `handoff-note-template.md`.
4. Checker via `../review-agent-systems/checker-calibration.md`; guardrails in `operating-guardrails.md`.
5. Weekly: one change (routine, trigger, skill patch); retire seats idle since the last review that nobody would miss.

## Helpers

`crew-sheet-template.md`, `handoff-note-template.md`, `work-board-template.md`, `operating-guardrails.md`, `six-seat-example.md`, `cost-audit.md`, `prove-value-baseline.md`, `run-batch-limits.md`, `usage-leaks.md`, `no-change-precheck-template.md`

## Unattended approvals

May expire unseen (no fixed timeout). **Allow-list** ahead or **stop at draft**.

## Return

Crew sheet, board, charters, routine plan, guardrails checklist applied.