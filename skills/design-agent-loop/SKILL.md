---
name: design-agent-loop
description: >-
  Design or refine an agent harness, loop, or graph. Use when autonomy fails,
  retries spin, checks are weak, or work should split across parallel steps.
  Covers ladder levels 1–6, failable green checks, converging feedback, exits.
---

# Design agent loop

## When to use

- A task is stuck in chat mode (you paste errors back manually).
- An agent is capable but not trustworthy ("should pass" with no proof).
- The same failure repeats; more turns do not help.
- One agent does fix → audit → docs serially when parts could run in parallel.
- You need to decide what tools, walls, and gates to add next.

## Process

1. **Name the symptom** using the ladder in `rules/agentic-engineering-ladder.mdc`. Fix the current level before adding the next.
2. **Write the green check first** (Level 3). Use `green-check-template.md`. The check must fail before the fix exists; watch it fail once if possible. If you cannot write it, narrow the task.
3. **Size the harness** (Levels 1–2). Smallest toolset that can produce the check's evidence. Add external memory (`PROGRESS-template.md`) and walls (sandbox, allow-lists, budgets)—not polite requests.
4. **Shape loop feedback** (Level 4). On failure, fill `feedback-shape.md` (EXPECTED, SAW, FENCE, DEAD ENDS) and `loop-exits.md`.
5. **Split into a graph** (Level 5) when steps fail independently, need different rooms, or habit-order hides parallelism. Each node runs its own Level 4 loop.
6. **Add gates** (Level 6). Freeze outputs that passed; rerun only failed nodes. Gate on **cost of undo**, not model confidence.
7. **Set autonomy rung** per job (`autonomy-rungs.md`): investigate → draft → act with approval → autonomous; promote after N clean runs; step down on live-data surprises.

## Key rules

- **Weakest proof wins:** if the loop accepts self-report, it is self-report.
- **Same failure twice → stop:** change framing, tools, or human input; do not burn budget.
- **A loop fixes work; it cannot fix a bad question.**

## Helpers

| File | Purpose |
| --- | --- |
| `green-check-template.md` | Failable acceptance check |
| `feedback-shape.md` | Converging failure feedback |
| `loop-exits.md` | When to stop retrying |
| `PROGRESS-template.md` | Harness memory outside context |
| `autonomy-rungs.md` | Promotion rungs + COMPLETED/SENT/WAITING receipt |

## Return

Deliver: ladder level, green check text, harness tool list, feedback template filled for one failure mode, graph sketch (if needed), gate table (what freezes, what requires human), and autonomy rung + receipt format.