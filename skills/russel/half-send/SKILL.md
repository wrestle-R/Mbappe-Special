---
name: half-send
description: Complete approved work unattended when the user says "half-send" or asks you to keep working while they are away.
---

# Half Send

Resolve decisions that need the user before they leave. Keep intake read-only
until the user approves the execution brief. An existing go-ahead for that brief
is enough.

## Before the user leaves

1. Read project instructions, existing specs and tickets. Check
   `local-docs/half-send-preferences.md` and `local-docs/half-send-events.md`
   when present.
2. Identify the outcome, boundaries, acceptance checks, likely blockers and
   authorized side effects. Ask only about consequential gaps. Recommend answers
   through the host's question tool.
3. Finish and report any requested planning or skill selection first. Confirm
   what the approval covers.

## While the user is away

Work through tickets whose blockers are complete. Make reversible choices
independently. Follow the selected design direction and project checks. For
bugs, reproduce the symptom, diagnose the cause and rerun the original check
after the fix.

Verify each result and record progress. Use the project's private continuation
process for long runs. If none exists, consult the context continuity guide
from `eyes-of-render` when available.
Use event-driven waits and retire obsolete delegates and
watchers.

Preserve unrelated edits. Only commit verified milestones when authorized. Treat
installed skill updates, pushes, merges, publication, production changes and
external messages as separate permissions.

## Hand back the work

Resolve ordinary failures yourself. If access, missing evidence or an unapproved
decision prevents further progress, state the exact prerequisite. Report
completed work, decisions, checks, artifacts and remaining gaps.

Keep `/local-docs/` ignored. Record dated corrections in
`local-docs/half-send-events.md` and merge reusable lessons into
`local-docs/half-send-preferences.md`. Never stage or
upload private notes, transcripts or secrets.
