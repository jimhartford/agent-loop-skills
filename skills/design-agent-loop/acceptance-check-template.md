# Independent acceptance check (user-facing work)

After green, the **builder's loop** runs its own checker. Independence means a **fresh context, not a different system**: a new subagent or session, or a separate CI job, that gets only the **signed spec** and the **built artifact**—no source, no builder tests, no builder transcript—and plays the spec's done criteria through **real user input** (black-box). Each round also adds a short, timeboxed exploratory pass beyond those criteria (crashes, stuck states, glitches, dead input, edge inputs, other viewport sizes); log anything a user would call broken in the same table with **unspecified** in the Spec column—fix in the same loop, or flag the owner if the fix would change scope, cost, or legal exposure.

**Stop at the first blocker:** if a defect stops normal play or use (crash, stuck state, input that does nothing), the checker reports that round at once with what it has—don't keep probing a broken build; the next fresh checker continues after the fix.

The checker saves each round as `.kata/acceptance/round-<n>.md` (the template below), stamped with the commit it played (`memory-layout.md`). It lists **every spec requirement** under Criteria as verified in this round, with evidence, or not verified; a criterion verified only in an earlier round counts as not verified. Evidence files (screenshots, recordings, logs) go in the repo under `.kata/acceptance/evidence/round-<n>/` and are committed with the report; a path on the checker's machine is not evidence.

**Evidence** for a verified criterion (including `verified via <affordance>`) needs at least one play artifact captured while playing it: a screenshot, video, or trace (`.png`, `.jpg`, `.webp`, `.gif`, `.webm`, `.mp4`, `.mov`, `.zip`), or a play-through metrics/json file or log the checker wrote while playing (`.txt`, `.log`). Test-runner output never counts: files named `vitest*`, `jest*`, `playwright*`, `mocha*`, `cypress*`, `*.test.*`, `junit*.xml`, or a log named after a test tool. It also fills the escaped-defects table (spec-backed and unspecified).

**Hard-to-reach states** (a later level, a score threshold): the checker still uses input only, but may start from a state set by a **test affordance** the signed spec lists under `### Test affordances` (e.g. `?level=3` in a test build), with a check that it is off in the production build. An affordance only sets the starting state; the behaviour under test still happens through input. Mark its use in the status: `verified via <affordance>`.

**Finish CI and tooling commits before the final round:** any commit outside `.kata/` after the played commit makes the round stale. The builder logs each defect, fixes it, rebuilds, and starts a **new** fresh checker; repeat until a checker reports **zero open defects of either kind**. Record each round's verdict and evidence. The builder must **not** edit the checker's findings or judge pass/fail itself. Escalate to the owner only on kata's normal loop exits (`loop-exits.md`: budget, same failure twice, stall, gate block, blocked, scope). The checker must **not** be the author's context (same rule as a delegate never approving work it authored; `../create-bot-from-spec/SKILL.md`).

```markdown
## Artifact
repo: <owner/name> @ <commit played> · source: fresh checker <session or job id> · checked: <YYYY-MM-DD>

## Spec
<path to signed spec; fingerprint quoted>

## Play-through (input only)
1. ...
2. ...

## Criteria
| Criterion (each spec requirement, as written) | Status (verified / verified via <affordance> / not verified) | Evidence (committed path) |
| --- | --- | --- |
| ... | ... | .kata/acceptance/evidence/round-<n>/... |

## Escaped defects
| What failed | Spec (criterion or **unspecified**) | Check that should have caught it | Evidence |
| --- | --- | --- | --- |
| ... | ... | ... | screenshot / CI / recording |

## Verdict
- [ ] No open escaped defects → run may complete
- [ ] Open escaped defects → not done; log each row above
```

`scripts/check-kata-memory.mjs --root <repo> --acceptance` reads the newest round and fails on any defect row, an unchecked verdict, a spec fingerprint that is not current, code committed after the played commit, a spec requirement not verified in that round (unless the signed spec marks it `play: none`), an affordance the spec doesn't list, evidence that isn't committed in the repo, or a verified criterion with no play artifact as its evidence (Evidence, above). The builder never edits a round; fixes get a new round. Feed fixed defects into `../encode-agent-lessons/SKILL.md`.