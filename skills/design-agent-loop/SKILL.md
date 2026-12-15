---
name: design-agent-loop
description: >-
  Use when retries spin, proof is weak, or work should parallelize. Designs the
  harness, loop, or graph: failable checks, verification paths, feedback, gates,
  autonomy rungs.
---

# Design agent loop

## When to use

- Chat-mode debugging (you paste errors back).
- Capable agent, untrusted output ("should pass").
- Same failure repeats; serial fix→audit→docs that could parallelize.

## Process

**First use:** if the project's root `AGENTS.md` has no kata ladder block, ask the owner before adding one; on a yes, run `/sync-ladder` or `scripts/ensure-agents-ladder.mjs` from this skill (rules in `agents-ladder-sync.md`). Session hooks only refresh a block that is already there.

**Vague task:** if nobody has written down what done means, run **`clarify-spec`** first; its acceptance criteria become the green check.

0. **Symptom → missing piece** (`symptom-diagnostic.md`) when the loop “feels wrong” but levels are unclear.
1. **Symptom → ladder** (`engineering-ladder.md`). Fix current level before climbing.
2. **Known-good start** — bring the app/workspace to a **working baseline** first (`verification-path-template.md`). If start fails, **that fix is the only job** this run.
3. **Green check first** (`green-check-template.md`): fails pre-fix; fast, deterministic, out of agent write scope; watch it fail once. **Skip a tight loop** when the check is expensive to evaluate—run investigate/draft with a human gate instead. What green requires for a kata run (spec checks, memory gate, CI on the PR, acceptance) is defined once in `loop-exits.md`.
4. **Harness** (L1–2): smallest tools for that check; `PROGRESS-template.md` (in each changed repo's `.kata/`, `memory-layout.md`) + walls (sandbox, **harness-enforced** budgets/turn caps)—not wishes. Run local checks as `node scripts/collect-run-record.mjs --exec -- <command>` so each failure is logged when it happens (`check-spec.mjs --run` logs its own).
5. **Verification path** (`verification-path-template.md`): **required** when the task ships something a user operates (UI, game, CLI, API); optional otherwise. Its core play-through (real artifact, user input only, sustained play, rendered state matching logical state) is part of green; "it starts" or "no console errors" is not. Extras if installed: pstack `create-verification-skill`, `statechart`.
6. **Independent acceptance** (`acceptance-check-template.md`): after green, user-facing work goes through fresh-context checkers that the builder starts but never steers or judges, round after round, until `scripts/check-kata-memory.mjs --root <repo> --acceptance` passes on the newest report.
7. **Loop feedback** (L4): `feedback-shape.md`, `loop-exits.md`. **Build work:** **one unit per run**, each with its own proof (`../staff-a-crew/run-batch-limits.md`).
8. **Graph last** (L5–6): only when work **splits cleanly** and **each node has its own check**. Multi-agent helps **divisible** work; hurts **one sequential plan** you are still discovering—stay in one loop until the check and splits are obvious. Run branches in parallel only when each has its inputs ready and they don't edit the same artifact; branches that all wait on the same missing input, or collide on one file, add coordination without saving time. When agents can queue follow-up tasks themselves, cap how many each task may spawn and give the queue a budget; have every spawned task read the shared facts and dead ends first, so parallel workers don't repeat the same failed approach.
9. **Gates + rungs** (`autonomy-rungs.md`): freeze passed nodes; cost of undo; stop at irreversible steps.

## Key rules

- Weakest accepted proof sets loop strength.
- A test must be able to fail when the behaviour it names breaks; watch it fail once (`green-check-template.md`). One that cannot is verifier theater.
- Same failure twice → `loop-exits.md` (no blind retry).
- A loop fixes work, not a bad question.

## Helpers

| File | Purpose |
| --- | --- |
| `green-check-template.md` | Failable acceptance check |
| `verification-path-template.md` | Observe runtime behaviour |
| `acceptance-check-template.md` | Black-box acceptance after green (user-facing) |
| `feedback-shape.md` | EXPECTED / SAW / FENCE / DEAD ENDS |
| `loop-exits.md` | Stop conditions |
| `PROGRESS-template.md` | Disk memory; idempotent reruns |
| `memory-layout.md` | Per-repo `.kata/` memory, cross-repo note, commit vs ignore |
| `scripts/check-kata-memory.mjs` | Gate on `.kata/`: stamps, stale progress, evidence that resolves; `--done` committed record; `--acceptance` newest acceptance report (`loop-exits.md`) |
| `scripts/collect-run-record.mjs` | Mistakes list from the run log, git, and CI; `--exec` logs a failing command as it happens |
| `autonomy-rungs.md` | Investigate → draft → approve → auto |
| `symptom-diagnostic.md` | Symptom → missing harness piece |
| `agents-ladder-sync.md` | Ladder block in a project's `AGENTS.md` (`scripts/ensure-agents-ladder.mjs`) |

## Return

Ladder level, green check, harness list, verification runbook if needed, gate table, rung + receipt, `scripts/check-kata-memory.mjs` output.