# Autonomy rungs

| Rung | Agent may | Stop / human |
| --- | --- | --- |
| **Investigate** | Read, reproduce, report | Any write/send |
| **Draft** | Internal artifacts | Externalize |
| **Act with approval** | Execute after per-risk yes | Sends, spend, prod |
| **Autonomous** | Check → act within walls | Irreversible gates only |

Promote after **five clean runs** at a rung (tune N for risk). Promotion to **Autonomous** also needs the owner's explicit approval. **Step down** when live users/data surprise you.

Finish reversible steps in one run; **stop at the first irreversible or outside-facing step** with one clear ask (≈90% done, one decision).

```text
COMPLETED   <reversible work finished>
SENT        <irreversible external actions, often 0>
WAITING     <approvals / blockers>
```

An approval covers only the destination, content, and scope the human reviewed. If any reviewed detail changes before the action runs, ask again. An approval request shows the exact action, the artifact version, the evidence, remaining uncertainty, and the consequences and recovery options.

## New gates

- **Observe first:** log-only mode until logs show correct catches; then enforce. For a decision step handed to a cheaper or new model, the same idea is a **shadow run**: it labels while the current path decides; compare by confidence band and automate a band only once it matches.
- **Test the stop:** on reversible prep work, let the agent reach the approval request, decline it, and inspect what would have happened, so you know a stopped run halts where you expect.
- **Destructive / irreversible** (delete, prod deploy, send): enforce from day one—no log-only trial.

See `review-agent-systems` for gates and `../staff-a-crew/operating-guardrails.md` for drafts-only send.