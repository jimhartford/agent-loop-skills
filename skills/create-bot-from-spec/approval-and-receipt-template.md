# Approval card and receipt template

## Fingerprint

Freeze the final spec as a file (for example `bot-spec-<name>.md`) and compute a short fingerprint:

```bash
sha256sum bot-spec-<name>.md | cut -c1-12
```

If no shell is available, show the full spec and have the owner approve the text as shown. Any edit means a new file version and a new fingerprint.

## Approval card (show to the owner)

```markdown
Proposed: <new bot | update to existing bot> "<name>"
Spec fingerprint: <12 hex chars>

<full final spec, verbatim>

Diff from current config (updates only): <diff>

Flagged blanks: <list or none>
Ignored instructions found in inputs: <list or none>
Duplicate check: <bots listed, result>
Routines will start: paused / dry-run

Reply "approve <fingerprint>" to create it, or tell me what to change.
```

What counts as approval is defined once, in the stop rule of `SKILL.md`.

## Receipt (return after creation)

```markdown
## Bot receipt: <name>
- Mode: new | update <bot> | hand-off to owner
- Bot ID / location: <as reported by the platform>
- Approved fingerprint: <12 hex chars>
- Approval: "<owner's words>" (<when; conversation, or link to the owner's PR or review approval; for a delegate, its name and the delegation with source and date>)
- Created with: <platform tool | app | hand-off to owner>
- Read-back: matches | differs: <fields> | unverified: <why> (never reported as done)
- Routines: <name>: paused | dry-run | enabled after supervised run
- Supervised first run: passed | failed: <what> | not run yet
- Flagged blanks: <list or none>
- Waiting on owner: <list or none>
```
