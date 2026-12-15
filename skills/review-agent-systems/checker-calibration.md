# Checker calibration

A checker that only sees perfect examples approves mediocre work.

**Before production traffic:**

1. Collect **2–3 mediocre** examples (almost right, common slips) and **2–3 good** examples for the same done-when criteria.
2. Run the checker prompt/skill against each; adjust criteria until mediocre **fails** and good **passes** consistently.
3. Encode the tightened criteria in the checker’s reload-every-run config (skill, description, rules)—not one-off chat.

Checker **points**; author **fixes**; checker re-runs. Same calibration idea applies to script verifiers (golden fail cases), not only LLM reviewers.