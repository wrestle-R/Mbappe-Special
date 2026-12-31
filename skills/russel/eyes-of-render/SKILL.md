---
name: eyes-of-render
description: Coordinate multi-screen feature builds or check UI consistency across screens, themes and devices in an app, website or widget.
---

# Eyes of Render

Use the existing brief and approved design. Keep small edits direct. Load
companion skills only for the decisions they cover. Follow the project's own
tools, writing conventions and repository-specific instructions.

## Choose the workflow

- **Feature planning.** Use `grilling` for consequential unknowns, `to-spec` for
  agreed decisions and `to-tickets` for a breakdown. Reuse existing answers and
  tracker settings. Ask numbered questions with recommendations. Keep planning
  read-only. Use `half-send` for approved unattended work.
- **Bugs.** Use `diagnosing-bugs` to reproduce the fault and verify the fix.
  Check the root cause, regression coverage and retry behavior where relevant.
- **Design.** Follow the user's selected lead. Otherwise use
  `design-taste-frontend` for marketing, product, company and portfolio sites or
  `frontend-design` for apps and dashboards. Use `skeuomorphism-ui` for Gavin's
  Skeuomorphism UI components and `mobile-development-rdp` for Android.
- **Code review.** When requested or required, use an independent read-only
  reviewer with the chosen model. Keep the coding model unchanged and report
  unsupported choices.

## Define the checks before editing

Translate broad requests into observable results. For "every page", inventory
the screens, roles, states, sizes and themes. For "same theme", preserve
approved tokens and behavior. For "more compact", remove excess space while
keeping text readable and targets usable.

For before-and-after evidence, capture a baseline with `proof-of-polish`. For
long or resumed work, read [context
continuity](references/context-continuity.md).

## Build and verify

1. Check imports and build paths before moving platform files. Apply the theme
   to controls, menus, dialogs, tooltips, focus and disabled states.
2. Check text and icon contrast, accessible action names, drag handles and
   status cues beyond color. Use native insets and controls. Keep charts and grids
   inside their containers during resizing.
3. Omit decorative arrows beside text links, including external-link icons (↗)
   and arrows that appear on hover. Keep underlines and visible keyboard focus.
   Keep arrows on directional controls such as Back and Next.
4. Reload the current build. Exercise affected journeys across relevant sizes,
   themes, loading, offline, error and long-text states. Verify native widgets
   on supported devices and service changes against the configured endpoint.
5. Reuse valid evidence. Rerun affected checks after changes, failures or
   uncertainty. Complete the requested review rounds and report gaps.

Keep access details local and real environment files ignored. Follow the
project's authorized secrets sync process and report failures without values.
Commit verified milestones only when authorized. Merges, deployments and
releases require their own approval.
