---
name: frontend-design
description: Design app screens, dashboards and UI components. Use for websites when the user explicitly chooses frontend-design.
license: Complete terms in LICENSE.txt
---

# Frontend Design

For Gavin's tactile React library, use `skeuomorphism-ui`.

Start with the audience and the task they came to complete. Use the product's
real content, vocabulary and existing design system. If the subject is unclear,
propose a concrete subject, audience and primary action for confirmation.

## 1. Plan the interface

- **Content.** Put the most characteristic part of the product first. A
  dashboard might open on the decision a user needs to make. A website might
  lead with a live demo, a photograph or a headline.
- **Color.** Name four to six core colors and their hex values. Explain the role
  of the accent and check contrast.
- **Type.** Pick one family or two clearly distinct families. Set a scale,
  weights, spacing and line heights. Aim for body lines under 80 characters.
  Give serif text extra leading.
- **Layout.** Sketch alternatives in plain text. Show the alignment, reading
  order and how the layout changes on a phone. Choose one focal point.

Compare the plan to the brief. If the same design would fit an unrelated product
unchanged, revise the choices that lack a reason and explain why. Keep explicit
user choices.

## 2. Build the interaction

Use the product's own visual vocabulary. Avoid defaulting to identical cards,
decorative gradients or a single highlighted word in every headline. Use numbers
only for real sequences. Give borders, labels and dividers a job.

Check for borrowed defaults. Cream, terracotta and a high-contrast serif need
a reason, as do near-black backgrounds with acid green or vermilion. Reconsider
hairline grids, rows of soft-shadow cards, spaced all-caps labels, metadata
separated by dots, monospace labels and arrows on every button.

Keep selector specificity predictable. Check that shared section and component
styles preserve the intended spacing. Use motion to show the effect of a user
action. If the page needs an entrance, focus it on one element and respect
reduced motion.

## 3. Write the interface

Use familiar nouns and sentence case. A settings page can say "Notifications"
even when the implementation uses webhooks. Name the result of each action. Pair
"Publish" with "Published" after success.

Explain what went wrong and how to recover. In an empty state, show the first
useful action. Remove filler, invented claims and labels that repeat the
heading.

## 4. Inspect the result

Check the rendered interface at desktop and mobile widths. Inspect screenshots
when available. Follow the main flow with the keyboard and check visible focus,
contrast, reduced motion and recovery from errors. Remove decoration that
competes with the user's task.
