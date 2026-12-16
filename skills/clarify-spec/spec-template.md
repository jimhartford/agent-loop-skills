# Spec template

One spec per ask, kept as a markdown file in the target repo's `.kata/specs/` folder (`../design-agent-loop/memory-layout.md`). Section names and line formats are what `scripts/check-spec.mjs` reads; `example-spec.md` is a filled, signed copy. Tags are listed in `SKILL.md` (Source tags).

```markdown
# Spec: <short title>
repo: <owner/name> @ <commit> · source: conversation · checked: <date>

## Ask
> <the owner's exact words, unedited>

## Sources checked
- <path checked, relative to the repo root, found something or not>
- conversation

## Facts
- <Field>: <value> [stated: "<owner's words>"]
- <Field>: <value> [derived: <path>:<line>]
- <Field>: <value> [answer: Q1]
- <Field>: <value chosen by the agent> [delegated: Q2]
- <Field>: [blank: Q3]

## Questions
- Q1 [<Field>] <question>? <what the answer changes>. — not derivable: <where you looked>

## Acceptance criteria (green-check)

### Green means
<one condition a script or CI can verify>

### Requirements
- <what must be true> [<tag>]
  check: <command in backticks>
  play: input
- <what must be true> [<tag>]
  procedure: <deterministic steps with an expected output>
  play: via <affordance listed under Test affordances>
- <what must be true, with nothing a user can see> [<tag>]
  check: <command in backticks>
  play: none — <why a user cannot see it>

### Test affordances (optional)
- <test-build-only setup that starts the checker in a hard-to-reach state, e.g. ?level=3> [<tag>]
  check: <command proving it is absent from the production build>

### Must not change
- <behaviour that stays the same> [<tag>]
  check: <command in backticks>

### Working hypotheses
- <how the agent expects to get there; may change without asking>

### Check location
<CI job or script path outside the build agent's write scope>

## In scope
- <item> [<tag>]

## Out of scope
- <item> [<tag>]

## Sign-off
Fingerprint: <12 hex from check-spec.mjs --fingerprint>
Delegated shown: <Qn = value, ...>
Approved: "<owner's words, quoting the fingerprint>" (owner; conversation, or link to the owner's PR or review approval; or delegate name and delegation, see ../create-bot-from-spec/SKILL.md stop rule)
```

## Notes

- **Blanks are flagged in place.** A `[blank: Qn]` field has no value; the checker lists every one as a flagged blank, and any blank blocks the ready stage.
- **Requirements and scope items need tags too.** Point to the fact they come from with the same tag.
- **One requirement per user-visible behaviour.** The acceptance checker verifies each requirement by play (`../design-agent-loop/acceptance-check-template.md`); a behaviour mentioned only in Facts or scope is never checked. Every requirement has a `play:` line: `play: input` when plain input shows it, `play: via <affordance>` naming one listed under `### Test affordances` when play needs that state set up first, or `play: none — <reason>` only when a user cannot see it (build, unit tests, a storage key). Plan the affordances here, at spec time.
- **Hypotheses need no tag or check.** They are the agent's plan, not the owner's requirements. If a hypothesis turns out to change a requirement, ask the owner.
- **Sign-off sits outside the fingerprint**, so recording it does not change what was approved. Editing anything above it does.
