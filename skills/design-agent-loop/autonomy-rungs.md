# Autonomy rungs

Assign each job a rung; **promote only with evidence**.

| Rung | Agent may | Human |
| --- | --- | --- |
| **Investigate** | Read, summarize, reproduce | Approves any write/send |
| **Draft** | Prepare artifacts internally | Approves externalization |
| **Act with approval** | Execute after explicit yes per risky action | On the loop for sends/spend/prod |
| **Autonomous** | Run check → act on green within walls | Only on irreversible gates |

### Promotion rule

Move up one rung after **five clean runs in a row** at the current rung (adjust N for your risk).

**Step down immediately** when anything touches **live users or live data** unexpectedly, or proof fails on a formerly trusted path.

### Irreversible stop (gate)

Finish every **reversible** step in one run; stop at the first **irreversible** boundary with a clear ask—not “10% done and stuck.”

Target shape: **90% done, one decision left.**

### Run receipt

End every run with:

```text
COMPLETED   <what finished reversibly>
SENT        <count of irreversible external actions, often 0>
WAITING     <what needs human or approval next>
```

Pair with `review-skill-or-loop` and Level 6 gates (cost of undo, not model confidence).