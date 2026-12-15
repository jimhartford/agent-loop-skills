# Loop exit policy

Every loop needs explicit exits. Defaults:

| Exit | Condition | Action |
| --- | --- | --- |
| **Green** | Failable check passes with ranked evidence | Freeze artifact, open PR / hand off, log receipt |
| **Same failure twice** | Identical SAW on two attempts with different hypotheses | Stop; human or reframe; update DEAD ENDS in harness memory |
| **Budget** | Token/time/tool-call cap hit | Stop with summary: what was tried, what is unknown, smallest next experiment |
| **Blocked** | Missing permission, data, or environment | Stop loudly; no silent partial success |

Document caps in harness config (wall), not in the model prompt alone.

**Graph note:** when a node exits green, downstream may start only on **real** dependencies (early-start test), not habit ordering.