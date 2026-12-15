# Green check template

Write **before** production edits. Separate **requirements** (what must be true, what must stay unchanged) from **working hypotheses** (how the agent expects to get there). Hypotheses may change freely; a fix that would change a requirement is a decision for the human, not a quiet plan revision. A file list fixed before investigation can exclude the real cause. The check must be **fast, deterministic, and runnable without a human** (script/CI, not "ask the engineer if it looks OK").

## Who owns the check

The agent **must not edit its own check**. Keep verifiers in CI config, a script path, or another scope the agent cannot write—otherwise the loop can “green” itself.

Tie every verdict to the **artifact version** it checked and to the versions of that artifact's inputs. A pass recorded for an earlier draft does not approve a later one.

Prefer checks that **run commands** (exit code, diff, fixture) over the **model judging its own transcript** (weak proof, verifier theater).

Watch for **verifier theater**: checks that pass without exercising intent (always-green script, unrelated test, lint-only on behaviour changes).

**User-facing work:** end-to-end play-through drives the real artifact through **user input only**, observes **visible** results (DOM/canvas/UI), fails on **uncaught page errors** (e.g. `pageerror`) **and** console errors, and asserts **visible change** after input—test hooks that set state do not count (`verification-path-template.md`). Green must also **run in CI on the PR**, not only locally; the loop is not green until that CI run passes and the run is **linked** in evidence.

**Kata memory gate:** green includes `../clarify-spec/scripts/check-spec.mjs --run` (when a signed spec exists) and `scripts/check-kata-memory.mjs --root <repo>` both exiting 0. A failing gate is not a false positive—fix `.kata/` memory or stop (`loop-exits.md`).

```markdown
## Task
<one sentence>

## Green means
<machine- or artifact-verifiable condition>

## Red means (pick at least one)
- <command exits non-zero before fix / zero after>
- <fixture, trace, screenshot with expected signal>

## Anti-green
- Agent self-report or model-as-judge
- Tests that already passed before the change
- Lint-only with no behavioural claim

## Check location (out of agent write scope)
<CI job | script path | harness-owned file>

## Commands
1. ...

## Watched fail once
- [ ] Pre-fix failure captured

## Evidence on success
- [ ] <paths / CI links> (user-facing: link the PR CI run of this check)
```

If you cannot define red, narrow the task.