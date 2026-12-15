# Checker calibration

A checker that only sees perfect examples approves mediocre work.

**Before production traffic:**

1. Collect **2–3 mediocre** examples (almost right, common slips) and **2–3 good** examples for the same done-when criteria.
2. Run the checker prompt/skill against each; adjust criteria until mediocre **fails** and good **passes** consistently.
3. Encode the tightened criteria in the checker's own config (skill, description, rules), where the platform reloads it every run (`../encode-agent-lessons/lesson-encoding-order.md`).

Include **failure cases**, not only normal ones: contradictory or insufficient evidence, malformed references, a simulated tool failure. Re-run the same set after a model, tool, or graph change, one component at a time.

Check **false rejections** as well as false approvals: a checker that rejects everything looks safe but delivers nothing.
To tune this, log each rejection with the gate that caused it, then periodically review two lists: items rejected that later proved fine (a gate that keeps appearing may be too tight) and items passed that later failed (each leak becomes a new failure case, and usually a new check).

Give an independent checker only the task contract, the raw diff or artifact, and the check output. Leave out the author's chat and its reasons for the change, so the review judges the work rather than the author's account of it.

Write criteria as **checkable situations**, not moods or bare degrees; one judgment per criterion; describe each level of a scale so it stands alone; give a choice an **exit option** (none of these) that escalates instead of forcing a pick.

Checker **points**; author **fixes**; checker re-runs. Same calibration idea applies to script verifiers (golden fail cases), not only LLM reviewers.