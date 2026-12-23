---
name: tdd
description: Write a failing test before fixing a reproduced bug or when the user requests test-driven development.
---

# TDD Bug Fix

Choose the smallest existing test that can exercise the user's failure. Prefer a
unit, component or integration test close to the affected behavior.

## Prove the regression

1. State the input, expected result and actual failure. Make intermittent
   behavior deterministic where possible.
2. Add a focused test through the real interface. Run it on the unfixed code. If
   it passes or fails for another reason, repair the reproduction first.
3. Make the smallest fix that preserves nearby contracts. Run the same test and
   relevant neighboring checks.
4. Report the original failure and the passing result. Consider related cases
   once the focused test works.

Keep assertions tied to the requirement. Change an existing expectation only
when the contract changed and you can explain why.

## When a test would mislead

If the only option relies on brittle mocks, production state, unrelated fixtures
or a large new harness, use a targeted script, browser flow, log check or
repeatable manual command. Describe the gap and the evidence you obtained. Say
when you could not show the failure before the fix.
