# PROGRESS.md (harness memory)

Context is RAM; this file is disk. **Reruns should be idempotent:** reading PROGRESS + state files should be enough to resume without replaying chat.

```markdown
# Progress: <task id>

## Goal
## Green check (link)
## State
- Phase: ...
- Last check: pass|fail @ ...

## Dead ends
## Checkpoints (commit shas)
## Open questions
## Handoff
```

Update after every check. Board is the record of work; chat is conversation only.