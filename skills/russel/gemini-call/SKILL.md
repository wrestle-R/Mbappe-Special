---
name: gemini-call
description: Use when the user says gemini-call or invokes $gemini-call to review a website, mobile app, desktop app, or other specified UI.
---

# Gemini Call

## Resolve the run
- Trigger on gemini-call or $gemini-call. A following positive integer sets sequential rounds; default one. Ask about invalid counts.
- One round is review → authorized implementation → verification. Default to all reachable target pages/screens and significant states; honor requested exclusions, roles, themes, sizes and devices.
- Use the clear active target; ask only about material ambiguity or missing prerequisites.
- Default to implementing eligible findings within the existing design. Respect "review only" and "approve first"; ask before major navigation or layout redesigns.

## Delegate
- Discover supported providers/options under the host's call rules; do not assume stored provider IDs.
- Honor the requested reviewer model/account; otherwise use an available Gemini model. If none is available, report the blocker and ask before choosing another model.
- Use a fresh design delegate each round with explicit model/account and requested supported reasoning. Record actual authorship and any fallback; cancel replaced tasks.
- Keep reviewers source-read-only. Supply scope, target access, approved design, safe fixtures, evidence paths and required output.
- Reviewers return recommendations and visual artifacts only. The active implementer owns implementation and verification unless the user selects another model; use supported delegation or handoff. Report unavailable models rather than claiming success.
- If the reviewer or implementer cannot finish, preserve evidence and report the blocker; do not claim a completed round.

## Review and verify
- Follow current host browser/device rules. Capture actual screenshots directly or have the implementer supply them; DOM/text alone does not prove visual coverage.
- Inventory inspected, blocked and inapplicable screens/states. Include relevant menus, forms, loading/errors, themes, narrow layouts, keyboard/text-scale and accessibility behavior.
- Preserve originals; annotate separate copies with matching finding IDs. Add sketches only when useful. Remove private content.
- Update the requested report or use `ui-ux-recommendations.md` in the run's artifact directory. Keep prior decisions and open findings. Include prioritized problems, impact, proposed changes, acceptance checks, evidence links, coverage and gaps.
- Keep round-specific evidence separate. Verify links, legibility and unexpected source changes before implementation.
- The implementer applies approved findings, builds/reloads, tests interactions and captures comparable after evidence. Preserve data and unrelated edits; publication needs authorization.
- Start each next round from the latest verified target and prior findings. Review-only rounds do not edit; a no-change round verifies the current UI.
- Report completed rounds, implemented/deferred findings, screenshots, coverage and blockers. Leave the verified preview open when supported.
