---
name: review-agent-systems
description: >-
  Use before automating, after incidents, or when cost/quality drifts. Reviews
  loops, crews, and skills with a failure-mode checklist and evidence ladder.
---

# Review agent systems

## When to use

Before schedules/handoffs; after false greens; when adding agents or skills.

## Process

1. `failure-mode-checklist.md` — pass/fail/n/a with evidence. Use `../design-agent-loop/symptom-diagnostic.md` when symptoms don’t map cleanly to a section.
2. Evidence rank: deterministic → observable → independent → self-report.
3. Gates: cost of undo; freeze passed graph nodes.
4. Autonomy: `../design-agent-loop/autonomy-rungs.md`; reversible vs irreversible stops.
5. Cost/crew: `staff-a-crew` helpers; unattended = allow-list or draft (no fixed expiry time).
6. Fixes: structure (API/CI/lint) before new prose.

## Return

Checklist table, top three structural changes, patch suggestions.

See `encode-agent-lessons` for recurring mistakes. Where the tool supports plugin commands, `/review-loop` loads this skill.