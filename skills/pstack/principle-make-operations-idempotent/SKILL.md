---
name: principle-make-operations-idempotent
description: Design safe retries for sync jobs, installers, queues and other operations that can repeat or resume after a crash.
---

# Make Operations Idempotent

A second run should reach the same intended state without repeating an external
effect. Check what exists before each step and apply only the missing change.

## Plan for interruption

- Write complete files to a temporary path before renaming them into place.
  Compare contents when timestamps cannot establish identity.
- Give each logical operation a stable identity. If a request may have succeeded
  before a timeout, reconcile its result before sending another.
- Make stale locks, claimed jobs and partial records distinguishable from live
  work. Require evidence of ownership before reclaiming them.

## Verify recovery

Run the operation twice. Then interrupt it at each point where state changes and
resume. Check the final state and count external effects. If a restart
duplicates an effect or depends on manual cleanup, fix that step and repeat the
check.
