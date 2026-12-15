# Loop exit policy

| Exit | Condition | Action |
| --- | --- | --- | --- |
| **Green** | Check passes with ranked evidence | Freeze; hand off; receipt |
| **Same failure twice** | Identical SAW after different hypotheses | Stop that approach → reframe, new approach, or escalate; update DEAD ENDS |
| **Stall** | Result/output **unchanged** across an attempt (no learning signal) | Stop; escalate with state file |
| **Budget / turn cap** | Harness-enforced token/time/tool/**turn** limit hit | Stop; summary + smallest next experiment |
| **Blocked** | Missing permission/data/env | Stop loudly |
| **Gate block** | Policy gate fired once on otherwise-valid work | **Stop**—do not spin in a block loop; report remainder + config to **owner**; fix gate (often after log-only tuning) |

**Every exit, green or not:** record the result in `.kata/progress.md`, failed checks and retries included, and append the run's entry to `.kata/run-memory.md` with the Mistakes list from `scripts/collect-run-record.mjs` (`memory-layout.md`). Then run `scripts/check-kata-memory.mjs --root <repo>` and fix what it reports; a failing gate is not a false positive—fix memory or stop.

**Green** for a kata run means every gate exits 0 on the final commit:

- `../clarify-spec/scripts/check-spec.mjs --run --root <repo> <spec>` when a signed spec exists.
- `scripts/check-kata-memory.mjs --root <repo> --done` always (progress and run log committed). For **user-facing work** use `--acceptance` instead, which adds: the newest `.kata/acceptance/round-<n>.md` from a fresh-context checker (`acceptance-check-template.md`) reports zero defects and every spec requirement verified, with committed evidence, on the current commit and spec. Start new checker rounds until it does; don't wait on an outside human unless another exit fires.
- User-facing work: the same checks green **in CI on the PR**, with the run linked. CI needs full git history for the stamp checks (e.g. `actions/checkout` with `fetch-depth: 0`). CI minutes cost money: iterate locally (`collect-run-record.mjs --exec`), keep the PR a draft, and let CI run once when it's marked ready (skip drafts in the workflow).

**Harness enforces caps** (counters, hard stops)—the model does not get to “decide” it is within budget.

**Non-green exits:** route to a **named owner** (human role, ops bot, ticket) with **PROGRESS / state file attached**—not a chat-only “I stopped.”

Graph note: green nodes freeze; downstream starts only on real dependencies. If a later check invalidates an input, rerun that node and only the downstream artifacts that depended on it; keep unrelated passed work frozen. Decide the **join rule** before running: must every branch succeed, may an optional branch fail, and what happens if a worker never returns. After a local fix, re-check the **assembled** result; parts that each passed alone can still disagree where they meet. Give each failure a return stage: a missing input goes back to intake or reproduction, a wrong result back to the change, and an unclear requirement to the person who owns that decision. A stage/outcome pair with **no defined route** stops and escalates to its owner; it never falls through as approval.

Gates before an action **fail closed**: a check that errors, times out, returns unknown, or has no data counts as failed, not passed, and missing evidence is not a clean result. Treat each must-pass check as a hard gate that a good score elsewhere cannot outvote. Evaluate time-sensitive checks on the final state right before the action runs, not only when the work was proposed; a result older than its freshness limit is stale. Run cheap checks before expensive ones, and keep a failing test for each gate so the build breaks if the gate stops firing.
