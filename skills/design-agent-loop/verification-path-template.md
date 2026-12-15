# Verification path template

```markdown
## Feature / flow
<name>

## Preconditions
- Branch / env: ...
- Seed data: ...
- Credentials: via <secret mechanism>, never in skill text

## Steps (prefer CLI)
1. Start: `...`
2. Exercise: `...`
3. Capture: `...` → saves to `<path>`

## Green evidence
- <artifact paths and what to look for>

## Failure signals
- ...

## Time / cost budget
- ...

## Map note
How to reach UI areas without wandering (if applicable).

## Maintenance
Re-test after: dependency upgrade, UI redesign, API version change.
```