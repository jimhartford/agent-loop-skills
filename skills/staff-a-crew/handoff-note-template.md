# Handoff note template (shared skill)

State for the **board**, not the chat transcript. Receiving agent should not re-read upstream history.

```markdown
## Handoff

**From:** <role>
**To:** <role>
**Board status:** <Todo | Working | Blocked | Ready for Review | Done>

**Objective:** <one sentence>
**Artifacts:** <paths, links, ticket/PR IDs>
**Decisions:** <already settled—do not reopen>
**Open questions:** <blockers only>
**Receipts:** <verify output, checklist pass/fail, explicit skips>
**Artifact version:** <exact version checked and sent for approval>
**Caveats:** <unresolved limitations the reviewer should know>
**Next gate:** <checker | human approval | deploy | none>
```

**Bad:** "Done, over to you."
**Good:** objective + artifacts + decisions + next gate.