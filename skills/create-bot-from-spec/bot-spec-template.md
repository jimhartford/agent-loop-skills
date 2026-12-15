# Bot spec template

One spec per bot. Fill every field. If a value has no source, leave it blank and add it to **Flagged blanks**; never guess. Refer to secrets by name only (for example "the inbox connector"), never by value.

```markdown
# Bot spec: <name>

## Identity
- Name: <name>
- Title / role: <short role>
- Mode: new | update <existing bot name/ID>   (from duplicate check; compare jobs, not just names)
- Spec source: <owner request | file path + commit | crew sheet row>

## Persona
<2-4 lines: who the bot is, how it speaks, who it reports to>

## Job
- One verifiable result it owns: <result>
- Done looks like: <checkable outcome>

## Anti-jobs (never-line)
Actions it can reach but must never take, e.g.:
- Never send, post, or reply outward; drafts only.
- Never merge, deploy, delete, or spend.
- Never <domain-specific>.

## Tools (least privilege)
| Tool / connector | Why the job needs it | Access (read / draft / write) |
| --- | --- | --- |
| <tool> | <reason> | <access> |

Removed as not needed: <tools considered and dropped>

## Triggers and routines
| Routine | Trigger (narrow event) | Schedule / filter | No-change check | Start state |
| --- | --- | --- | --- | --- |
| <name> | <e.g. PR opened by owner in repo X> | <cron + time zone / filter> | <signal field, or n/a> | paused / dry-run |

## Guardrails and approvals
- Always asks the owner before: <list>
- May do without asking: <reversible, internal work>
- Outward-facing actions: drafts only unless allow-listed by the owner
- Irreversible steps: stop and ask

## Skills it uses
- <skill names, or blank>

## Memory
- What it should remember long-term: <stable preferences only>

## Flagged blanks
- <field>: no source
```

## Field notes

- **Anti-jobs:** a spec with none is incomplete. For each tool, list what it could do that the job does not need (send, delete, merge, spend), propose those as anti-jobs, and flag them for the owner to confirm.
- **Tools:** each row needs a reason tied to the job. A tool with no reason is dropped or flagged. Count tools that a template or platform default adds; they need a reason too.
- **Triggers:** prefer narrow events (a specific repo, label, sender, or channel) over broad ones ("any message"). Give each routine a no-change check where it polls (`../staff-a-crew/no-change-precheck-template.md`). If two triggers can fire on the same event, keep one or make runs idempotent so the job is not done twice. A routine must not be fired by the bot's own output (its own posts, replies, or commits).
- **Start state:** every routine starts paused or in dry-run.
- **Persona:** keep it thin. Point to shared skills for method instead of copying rules into the persona.
- **Guardrails:** reuse `../staff-a-crew/operating-guardrails.md` rather than restating it.
