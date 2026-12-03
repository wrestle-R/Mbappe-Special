---
name: tagged-release
description: Use when asked to create a tagged release or publish a version.
---

# Tagged Release

- Require release authorization; record repository, target SHA, tag, run IDs, required checks and expected artifacts. Preserve signing material and existing tags.
- Sol owns implementation, publication, verification and repairs; Luna owns passive waiting. Markdown cannot perform a model handoff.
- Discover actual model IDs/capabilities. Report unavailable Luna or unsupported automatic return-to-Sol instead of substituting or promising success.
- Start one Luna delegate for the exact run with a finite deadline. Allow status/log reads only: no edits, retries, retags, merges, publication or settings changes.
- Use host-supported event-driven waits and completion delivery, not polling loops. Parent-only PR watchers remain with the parent; cancel obsolete delegates.
- Return terminal status, run links, artifact evidence and sanitized failure excerpts to Sol. Timeout is incomplete.
- Sol independently verifies artifact identity and terminal status. A pushed tag or delegate report alone is not a successful release.
- Diagnose failures and retry only within authorization, at most two automatic repairs unless the user sets another limit.
- Never overwrite published tags or duplicate releases to hide failure. Stop for missing access, external configuration or consequential unapproved decisions.
- Report release link, commit, artifact checks and gaps; distinguish skill validation from a successful live handoff.
