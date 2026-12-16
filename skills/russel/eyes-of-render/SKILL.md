---
name: eyes-of-render
description: Use for feature, app, website or widget work, UI consistency checks.
---

# Eyes of Render

## Route the work
- Keep small edits direct. For unresolved features, use grilling → to-spec → to-tickets → half-send; reuse settled answers and existing artifacts. Configure a tracker only when needed.
- Ask numbered MCQs with recommended answers only for unresolved consequential decisions.
- Keep planning-only work read-only. For bugs, use diagnosing-bugs and the relevant testing, root-cause or idempotency principle.
- Choose one design lead: design-taste-frontend for marketing, product and portfolio sites, or frontend-design for apps and dashboards. Follow the user's choice and established design. Use skeuomorphism-ui for Gavin's components and mobile-development-rdp for Android work.
- Load companion instructions only when needed. Use project-specific recipes only in their matching repository.
- Follow project voice and documentation conventions; use available companion writing skills when they fit.
- For requested or required code reviews, use an independent read-only reviewer with the user's chosen model and supported host delegation. Keep the coding model unchanged; report unavailable choices rather than substituting.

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
- Keep real environment files ignored; follow the project's configured secrets-sync process for authorized edits and report blockers without values.
- For requested service work, use the project's configured tooling and verify reachability. Private access configuration stays local.
