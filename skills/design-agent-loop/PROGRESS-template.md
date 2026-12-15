# PROGRESS.md (harness memory)

Keep this file in the workspace the agent uses. Context window is RAM; this file is disk.

```markdown
# Progress: <task id or branch>

## Goal
<one sentence>

## Green check
Link or inline from green-check doc.

## State
- Phase: <harness setup | implementing | verifying | blocked | done>
- Last check: <pass|fail> at <timestamp>

## Dead ends
- ...

## Commits / checkpoints
- <sha>: <note>

## Open questions
- ...

## Handoff snapshot
Who or what picks up next (human, bot, CI).
```

Update after every check, not only when green.