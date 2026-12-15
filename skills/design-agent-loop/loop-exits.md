# Loop exit policy

| Exit | Condition | Action |
| --- | --- | --- |
| **Green** | Check passes with ranked evidence | Freeze; hand off; receipt |
| **Same failure twice** | Identical SAW after different hypotheses | Stop that approach → reframe, new approach, or escalate; update DEAD ENDS |
| **Stall** | Result/output **unchanged** across an attempt (no learning signal) | Stop; escalate with state file |
| **Budget / turn cap** | Harness-enforced token/time/tool/**turn** limit hit | Stop; summary + smallest next experiment |
| **Blocked** | Missing permission/data/env | Stop loudly |
| **Gate block** | Policy gate fired once on otherwise-valid work | **Stop**—do not spin in a block loop; report remainder + config to **owner**; fix gate (often after log-only tuning) |

**Every exit, green or not:** record the result in .kata/progress.md, failed checks and retries included, and append the run's entry to .kata/run-memory.md (`memory-layout.md`); log local check failures when they happen (command + exit code). Then run `scripts/check-kata-memory.mjs --root <repo>` and fix what it reports—do not dismiss a failing gate as a false positive; fix memory or stop.

**Green** for a kata run means every gate exits 0: `../clarify-spec/scripts/check-spec.mjs --run --root <repo> <spec>` when a signed spec exists, and `scripts/check-kata-memory.mjs --root <repo>` always.

**User-facing green** is not complete until the builder's loop finishes the fresh-context acceptance check (`acceptance-check-template.md`): zero open escaped defects after a checker that was not the author's context; repeat checker rounds until then—do not wait on an outside human unless a normal loop exit fires.

**Harness enforces caps** (counters, hard stops)—the model does not get to “decide” it is within budget.

**Non-green exits:** route to a **named owner** (human role, ops bot, ticket) with **PROGRESS / state file attached**—not a chat-only “I stopped.”

Graph note: green nodes freeze; downstream starts only on real dependencies. If a later check invalidates an input, rerun that node and only the downstream artifacts that depended on it; keep unrelated passed work frozen. Decide the **join rule** before running: must every branch succeed, may an optional branch fail, and what happens if a worker never returns. After a local fix, re-check the **assembled** result; parts that each passed alone can still disagree where they meet. Give each failure a return stage: a missing input goes back to intake or reproduction, a wrong result back to the change, and an unclear requirement to the person who owns that decision. A stage/outcome pair with **no defined route** stops and escalates to its owner; it never falls through as approval.

Gates before an action **fail closed**: a check that errors, times out, returns unknown, or has no data counts as failed, not passed, and missing evidence is not a clean result. Treat each must-pass check as a hard gate that a good score elsewhere cannot outvote. Evaluate time-sensitive checks on the final state right before the action runs, not only when the work was proposed; a result older than its freshness limit is stale. Run cheap checks before expensive ones, and keep a failing test for each gate so the build breaks if the gate stops firing.
