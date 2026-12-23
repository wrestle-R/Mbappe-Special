---
name: tagged-release
description: Create, verify or recover a tagged release when the user asks to publish a version or repair an existing release.
---

# Tagged Release

For Android builds and device checks, also follow `mobile-development-rdp`.

Confirm publication authority before creating a tag or publishing. Record the
repository, target commit, tag, required checks, expected artifacts and any
existing run IDs. Protect signing material and existing tags.

## Publish and follow the run

The implementer owns publication, verification and repair. Follow the project's
release process. Check for an existing release or active run before starting
another attempt. Use host-supported events to wait.

If a separate waiter is requested or useful, check model and host support first.
Report unavailable choices. Give the waiter the exact run and a finite deadline.
Limit it to reading status and logs. It returns run links, artifact evidence,
terminal status and sanitized errors. A timeout leaves the release pending.

Keep parent-only PR watchers with the parent. Cancel obsolete delegates. The
waiter must never edit, retry, retag, merge, publish or change settings.

## Verify or recover

1. Check the run's final status and each required job yourself. Match the
   released artifacts to the intended tag and commit on the actual download
   channel.
2. Diagnose failures before retrying. Allow at most two automatic repairs within
   the approved scope unless the user sets another limit. Preserve existing tags
   and published releases.
3. Stop for missing access, external configuration or an unapproved decision.
   Report the release link, commit, run, verified artifacts and remaining gaps.
   Distinguish an actual handoff from a configuration check.
