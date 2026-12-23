---
name: correct
description: Prevent repeated agent mistakes when the user wants a recurring project rule enforced in the repository.
---

# Correct

Read recent fixes, reverts, reviews, instructions and workaround comments. Group
failures by cause. Look for at least two instances of the same mistake or a
repeat of a documented rule. Start with the most frequent class.

## Choose the strongest practical safeguard

1. Remove the opportunity for error. Give state one owner, hide internal APIs
   and remove obsolete examples or duplicate sources of truth.
2. Make invalid states fail type checking. If they still compile, add a lint or
   CI check that names the supported alternative. For existing violations, block
   new ones first.
3. Test the observable behavior. Check that the test detects a real violation
   and survives an internal refactor.
4. Reserve written instructions for decisions that need human judgment.

## Prove the safeguard

Replay a real past mistake against the check. Run the same command locally and
in CI when available. Put approved exceptions on the affected line with a reason
and expiry date. When authorized to commit, keep each class of fixes separate.

In the agent instructions, list each active rule and what enforces it. Update
that table after corrections and drop obsolete rules. Report the evidence,
chosen safeguard and why a stronger option was impractical.
