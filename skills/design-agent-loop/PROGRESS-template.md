# Progress file (.kata/progress.md, harness memory)

Context is RAM; this file is disk. Keep it in the changed repo's `.kata/` folder, never the workspace folder; cross-repo work keeps one coordinating note (`memory-layout.md`). **Reruns should be idempotent:** reading PROGRESS + state files should be enough to resume without replaying chat. If a consequential external action may have succeeded before its result was recorded (crash, timeout), **check whether it took effect before repeating it**. On restart, re-check what the next action assumes: the branch may have advanced, a human may have edited the artifact, credentials may have expired, or a source or acceptance criterion may have changed since the checkpoint.

```markdown
# Progress: <task id>
repo: <owner/name> @ <commit> · source: <spec or check> · checked: <date>

## Goal
## Green check (link)
## State
- Phase: ...
- Last check: pass|fail @ ... (evidence: <CI URL | commit SHA | committed output file>)

## Dead ends
## Checkpoints (commit shas)
## Open questions
## Handoff
```

Update after every check, failed ones and retries included, each with its output or a link (CI URL, SHA, or committed command-output file); a bare pass/ok/green without one of those is not evidence. **Continuity test:** a fresh session given only the project folder should be able to name the latest verified result, the unfinished work, and the next check. Board is the record of work; chat is conversation only.