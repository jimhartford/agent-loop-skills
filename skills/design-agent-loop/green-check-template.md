# Green check template

Write **before** production edits. The check must be **fast, deterministic, and runnable without a human** (script/CI, not "ask the engineer if it looks OK").

```markdown
## Task
<one sentence>

## Green means
<machine- or artifact-verifiable condition>

## Red means (pick at least one)
- <command exits non-zero before fix / zero after>
- <fixture, trace, screenshot with expected signal>

## Anti-green
- Agent self-report
- Tests that already passed before the change
- Lint-only with no behavioural claim

## Commands
1. ...

## Watched fail once
- [ ] Pre-fix failure captured

## Evidence on success
- [ ] <paths / CI links>
```

If you cannot define red, narrow the task.