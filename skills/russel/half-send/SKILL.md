---
name: half-send
description: Use when the user says half-send, asks for work while away, or approves implementation after planning.
---

# Half-send

## Settle intake
- Use this for work the user expects to continue while away. Do not start task-changing work until intake and execution scope are approved.
- Keep intake read-only. Read project instructions and `local-docs/half-send-preferences.md` and `local-docs/half-send-events.md` when present. Turn relevant past misses into questions or checks.
- Reuse settled decisions, specs and tickets; ask only material unresolved questions. Recommend defaults and use the host's question tool.
- Establish outcome, scope, acceptance checks, likely blockers and authorized side effects. Do not ask routine implementation questions.
- If the user requested skills or planning first, finish that phase and report its status before implementation.
- Confirm the execution brief and intake completion. An existing explicit go-ahead for that brief is enough; do not ask again.

## Execute
- Finish approved tickets whose blockers are complete. Verify each result and record progress before moving on.
- For features, reuse grilling/spec/tickets artifacts. For bugs, diagnose → reproduce → fix → prove.
- Respect the chosen design lead and use eyes-of-render when needed; follow the brief if a companion is unavailable.
- Make reversible decisions independently. Preserve unrelated work; do not infer permission for publication, merges, production changes or external messages.
- Follow project checks. Commit meaningful verified milestones only when authorized.
- For long/resumed work, keep an active-task checkpoint in private notes; use the project's existing continuation process, or eyes-of-render's context-continuity reference when available.
- Use supported event-driven waits, not polling loops; clean up obsolete delegates/watchers.

## Learn and finish
- Record corrections as concise dated lessons in half-send-events.md; merge reusable preferences into half-send-preferences.md. Preserve useful history without transcripts or secrets.
- Keep /local-docs/ ignored; never stage, upload or publish private notes.
- Resolve ordinary in-scope failures. If access, proof or an unapproved consequential choice blocks progress, stop safely with completed work, evidence and the exact missing prerequisite.
- Report outcome, decisions, verified checks, artifacts and remaining gaps.
- Skill edits target the repository copy; update installed copies and commit/push only when authorized.
