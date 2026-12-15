---
name: design-agent-loop
description: >-
  Design harness, loop, or graph: failable checks, verification paths, feedback,
  gates, autonomy rungs. Use when retries spin, proof is weak, or work should
  parallelize.
---

# Design agent loop

Vocabulary (optional): **agent loop** ≈ seconds–minutes per turn; **work loop** ≈ minutes–hours per task; **system loop** ≈ days–weeks across releases.

## When to use

- Chat-mode debugging (you paste errors back).
- Capable agent, untrusted output ("should pass").
- Same failure repeats; serial fix→audit→docs that could parallelize.

## Process

1. **Symptom → ladder** (`rules/agentic-engineering-ladder.mdc`). Fix current level before climbing.
2. **Green check first** (`green-check-template.md`): fail pre-fix; fast, deterministic, out of agent write scope; watch one fail if possible. **Skip a tight loop** when the check is expensive to evaluate—run investigate/draft with human gate instead.
3. **Harness** (L1–2): smallest tools for that check; `PROGRESS-template.md` + walls (sandbox, **harness-enforced** budgets/turn caps)—not wishes.
4. **Verification paths** when behaviour matters (`verification-path-template.md`). Optional: pstack `create-verification-skill`, `statechart` if installed.
5. **Loop feedback** (L4): `feedback-shape.md`, `loop-exits.md`.
6. **Graph last** (L5–6): only when work **splits cleanly** and **each node has its own check**. Multi-agent helps **divisible** work; hurts **one sequential plan** you are still discovering—stay in one loop until the check and splits are obvious.
7. **Gates + rungs** (`autonomy-rungs.md`): freeze passed nodes; cost of undo; stop at irreversible steps.

## Key rules

- Weakest accepted proof sets loop strength.
- Same failure twice → `loop-exits.md` (no blind retry).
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