# Independent acceptance check (user-facing work)

After green, a **fresh agent or reviewer who did not write the code** gets only the **signed spec** and the **built artifact**. They play the spec's done criteria through **real user input** only—a black-box check; they do not read the builder's tests.

The checker must **not** be the author (same rule as a delegate never approving work it authored; `../create-bot-from-spec/SKILL.md`).

```markdown
## Artifact
<version / CI build / commit SHA>

## Spec
<path to signed spec; fingerprint quoted>

## Play-through (input only)
1. ...
2. ...

## Escaped defects
| What failed | Check that should have caught it | Evidence |
| --- | --- | --- |
| ... | ... | screenshot / CI / recording |

## Verdict
- [ ] No open escaped defects → run may complete
- [ ] Open escaped defects → not done; log each row above
```

Run is **not done** while any escaped defect row is open. Feed closed defects into `../encode-agent-lessons/SKILL.md`.