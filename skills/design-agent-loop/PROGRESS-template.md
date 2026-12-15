# PROGRESS.md (harness memory)

Context is RAM; this file is disk. **Reruns should be idempotent:** reading PROGRESS + state files should be enough to resume without replaying chat. If a consequential external action may have succeeded before its result was recorded (crash, timeout), **check whether it took effect before repeating it**.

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

Update after every check. **Continuity test:** a fresh session given only the project folder should be able to name the latest verified result, the unfinished work, and the next check. Board is the record of work; chat is conversation only.