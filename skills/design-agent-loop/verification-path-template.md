# Verification path template

```markdown
## Feature / flow
<name>

## Preconditions
- Branch / env: ...
- Seed data: ...
- Credentials: via <secret mechanism>, never in skill text

## Known-good start (required)
Command that proves the app/workspace is healthy **before** feature work (install, boot, smoke test).
Must **fail loudly** if broken—if it fails, fixing that is the run's only job.

`...` (exit 0 = proceed; non-zero = stop and report)

## Core play-through (required for user-facing work)
Drive the **real built artifact** only through **user input** (keys, taps, clicks)—not by setting state in code or calling test hooks (`forceDeath`, `addScore`, `__*_TEST__`, etc.); those do not count toward green. Observe through what the user sees (DOM, canvas pixels, visible UI state). The harness must:
- **fail on uncaught page errors** (e.g. Playwright `pageerror`) and console errors;
- **assert visible change** after input (position, score, screen), not only that the process stayed up;
- **sustain play:** keep driving input through the core loop (one full round, level, or task, or at least 30 s), asserting progress at intervals; a check that stops after the first move proves only the first move;
- **match rendered to logical state** where both exist: what is drawn (walls, items, positions) agrees with what the code acts on;
- give each done criterion a user can see at least one input-driven assertion.

## Steps (prefer CLI)
1. Start: `...`
2. Exercise: `...`
3. Capture: `...` → saves to `<path>`

## Green evidence
- <artifact paths and what to look for>

## Failure signals
Say whether a failure came from the **environment or test setup** (service not started, port busy) or from the **behavior under test**; a broken setup says little about the fix.
- ...

## Reference oracle (when one exists)

A passing suite is the author's opinion; when behaviour must match something that already knows the right answer, compare against that reference on the same inputs: the old implementation for a rewrite or migration, recorded real requests replayed, yesterday's output for a pipeline, or a hand-checked sample. Feed any nondeterministic dependency's output (such as a model call) to both sides from one recording, so its variation isn't mistaken for a bug. Compare step by step, not only final output; the first step that differs is where to look.

## Time / cost budget
- ...

## Map note
How to reach UI areas without wandering (if applicable).

## Maintenance
Re-test after: dependency upgrade, UI redesign, API version change.
```