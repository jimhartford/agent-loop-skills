---
name: review-skill-or-loop
description: >-
  Review an agent skill, loop, or crew design with a failure-mode checklist.
  Use before shipping automation, after incidents, or when quality drifts.
---

# Review skill or loop

## When to use

- Before enabling a schedule or multi-agent handoff.
- After a bad run (false green, silent skip, unbounded retries).
- When adding another agent, rule, or skill to an existing setup.

## Process

1. Load `failure-mode-checklist.md` and work top to bottom.
2. For each item: **pass**, **fail**, or **n/a** with evidence (not opinion).
3. Rank evidence used in the design: deterministic → observable → independent → self-report.
4. **Gate on cost of undo:** flag steps where mistake is cheap (auto) vs irreversible (human).
5. **Freeze what passed:** in graphs, ensure passed nodes are not rewritten by downstream reruns.
6. **Autonomy rungs:** correct rung for live data? (`design-agent-loop/autonomy-rungs.md`); COMPLETED/SENT/WAITING on finish?
7. **Cost / unattended:** routines off front door? Pre-check? Approval expiry handled (allow-list or draft stop)?
8. Produce ranked fixes: structure (API/CI/lint) before new prose rules.

## Evidence rules

| Rank | Kind | Examples |
| --- | --- | --- |
| 1 | Deterministic | Tests, typecheck, golden fixtures, formal checks |
| 2 | Observable | Traces, screenshots, structured logs |
| 3 | Independent | Separate reviewer agent or human who did not author the fix |
| 4 | Self-report | "Done", "should pass" — treat as non-proof unless backed by 1–3 |

## Return

Checklist table with evidence links, top three structural changes, and optional skill/loop patches.

See also: command `/review-loop`, skill `encode-lessons-in-structure`.