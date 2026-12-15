# Six-seat crew model (~cap six)

Split by **memory domain**, not by task list. Before adding a seat: *why can’t an existing agent or a skill do this?*

| Seat | Owns | Never |
| --- | --- | --- |
| **Chief / front door** | Routing, roster, user updates in ≤5 lines | Specialist implementation |
| **Ops** | Work board, playbook, standup/sweeps, Friday routine receipt | Domain deliverables |
| **Checker** | Proof vs “done when”; pass/fail in isolated context | Fixing the work under review |
| **Specialist A** | One domain (name in ~3 words), own memory | Other domains |
| **Specialist B** | Second domain | Other domains |
| **Misc desk** | Unowned one-offs; escalates repeats | Specialist queues |

### Hiring heuristic

- **New task** → try a **skill** first.
- **New domain with its own memory, schedule, credentials, or channel** → new agent.

### Board coupling

Ops owns column health; every specialist **moves their own card**. See `work-board-template.md`.

### Cost

Keep routines off the chief; use `cut-agent-cost`. Standup-on-schedule is ops-only, not user chat history.