---
name: design-agent-loop
description: >-
  Use when retries spin, proof is weak, or work should parallelize. Designs the
  harness, loop, or graph: failable checks, verification paths, feedback, gates,
  autonomy rungs.
---

# Design agent loop

Vocabulary (optional): **agent loop** ≈ seconds–minutes per turn; **work loop** ≈ minutes–hours per task; **system loop** ≈ days–weeks across releases.

## When to use

- Chat-mode debugging (you paste errors back).
- Capable agent, untrusted output ("should pass").
- Same failure repeats; serial fix→audit→docs that could parallelize.

## Process

0. **Symptom → fix** (`symptom-diagnostic.md`) when the loop “feels wrong” but levels are unclear.
1. **Symptom → ladder** (`rules/agentic-engineering-ladder.mdc`). Fix current level before climbing.
2. **Known-good start** — bring the app/workspace to a **working baseline** first (`verification-path-template.md`). If start fails, **that fix is the only job** this run.
3. **Green check first** (`green-check-template.md`): fail pre-fix; fast, deterministic, out of agent write scope; watch one fail if possible. **Skip a tight loop** when the check is expensive to evaluate—run investigate/draft with human gate instead.
4. **Harness** (L1–2): smallest tools for that check; `PROGRESS-template.md` + walls (sandbox, **harness-enforced** budgets/turn caps)—not wishes.
5. **Verification paths** when behaviour matters (`verification-path-template.md`). Optional: pstack `create-verification-skill`, `statechart` if installed.
6. **Loop feedback** (L4): `feedback-shape.md`, `loop-exits.md`. **Build work:** **one unit per run**, each with its own proof (`staff-a-crew/run-batch-limits.md`).
7. **Graph last** (L5–6): only when work **splits cleanly** and **each node has its own check**. Multi-agent helps **divisible** work; hurts **one sequential plan** you are still discovering—stay in one loop until the check and splits are obvious.
8. **Gates + rungs** (`autonomy-rungs.md`): freeze passed nodes; cost of undo; stop at irreversible steps.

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
| `symptom-diagnostic.md` | Symptom → missing harness file |

## Return

Ladder level, green check, harness list, verification runbook if needed, gate table, rung + receipt.