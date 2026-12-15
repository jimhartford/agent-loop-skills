# Decision table

Fill before the loop runs on its own. Tie exits to `../design-agent-loop/loop-exits.md`.

## Retry, escalate, or stop

| Situation | Decision | Limit |
| --- | --- | --- |
| Check fails, new hypothesis available, budget left | **Retry** with changed approach | Harness turn/budget cap |
| Same failure twice | **Stop** that approach; reframe, try a new approach within budget, or escalate with state (`../design-agent-loop/loop-exits.md`) | No blind retry |
| Stall (no change across an attempt) | **Stop**; escalate with state file | No blind retry |
| Missing permission, data, or environment | **Escalate** (blocked) | Stop loudly |
| Budget or turn cap hit | **Stop**; summary + smallest next experiment | Harness-enforced |
| Policy gate fired | **Stop**; report to owner | No block loop |
| Next step is irreversible or outside-facing | **Escalate** to a human | Always, whatever the confidence |
| Unsure which row applies | **Escalate** | Default |

## Verifier selection by what changed

| Changed | Run |
| --- | --- |
| Docs or comments only | Link and format checks |
| Code in one area | That area's tests plus the green check |
| Shared code, config, dependencies, or CI | Full suite and the green check |
| Behavior a user sees | Verification path (`../design-agent-loop/verification-path-template.md`) |
| Anything unclear | Full suite and the green check |

Every verdict is tied to the artifact version it checked (`../design-agent-loop/green-check-template.md`). The loop may choose which checks to add; it may never skip the green check or edit a check.

## Confidence bars per action

| Action type | Cost of a wrong call | Bar | Set from (log-only runs) | Below bar |
| --- | --- | --- | --- | --- |
| <e.g. pick next check> | low / medium / high | <value> | <run IDs> | escalate |
| Irreversible or outside-facing | n/a | none | n/a | always human |

Set bars per action from log-only trial runs, compared by confidence band (`../staff-a-crew/usage-leaks.md`, decision routing; `../design-agent-loop/autonomy-rungs.md`). Log each decision with its confidence, bar, and outcome. Re-tune after a model change. Confidence never unlocks an irreversible step.
