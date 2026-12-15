# Crew sheet template

Fill **before** creating agents. Target **≤ six** seats; see `six-seat-roles.md`.

| Seat | One-sentence ownership | Never-line | Sources | Hands off to |
| --- | --- | --- | --- | --- |
| Chief | Routes; reports ≤5 lines | Never builds specialist work | User, crew status | Specialists via board |
| Ops | Board, playbook, standup receipt | Never domain deliverables | Board, routines | Owners of Blocked cards |
| Checker | Proof vs done-when | Never fixes under review | Artifacts + skills | Author or Chief |
| Specialist 1 (domain: ___) | | | | Checker |
| Specialist 2 (domain: ___) | | | | Checker |
| Misc | Unowned one-offs | Never specialist queues | Ad hoc | Chief (escalate repeats) |

## Standing rules location

Put durable rules where the platform **reloads every run** (description, rules files, skills)—not only in chat memory. See `SOURCES.md` conflicts note.

## Routing rules

- Single owner per stage; use board handoffs, not parallel ping storms.
- Cap agent-to-agent loops: **two rounds without progress** → `Blocked` + human.

## Routine plan

| Agent | Trigger | Schedule/event | On own agent? (not chief) |
| --- | --- | --- | --- |
| | tripwire / clock / handoff | | yes |

## Shared infrastructure

- Shared runtime is **not** a security boundary between agents—and a **saved login there often reaches every agent**; scope sensitive credentials to the one seat that needs them.
- Periodic **summary cadence** (e.g. weekly): human reviews done/waiting; do not skip.
- Max **items per run** per specialist: see `cut-agent-cost/run-batch-limits.md`.