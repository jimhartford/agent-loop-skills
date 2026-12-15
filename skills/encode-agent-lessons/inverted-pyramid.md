# Inverted pyramid reference

```
                    ▲  Review comment (one-off)
                   ╱ ╲
                  ╱   ╲  Rules / skills (advice)
                 ╱     ╲
                ╱       ╲  Static analysis / CI
               ╱         ╲
              ╱           ╲  Architecture / APIs
             ╱_____________╲  (broadest, strongest)
```

**Promotion ladder:** when a correction repeats, move it one step down when possible.

| Symptom | Likely lift |
| --- | --- |
| Agent copies `eslint-disable` comments | Lint rule + remove suppressions |
| Wrong HTTP verb / route shape | Router types or generated client |
| Repeated auth bypass in tests | Test harness API that cannot skip auth |
| "Remember to run X" in every task | CI required check |

Lessons belong on the layer that **owns** the failure (harness wall vs loop check vs graph splitter vs codebase).