# Operating guardrails (life-admin patterns)

Generic; map fields to your platform (Vault, drafts, triggers).

## Job, not task list

Give the agent a **job**: owned domain, recurring cadence, and a **periodic summary** (e.g. weekly: done / waiting / needs you).  
The summary is the human’s review—**skipping it is when slips happen** (unwanted renewals, stale queues).

## Spending

- Hard **max per item** (and optionally per cart).
- Ship/pay only to **pre-saved destinations**; new addresses or payees require approval.
- Anything above the line waits for explicit yes.

## Credentials on a shared runtime

A saved login on a **shared machine or cloud desktop** is usually visible to **every** agent on that runtime—separate bot names are not separate security zones.  
**Scope sensitive logins to the one agent that needs them**; do not give every seat every credential.

## Escalate to the human at

- Identity / consent / voice (e.g. hand call back when a person asks for DOB or verbal consent)
- Money above limit or new sign-up
- Signature-equivalent steps

## Outbound as the human

**Drafts only** for email, messages, posts—human sends. Nothing external leaves as the agent unless explicitly allow-listed.

## Event trigger + diff

On event (e.g. bill email arrives): extract the comparable field (amount, plan, due date), compare to **last known value** in a state file, **notify only on change**. Extends `cut-agent-cost/no-change-precheck-template.md`.