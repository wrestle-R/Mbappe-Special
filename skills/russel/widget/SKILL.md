---
name: widget
description: Design, build, fix or review home screen widgets and their previews, including Android launcher resizing, per-widget settings, tap actions and background refresh.
---

# Widget

Start with what someone should see or do without opening the app. Compare the
existing widget with the app and any supplied screenshots. For a resize bug,
reproduce the failing size and preserve the approved design. Use
`eyes-of-render` for a wider UI pass.

## Design for the space

- **One widget per job.** Keep sizes and styles under one picker entry. Vary
  the layout as well as the color. A count, a progress ring and a weekly
  chart can each show the same goal.
- **Resizing.** Let width and height change independently. Keep the main value
  or action. Stack details in tall layouts, move them alongside in wide ones
  and hide optional fields first. Use the [layout examples](references/layouts.md)
  to check all 16 shapes from 1×1 to 4×4 where supported.
- **Spacing.** Balance the padding on all four sides. Center compact content,
  align rows and keep gaps even. Cut filler while keeping text readable and
  tap targets comfortable.
- **Appearance.** Match the app's typography, icons and item colors. If the
  palette is open, use neutral light and dark surfaces with restrained
  accents. Apply opacity to the background alone. Check contrast on wallpaper.

## Make each copy work on its own

- For in-app setup, put **Add widget** on the relevant feature's dashboard.
  Preview the selected content, style and theme as the user adjusts the
  background opacity slider. Keep advanced options collapsed.
- Save settings per placement. Support long-press configuration where
  available. Edit the same copy without pinning another. Cancel preserves
  the previous settings.
- Run quick actions in place and show the result. Keep navigation separate.
  For a task list, the checkbox completes a task with Undo, the row opens
  details and Add opens a compact editor. Omit buttons in read-only views.
- Refresh affected copies when data changes, even with the app closed. Prefer
  events over frequent polling. Distinguish stale or unavailable data from
  zero. Respect the app's privacy settings on shared screens.

## Verify on the home screen

1. For Android, use `mobile-development-rdp` when available. Pin two copies
   with different settings. Edit one, cancel an edit and check both again.
2. Resize horizontally and vertically. Compare screenshots of the picker,
   preview and pinned widget at affected sizes in both themes. Check large
   text, long labels and accessible names for icon buttons.
3. Exercise each tap, a background update, offline recovery and removal of a
   selected item. Check that failures are visible and retries apply each
   action only once.

Report which sizes and behaviors you verified on the launcher, which you
checked only in previews and any gaps.
