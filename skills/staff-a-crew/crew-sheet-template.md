# Crew sheet template

Fill one row per agent **before** creating them.

| Name | One-sentence ownership (verifiable result) | Never-line | Primary sources | Hands off to | Checker? |
| --- | --- | --- | --- | --- | --- |
| Coordinator | Routes work; flags integration/auth issues | Never does specialist deliverables | User messages, status from crew | Specialists | No |
| Specialist A | | | | | |
| Specialist B | | | | | |
| Proof / checker | Rejects against checklist; does not rewrite deliverables | Never implements fixes | Same skill library as producers | Author bot | Yes |

## Routing rules

- Single owner per stage (no parallel handoffs to two producers).
- Group chats: `@owner` per stage; approvals stay in owner's private thread if platform requires it.

## Routine plan

| Bot | Trigger type | Event / schedule | Why this trigger |
| --- | --- | --- | --- |
| | clock / tripwire / handoff | | |

## Shared infrastructure

- Credentials: per environment, not in memory text
- Shared disk/runtime: assume **no** security boundary between crew members unless platform says otherwise