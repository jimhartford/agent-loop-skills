# Loop feedback shape

Use after a **failable** check fails. Verdict-only output ("wrong") causes retry loops.

```markdown
## Attempt <n>

### EXPECTED
What the agent believed would happen if the change was correct.

### SAW
What the check actually returned (verbatim command output or artifact summary).

### FENCE
Where the next attempt may edit (e.g. single file, single function). Everything else is read-only for this attempt.

### DEAD ENDS
Approaches already tried that must not be repeated:
- Attempt 1: ...
- Attempt 2: ...

### Next action
One concrete change hypothesis tied to the gap between EXPECTED and SAW.
```

**Convergence rule:** if SAW matches a prior attempt's SAW, stop that approach, then reframe, try a new approach within budget, or escalate with state (see **Same failure twice** in `loop-exits.md`).