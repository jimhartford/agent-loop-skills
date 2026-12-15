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

## Steps (prefer CLI)
1. Start: `...`
2. Exercise: `...`
3. Capture: `...` → saves to `<path>`

## Green evidence
- <artifact paths and what to look for>

## Failure signals
Say whether a failure came from the **environment or test setup** (service not started, port busy) or from the **behavior under test**; a broken setup says little about the fix.
- ...

## Time / cost budget
- ...

## Map note
How to reach UI areas without wandering (if applicable).

## Maintenance
Re-test after: dependency upgrade, UI redesign, API version change.
```