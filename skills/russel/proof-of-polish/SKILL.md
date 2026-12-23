---
name: proof-of-polish
description: Prepare a before-and-after evidence report with matched screenshots, diffs and verification results when the user wants a record of changes.
---

# Proof of Polish

Capture the baseline before editing when possible. If work is complete, use
genuine earlier evidence or an isolated baseline. Never reset user changes,
deploy to recreate evidence or invent screenshots.

## Match the evidence

Compare the same screen, state, theme, viewport or device and fixture. Follow
host capture rules. Preserve unmodified originals privately. Annotate copies
and remove sensitive content from the handoff.

Record both revisions and the checks performed on each build. Separate
compilation, installation and exercised behavior. For source or documentation
changes, use actual diffs. Mark unavailable visual evidence explicitly.

## Write the report

Keep code review separate from reporting. A passing build or filename alone
cannot confirm how a screen looks.

Write it yourself unless the user or project requires a separate author. For a
handoff, verify the requested model is available and keep the coding model
unchanged. Report unavailable choices.

Give the author the scope, audience, length, evidence paths, revisions, verified
facts and gaps. Limit the task to reporting. Exclude source edits, new tests and
further delegation.

Inspect the actual images or source behind each claim and verify the links.
Identify supplied evidence and independent checks. Include the meaningful
differences, matched evidence, verification, gaps and a "Prepared by" line
naming any separate author and model.

## Deliver the report

Save Markdown at the agreed location or in ignored `local-docs/`. Outside Git,
use the host's artifact directory. Keep the report private unless publication is
authorized.

Show the complete rendered report in chat with absolute local links to evidence
and the saved file. A link, screenshot or code block alone is insufficient.
For delivery limits, split at paragraph boundaries into
numbered parts and confirm every part was delivered. Preserve formatting and
send all parts without waiting for a continuation request.
