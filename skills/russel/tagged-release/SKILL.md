---
name: tagged-release
description: Use when asked to create a tagged release or publish a version.
---

# Tagged Release

- Require release authorization; record repository, target SHA, tag, run IDs, required checks and expected artifacts. Preserve signing material and existing tags.
- The active implementer owns publication, verification and repairs. Use a separate read-only waiter only when requested or useful and supported by the host.
- Honor chosen implementer/waiter models; discover actual capabilities and report unavailable choices. Markdown cannot perform a model handoff.
- Give any waiter the exact run and a finite deadline. Allow status/log reads only: no edits, retries, retags, merges, publication or settings changes.
- Use host-supported event-driven waits and completion delivery, not polling loops. Parent-only PR watchers remain with the parent; cancel obsolete delegates.
- Return terminal status, run links, artifact evidence and sanitized failure excerpts to the implementer. Timeout is incomplete.
- The implementer independently verifies artifact identity and terminal status. A pushed tag or delegate report alone is not a successful release.
- Diagnose failures and retry only within authorization, at most two automatic repairs unless the user sets another limit.
- Never overwrite published tags or duplicate releases to hide failure. Stop for missing access, external configuration or consequential unapproved decisions.
- Report release link, commit, artifact checks and gaps; distinguish skill validation from a successful live handoff.
