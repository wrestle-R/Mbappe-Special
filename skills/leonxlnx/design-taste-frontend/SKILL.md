---
name: design-taste-frontend
description: Use Taste for marketing, product, company and portfolio sites unless the user selects frontend-design. Use frontend-design for app screens and dashboards.
hooks:
  Stop:
  - hooks:
    - type: command
      command: >-
        if [ -n "${CLAUDE_SKILL_DIR:-}" ]; then
          f="$CLAUDE_SKILL_DIR/scripts/gate.mjs";
          if [ -f "$f" ]; then exec node "$f" --hook claude; fi;
        elif [ -n "${CLAUDE_PLUGIN_ROOT:-}" ]; then
          for f in "$CLAUDE_PLUGIN_ROOT/scripts/gate.mjs" "$CLAUDE_PLUGIN_ROOT/skills/taste-skill/scripts/gate.mjs"; do
            if [ -f "$f" ]; then exec node "$f" --hook claude; fi;
          done;
        fi;
        echo "tasteskill gate: gate.mjs unavailable in the loaded skill or plugin; stop allowed" >&2;
        exit 0
      timeout: 600
---

# Design Taste Frontend

Show what the business offers, who it serves and what visitors can do. Use the
supplied facts, product screens and photographs. For missing photos, follow the
stand-in instructions in the build guide. Follow the existing stack or
start a static page from `assets/starter.html`.

The kit requires Node 22+ and Chrome, Edge or Chromium. FFmpeg is optional. Use
an absolute `CHROME_PATH` override, or `CHROME` for effects. In commands,
`<skill>` is this directory.

## 1. Classify the site

Write the kind on the first line of the plan. Use the page type for both `<html
data-type>` and the `page-type` meta tag. Set the `site-kind` meta tag
separately. For a place, also set `<meta name="page-kind" content="place">`.

| Brief | Page type | Site kind | CLI kind |
| --- | --- | --- | --- |
| Apps, SaaS and developer tools | software | software | software |
| Game launch | software | gaming | gaming |
| Hardware or technical device | product | tech | tech |
| Other physical goods | product | other | product |
| Clients hire a person or team | service | other | service |
| Customers visit a location | place | other | place |

A bakery with an online shop is a place. A business selling goods only by
delivery is a product site. Use the CLI kind with `--page` and the page type for
hero selection.

## 2. Plan the page

Read the matching [page plan and asset table](references/page-plans.md). Before
the first page, read [copy rules](references/copy.md),
[voice](references/copy-voice.md), [system](references/system.md),
[layout](references/layout-v4.md) and [sections](references/sections.md).

Record the main action, available assets and known facts. Start the [finish
gate](references/gate.md) before building. Follow the [build
commands](references/build.md) for copy, layout selection, tokens, motion and
markup. Record the chosen palette, type, hero and effects on line two of the
plan. Give each section one idea and a visual.

## House rules

1. Put license credits in one footer line. Leave captions off visuals.
2. Verify every visual renders at 1440, 1024, 768 and 390 pixels.
3. Give the hero the first screen. At 1440 by 900, each later section fills one
   or two screens. Live `photo-chapters` can use three or four.
4. Align content to shared left and right edges.
5. Keep the kit's hover, press and focus behavior. Use `data-enter` once on the hero.
   Use one moment selected by the kit, or two on long pages. Loop cards for 2.5 to 4
   seconds and restart them on hover. Avoid tilt, carousels and timed tabs.
6. Use real, distinct photographs where they fit. Identify stand-ins in the
   report. Never invent reviews, customer names, quotes or figures.
7. Use authentic full-color icons and the permitted diagram presets. Never
   redraw a real logo.
8. Reserve shaders, animated scenes and technical effects for software, gaming
   and hardware. For other sites use photographs, flat colors and type. Only use
   a product render when requested. Avoid violet and lavender except in
   authentic third-party logos.
9. Show only street and district, or district alone. Omit house numbers,
   postcodes, coordinates, registration and VAT numbers. Use `.example` contacts
   and avoid real-format phone numbers.

## 3. Verify the build

Use the [verification commands](references/build.md) and [visual
checklist](references/checks.md). Rebuild before each pass. Run one foreground
check at a time with a dedicated profile and a ten-minute timeout. Inspect the
actual captures, including tablet and phone widths. Keep the kit and its checks
intact.

Fix failures and rerun for up to three rounds. Follow the gate instructions for
setup errors, waivers and user-requested stops. Report the exact gate status
first. List open failures, waived checks and reasons, unverified states,
assumptions, asset replacements and remaining client inputs.
