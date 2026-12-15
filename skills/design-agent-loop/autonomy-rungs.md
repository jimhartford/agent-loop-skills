# Autonomy rungs

| Rung | Agent may | Stop / human |
| --- | --- | --- |
| **Investigate** | Read, reproduce, report | Any write/send |
| **Draft** | Internal artifacts | Externalize |
| **Act with approval** | Execute after per-risk yes | Sends, spend, prod |
| **Autonomous** | Check → act within walls | Irreversible gates only |

Promote after **five clean runs** at a rung (tune N for risk). **Step down** when live users/data surprise you.

Finish reversible steps in one run; **stop at the first irreversible or outside-facing step** with one clear ask (≈90% done, one decision).

```text
COMPLETED   <reversible work finished>
SENT        <irreversible external actions, often 0>
WAITING     <approvals / blockers>
```

## New gates

- **Observe first:** log-only mode until logs show correct catches; then enforce.
- **Destructive / irreversible** (delete, prod deploy, send): enforce from day one—no log-only trial.

See `review-agent-systems` for gates and `../staff-a-crew/operating-guardrails.md` for drafts-only send.