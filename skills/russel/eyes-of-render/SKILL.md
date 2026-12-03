---
name: eyes-of-render
description: Use for feature, app, website or widget work, UI consistency checks, or requests to wake the owner's InstaBox.
---

# Eyes of Render

## Route the work
- Keep small edits direct. For unresolved features, use grilling → to-spec → to-tickets → half-send; reuse settled answers and existing artifacts. Configure a tracker only when needed.
- Ask numbered MCQs with recommended answers only for unresolved consequential decisions.
- Keep planning-only work read-only. For bugs, use diagnosing-bugs and the relevant testing, root-cause or idempotency principle.
- Choose one design lead: design-taste-frontend for marketing, product and portfolio sites, or frontend-design for apps and dashboards. Follow the user's choice and established design. Use skeuomorphism-ui for Gavin's components and mobile-development-rdp for Android work.
- Load companion instructions only when needed. Use project-specific recipes only in their matching repository.
- Use russelore for authored text, unslop for explanations, readme-rdp for READMEs and rdp-commit for commit names.
- For requested or required code reviews, start a fresh read-only T3 delegate_task with role review and gpt-6-luna on the current enabled Codex provider. Keep the coding model and report if Luna is unavailable.

## Interpret the brief
- "Everything works", "properly", "100%": define observable checks, exercise affected journeys and report gaps.
- "Each and every page": inventory relevant screens, themes, sizes, roles and states; respect full-target scope.
- "Same theme", "consistent theme": preserve approved tokens and component behavior.
- "More compact vertically": remove wasted height without shrinking readable text or usable targets.
- "Before and after", "show me the differences": use proof-of-polish and capture a baseline when still possible.

## Build and verify
- Theme changed controls, menus, dialogs, disabled/focus states and tooltips; check real text/icon contrast and non-color status cues.
- Give icon actions accessible names; keep drag handles usable. Use real native insets and translate web tokens to native controls.
- Check affected sizes, themes and relevant loading/error/offline/long-text states. Reload the current build; verify native widgets on actual supported devices.
- Keep heatmap cells, gaps and container bounds consistent during resizing.
- Reuse valid evidence; rerun checks for new changes, failures or uncertainty. Respect requested review rounds, then stop when agreed checks pass.
- For long/resumed work or large results, read [context continuity](references/context-continuity.md).
- Organize platform folders only when needed; check imports/build paths before moving code.

## Verified milestones
- When authorized, commit coherent, verified checkpoints that are easy to review and roll back. Avoid artificial counts and unrelated cleanup.
- Commit approval does not authorize merging, deployment or release; use tagged-release for authorized publication.
- Keep real environment files ignored; sync authorized edits through Varte to the confirmed destination and report success or blockers without values.
- For requested InstaBox work, use its skill/configured CLI and verify service reachability. Private access configuration stays local.
