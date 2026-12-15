# No-change pre-check template

Use before opening browsers, inboxes, or large repos. **Do not explore** if nothing changed.

```markdown
## Routine: <name>

### Signal field
Read only: <status field | latest commit | item count | last-updated timestamp>
from: <API | file path | connector one-liner>

### State file
`routines/state/<name>.txt` — last seen value of the signal.

### Algorithm
1. Fetch the signal field only (connector before browser).
2. Compare to state file.
3. If equal: log `no_change` and **stop**. Do not open other pages, tickets, or threads.
4. If different: write new value to state file, then run the full job.

### Anti-patterns
- "Quick look around" after a match
- Full inbox read when only unread count was needed
- Vague trigger ("every message in #eng") instead of narrow event
```

**Ask shape:** pass a **specific ID** (ticket, PR, order), not a person’s name alone.

### Event + diff

Trigger on narrow event; read one comparable field → compare `routines/state/<name>.txt` → notify only on change, else `no_change`.