# Work board template

Chat scrolls; the board is the **system of record**. Five statuses only:

`Todo` | `Working` | `Blocked` | `Ready for Review` | `Done`

```markdown
## Board rules

- Nothing is **Done** until checker (or defined proof) agrees.
- Stuck → set **Blocked**, note why, ping human/front door.
- Agents move **only their** cards.
- Handoffs use the fields in `handoff-note-template.md`, not chat transcripts.

## Cards

| Task | Owner | Status | Updated |
| --- | --- | --- | --- |
| | | Todo | |

Handoff fields: see `handoff-note-template.md`.

## Implementations

Use a tracker DB, markdown table in repo, or issue board—same semantics.
```