# Drift check

Compares what the loop now does with the spec frozen at setup. Run a quick check (scope, budget, guardrails) at the end of each run, and the full comparison on each review date, after a model or runtime change, and before graduating a rule.

## Inputs

- Frozen spec: <path + version/fingerprint>, outside the agent's write scope
- Current: trigger registry, decision table, graduated rules, budget settings, guardrail files

## Compare

| Area | Frozen spec says | Now | Result |
| --- | --- | --- | --- |
| Goal and requirements | | | ok / flag / halt |
| Scope (repos, paths, channels, tools) | | | |
| Triggers (count, types, modes) | | | |
| Decision rules and confidence bars | | | |
| Graduated rules | | | |
| Budget ceiling | | | |
| Irreversible-action gates | | | |

## Results

- **ok:** no difference, or only differences the owner approved (approval linked).
- **flag:** behavior or rules differ in a reversible way. Report to the owner with both versions; keep running only within the frozen spec.
- **halt:** scope widened, budget raised, a guardrail or check changed, an irreversible gate weakened, or an unapproved live trigger. Pause all self-created triggers and hand off with this table.

Prefer a script or a checker outside the loop to do the comparison; if the loop compares itself, attach the raw diff so the owner can see it.

The agent runs the comparison but does not decide that a difference is fine; only a linked owner approval clears a flag. A missing or edited frozen spec is itself a **halt**.
