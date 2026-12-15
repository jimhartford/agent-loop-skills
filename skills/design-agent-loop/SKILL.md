---
name: design-agent-loop
description: >-
  Design harness, loop, or graph: failable checks, verification paths, feedback,
  gates, autonomy rungs. Use when retries spin, proof is weak, or work should
  parallelize.
---

# Design agent loop

## When to use

- Chat-mode debugging (you paste errors back).
- Capable agent, untrusted output ("should pass").
- Same failure repeats; serial fix→audit→docs that could parallelize.

## Process

1. **Symptom → ladder** (`rules/agentic-engineering-ladder.mdc`). Fix current level before climbing.
2. **Green check first** (`green-check-template.md`): must **fail** pre-fix; **fast, deterministic, runnable without a human**; watch one fail if possible.
3. **Harness** (L1–2): smallest tools for that check; `PROGRESS-template.md` + walls (sandbox, budgets)—not wishes.
4. **Verification paths** when behaviour matters, not just diffs (`verification-path-template.md`): evidence before fix; CLI over click scripts; unfamiliar-session test. Optional: pstack `create-verification-skill`, `statechart` if installed in Cursor.
5. **Loop feedback** (L4): `feedback-shape.md`, `loop-exits.md`.
6. **Graph** (L5): split independent failures; one loop per node.
7. **Gates** (L6): freeze passed nodes; gate on **cost of undo**. **Autonomy rungs** (`autonomy-rungs.md`): proceed on reversible work; stop at irreversible or outside-facing steps.

## Key rules

- Weakest accepted proof sets loop strength.
- Same failure twice: **stop that approach** → new approach, reframe task, or escalate (`loop-exits.md`).
- A loop fixes work, not a bad question.

## Helpers

| File | Purpose |
| --- | --- |
| `green-check-template.md` | Failable acceptance check |
| `verification-path-template.md` | Observe runtime behaviour |
| `feedback-shape.md` | EXPECTED / SAW / FENCE / DEAD ENDS |
| `loop-exits.md` | Stop conditions |
| `PROGRESS-template.md` | Disk memory; idempotent reruns |
| `autonomy-rungs.md` | Investigate → draft → approve → auto |

## Return

Ladder level, green check, harness list, verification runbook if needed, gate table, rung + receipt.