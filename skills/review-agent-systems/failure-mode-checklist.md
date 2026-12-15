# Failure-mode checklist

## Harness

- [ ] Tools minimal for green check
- [ ] **Known-good start** fails loudly before feature work (`../design-agent-loop/verification-path-template.md`)
- [ ] PROGRESS / board / commits; idempotent reruns; `.kata/` passes `../design-agent-loop/scripts/check-kata-memory.mjs`
- [ ] Walls = permissions/budgets

## Loop

- [ ] Green check **outside agent write scope**; commands not model-as-judge; no verifier theater
- [ ] Turn/budget caps **harness-enforced**; stall + non-green exits → named owner + state file (`../design-agent-loop/loop-exits.md`)
- [ ] Green check pre-fix; **fast, deterministic, no human required**
- [ ] No self-report as sole proof
- [ ] Verdicts tied to the artifact version checked and its input versions; a stale pass doesn't approve a newer draft (`../design-agent-loop/green-check-template.md`)
- [ ] Gates before an action fail closed: error, timeout, unknown, or no data counts as failed; a hard gate isn't outvoted by other scores; time-sensitive checks re-run on the final state right before the action (`../design-agent-loop/loop-exits.md`)
- [ ] EXPECTED / SAW / FENCE / DEAD ENDS
- [ ] Same failure twice → **new approach, reframe, or escalate** (not blind retry)

## Graph

- [ ] Independent nodes; habit arrows cut; per-node gates; freeze pass; a bad input reruns only its dependents
- [ ] Consequential external actions safe to retry: unknown outcome reconciled before repeating (`../design-agent-loop/PROGRESS-template.md`)

## Crew

- [ ] **Smallest crew that covers the work**; idle seats nobody would miss retired at review
- [ ] One job; never-line; checker doesn’t fix; **checker calibrated** (`checker-calibration.md`)
- [ ] **Board is record**; handoff fields; chat not state
- [ ] Checker reviews contract, diff/artifact, and check output, not the author's reasoning (`checker-calibration.md`)
- [ ] Job + periodic summary; standing rules where the platform reloads them every run (`../encode-agent-lessons/lesson-encoding-order.md`)
- [ ] **Untrusted external text** treated as data; ingest step has no dangerous tools (`../staff-a-crew/operating-guardrails.md`)
- [ ] Fetch stale-sensitive facts; memory not sole source of truth; conflicting rules or memories logged with quotes for a human, not silently resolved (`../encode-agent-lessons/memory-hygiene.md`)
- [ ] Drafts-only / stop at irreversible or outside-facing; approvals **batched** via the front door, which specialists don't bypass
- [ ] Time baseline, batch caps, spend/credential guardrails (optional)
- [ ] Shared standard derived from measured examples; changed only with approval (`../staff-a-crew/operating-guardrails.md`); reports don't invent numbers/quotes and flag thin samples; unsourced fields left blank; originals not overwritten

## Cost / unattended

- [ ] Routines off front door; pre-check; agent-to-agent round cap (`../staff-a-crew/SKILL.md`)
- [ ] Allow-list or draft for unseen approvals (no assumed timeout); approval re-requested if reviewed details change; stop tested by declining once (`../design-agent-loop/autonomy-rungs.md`)
- [ ] Failed source check keeps last verified value with its date, not "no change" (`../staff-a-crew/no-change-precheck-template.md`); first scheduled run's saved output inspected

## SDLC

- [ ] Copied example fixed; verification path and an end-to-end run of the real artifact when users operate it (`design-agent-loop`)
- [ ] Production build output grep'd for test/debug globals and hooks (e.g. `__*_TEST__`) before calling it done
- [ ] Diff holds only intended source: no generated, vendored, build, or secret files; `.gitignore` covers what the build and tests write
- [ ] Before calling it done, grep the **production build output** for test or debug globals and hooks (e.g. `__*_TEST__`, `forceDeath`)

## Human placement

- [ ] Human where undo is costly; policy in code not model confidence
- [ ] New non-destructive gates rolled out **log-only** before enforce (`../design-agent-loop/autonomy-rungs.md`); blocking gate → single exit, not retry loop (`../design-agent-loop/loop-exits.md`)