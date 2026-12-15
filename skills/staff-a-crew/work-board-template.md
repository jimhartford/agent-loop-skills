# Work board template

Chat scrolls; the board is the **system of record**. Five statuses only:

`Todo` | `Working` | `Blocked` | `Ready for Review` | `Done`

```markdown
## Board rules

- Nothing is **Done** until checker (or defined proof) agrees.
- Stuck → set **Blocked**, note why, ping human/chief.
- Agents move **only their** cards.
- Handoffs use fields below—not chat transcripts.

## Cards

| Task | Owner | Status | Updated |
| --- | --- | --- | --- |
| | | Todo | |

### Handoff fields (per card or note)
- **from** / **to**
- **objective** (one sentence)
- **artifacts** (paths, links, IDs)
- **decisions** (already made, do not re-debate)
- **open questions**
- **next gate** (approval, checker, deploy)

## Implementations

Use a tracker DB, markdown table in repo, or issue board—same semantics.
```