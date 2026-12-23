---
name: skeuomorphism-ui
description: Use Gavin's Skeuomorphism UI library when the user wants tactile React components, raised buttons or recessed fields.
---

# Skeuomorphism UI

Check whether the request is to use an existing component, create a separate
addition or maintain the skill. Inspect the current source and APIs first.

## Use an existing component

1. Read the [component contracts](references/components.md) and select only what
   the interface needs.
2. Check the framework, `components.json` aliases, package runner, CSS support
   and local customizations. Verify each public item at
   `https://skeuomorphismui.vercel.app/r/<item>.json`. Verify the separate
   source of modified or fork-only items.
3. Review the source before overwriting anything. The CLI copies React and CSS
   into the host project. It requires no library package, mandatory provider,
   global reset or Tailwind setup.

Use a Next.js client boundary for state and events. Connect persistence,
navigation, forms, media and sound to the host app. Demo data cannot handle real
submissions.

## Add a component

Read the [material guide](references/material-language.md), [contribution
rules](references/contributing.md) and closest original component. Create
separate files. Preserve Gavin's originals, catalog, styles and site shell
unless integration is explicitly authorized.

Import local CSS and base tokens. Use `sk-*` and `data-sk-root`. Check
semantics, keyboard use, focus, disabled states, both themes and narrow layouts.

Report source, build, registry, consumer, browser and accessibility checks
separately. A build alone cannot establish accessibility or publication.
