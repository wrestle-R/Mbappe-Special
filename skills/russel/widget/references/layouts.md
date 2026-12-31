# Widget layouts

Treat grid sizes as test cases. Choose the layout from the available width
and height after launcher insets and padding. Two launchers can give the same
grid size different amounts of space.

## Resize one widget

For a full resize pass, check all 16 combinations below wherever supported.
This example uses one sleep widget. Keep the duration visible throughout.

| Columns × rows | What fits |
| --- | --- |
| 1×1 | Center last night's duration with its units. |
| 2×1, 3×1, 4×1 | Add the time range beside the duration when it fits. |
| 1×2, 1×3, 1×4 | Stack bedtime and wake time below the duration. |
| 2×2, 3×3, 4×4 | Group the duration and times. Add a weekly chart once its labels fit. |
| 3×2, 4×2, 4×3 | Place the summary beside the chart. |
| 2×3, 2×4, 3×4 | Place the chart below the summary. |

Shrink and grow the same placement one step at a time. Check just before
and after each layout change. Look for clipped units, crowded corners,
off-center icons and empty bands left by hidden fields. If the launcher
won't resize vertically, check the widget's declared minimums and resize
directions before changing the layout.

## Fit real content

- **Lists.** Reserve room for the header and actions. Show as many complete
  rows as fit without scrolling. Check whether all items fit before reserving
  space for an overflow count. A `+1` can displace the very row it represents.
- **Heatmaps.** Keep square cells, corner radii and gaps consistent with the
  app. Start with the current week and fit as many complete columns as the
  width allows. Split leftover space evenly between the edges. Keep each
  series in its assigned color.
- **Status.** Keep the item name, current state and primary control. Drop
  secondary readings and sync timestamps first. Keep an offline cue visible
  and disable controls that need a connection.

Use the same data and appearance for side-by-side screenshots. Check the
whole preview at normal scale, including its backdrop. For a light preview,
show a light widget on a light backdrop. Check the dark equivalent too.
