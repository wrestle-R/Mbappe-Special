---
name: principle-test-behavior-not-implementation
description: Choose assertions when writing or revising tests so they catch broken behavior and survive internal refactors.
---

# Test Observable Behavior

Drive the same interface a caller, user or external service uses. Derive the
expected value from the requirement. Check returned data, errors, visible state,
external effects or a promised invariant.

## Test the assertion

1. **Break the behavior.** Imagine the wrong value, a missing effect or a
   duplicate operation. The test should fail. Check for loose assertions, unused
   fixtures or expectations calculated by the code under test.
2. **Change the internals.** Rearrange private helpers without changing any
   observable result. The test should still pass. Remove dependencies on private
   call order or intermediate data.

Rewrite or remove a test that fails either check.

## Use the contract to decide

For an empty cart, assert that the payment service received no charge. Pair that
with a nonempty cart that produces a charge so the test proves it can observe
one. The service sees the payload. It cannot see which private helper built it.

Assert an error type when callers branch on it. Pin the wording only when the
wording is promised. A shared key across two tables or a compile-time type
constraint can also be the contract.
