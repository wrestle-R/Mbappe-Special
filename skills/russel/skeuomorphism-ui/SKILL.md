---
name: skeuomorphism-ui
description: Use for Gavin’s Skeuomorphism UI library, skeuomorphic React interfaces, raised keys, recessed fields
  or matching tactile components.
---

# Skeuomorphism UI

- Identify consumption, a separate component addition or skill maintenance. Inspect current source; user instructions and actual APIs win.
- For existing items, read [component contracts](references/components.md); select the smallest useful set, not the entire registry.
- Check components.json aliases, framework, CSS support, package runner and existing customizations before installing.
- Verify the public item's origin at https://skeuomorphismui.vercel.app/r/<item>.json; changed/fork-only items need their own verified origin.
- The CLI copies host-owned React/CSS source: review before overwriting. No npm library, mandatory provider, global reset or Tailwind requirement.
- Use client boundaries for Next.js state/events. The host owns persistence, navigation, submissions, data, media and sound; demos are not backends.
- For additions, read [materials](references/material-language.md), closest original source and [contribution boundaries](references/contributing.md).
- Keep Gavin's originals, styles, catalog and site shell unchanged unless integration is explicitly authorized; create separate files.
- Import local CSS/base tokens; use sk-* and data-sk-root. Preserve semantics, keyboard/focus/disabled behavior, light/dark and narrow layouts.
- Report actual source/build/registry/consumer/browser/accessibility checks separately. Do not imply publication or proven accessibility from a build.
