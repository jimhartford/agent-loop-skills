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
3. **Green check first** (`green-check-template.md`): fail pre-fix; fast, deterministic, out of agent write scope; watch one fail if possible. **Skip a tight loop** when the check is expensive to evaluate—run investigate/draft with human gate instead. With a signed spec, green includes its checks run verbatim: `node ../clarify-spec/scripts/check-spec.mjs --run --root <repo> <spec>`. User-facing work: green is not done until the same check is **green in CI on the PR** and that run is linked.
4. **Harness** (L1–2): smallest tools for that check; `PROGRESS-template.md` (in each changed repo's `.kata/`, `memory-layout.md`) + walls (sandbox, **harness-enforced** budgets/turn caps)—not wishes. Log **local check failures as they happen**: append the failing command and exit code to run memory (or `.kata/run-log.jsonl`) at failure time, not later (`collect-run-record.mjs` can read the log).
5. **Verification path** — open and fill in `verification-path-template.md` (this file; do not skip): **required** when the task ships something a user operates (UI, game, CLI, API); optional otherwise. For that work the green check is not green until it includes at least one end-to-end run of the real built artifact through **user input only**, observing visible results, failing on uncaught page errors and console errors, asserting visible change—test hooks that set state do not count; "it starts" or "no console errors" alone is not one. Extras if installed: pstack `create-verification-skill`, `statechart`.
6. **Independent acceptance** (`acceptance-check-template.md`): after green, for **user-facing work**, the builder's system starts a **fresh-context** checker (new subagent/session or CI job)—not a different owner or human—given only the signed spec and built artifact; no source, builder tests, or builder transcript; real input only plus a short, timeboxed exploratory pass (crashes, stuck UI, edge inputs, other sizes)—log **unspecified** defects in the same table; a blocker that stops play ends the round at once. The checker writes escaped defects; the builder logs, fixes, rebuilds, and spawns a **new** checker until one reports zero open spec or unspecified defects (each round: verdict + evidence); scope/cost/legal fixes go to the owner. The builder does not edit findings or self-judge; escalate only via `loop-exits.md`. The checker is never the author's context (`../create-bot-from-spec/SKILL.md`).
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
| `scripts/check-kata-memory.mjs` | Checks `.kata/` provenance stamps and stale progress; run at every loop exit (`loop-exits.md`) |
| `autonomy-rungs.md` | Investigate → draft → approve → auto |
| `symptom-diagnostic.md` | Symptom → missing harness piece |
| `agents-ladder-sync.md` | Ladder block in a project's `AGENTS.md` (`scripts/ensure-agents-ladder.mjs`) |

## Return

Ladder level, green check, harness list, verification runbook if needed, gate table, rung + receipt, `check-kata-memory.mjs` output.