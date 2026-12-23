---
name: principle-fix-root-causes
description: Trace a reproduced failure to its first incorrect state when deciding where a bug fix belongs.
---

# Fix Root Causes

Start at the symptom and follow the data backward. Inspect actual values and
errors. Add a targeted probe when the evidence runs out.

## Decide whether the state is valid

- **Valid input.** Fix the consumer that mishandles it. An empty search result
  is legitimate, so the view must handle an empty list.
- **Invalid input.** Find the producer that broke the contract. If a migration
  dropped required IDs, skipping those rows in the view hides the loss.

For failures after restart, inspect saved configuration, caches, locks and
serialized data first. Question any retry, clamp or swallowed error that leaves
the underlying state unexplained.

## Check the fix

Rerun the original reproduction. Look for other instances of the same cause and
address those in scope. If the decisive fact was hard to find, suggest a cheap
signal that would have exposed it earlier.
