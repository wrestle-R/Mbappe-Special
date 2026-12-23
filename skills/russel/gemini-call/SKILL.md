---
name: gemini-call
description: Review a website, mobile app or desktop app with Gemini when the user invokes "$gemini-call". A following number sets the round count.
---

# Gemini Call

Default to one round. Accept a positive whole number, as in `$gemini-call 2`.
Clarify invalid counts or an unclear target. Cover all reachable screens and
significant states unless the user narrows the scope.

One round includes review, authorized fixes and verification.

## Set up each round

1. Check available providers and options. Honor the requested reviewer account,
   model and supported reasoning settings. Otherwise choose an available Gemini
   model. If unavailable, report the blocker and ask before switching models.
2. Start a fresh design reviewer. Supply the target, approved design, roles,
   sizes, themes, devices, safe fixtures and evidence paths. The reviewer can
   create visual artifacts and recommendations only. Keep source read-only.
3. Keep implementation with the active implementer unless the user selects
   another model. Use a supported handoff and record actual participants. Cancel
   superseded tasks.

## Review the rendered interface

Use host-supported browser or device tools. Inspect actual screenshots, captured
directly or supplied by the implementer. Check menus, forms, loading and error
states, narrow layouts, keyboard access and text scaling. DOM or text output
alone cannot verify visual appearance.

Preserve originals. Annotate separate copies with finding IDs. Remove private
content. Keep each round's evidence separate and verify links, legibility and
the absence of unexpected source changes.

Update the requested report or `ui-ux-recommendations.md` in the run's artifact
directory. Preserve earlier decisions and open issues. For each finding include
priority, impact, evidence, proposed fix and acceptance check. List inspected,
blocked and inapplicable states.

## Verify and continue

Apply eligible fixes within the existing design. Wait for approval when
requested or before major navigation or layout changes. In review-only rounds,
leave source untouched. Publication needs separate permission.

Build or reload, test interactions and capture comparable evidence. Verify the
current UI even when nothing changed. Start the next round from the last
verified build and prior findings. An incomplete review or verification leaves
the round open.

Report completed rounds, participants, fixes, deferrals, screenshots, coverage
and blockers. Leave the verified preview open when supported.
