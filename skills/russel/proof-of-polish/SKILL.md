---
name: proof-of-polish
description: Use when asked for a before-and-after report of completed changes, with comparable screenshots and verification shown in T3.
---

# Proof of Polish

## Gather evidence
- Capture the baseline before editing when requested early; compare the same screen, state, theme, viewport/device and fixture on the changed build.
- Use genuine existing evidence or an isolated baseline after completed work. Never reset user edits, deploy to recreate evidence or fabricate screenshots.
- Preserve originals and annotate copies. Follow host browser/device rules and remove private content before handoff.
- Record revisions, meaningful changes, exact checks/results and gaps. Separate build, installation and exercised behavior.
- Source-only changes use real diffs; missing screenshots are explicitly unavailable. Documentation changes need no manufactured images.

## Prepare the report
- Keep the coding model unchanged; discover actual providers/options.
- Prefer gpt-6-luna with reasoningEffort high on the current enabled Codex provider. Alternative: gemini-4-hydrogen on Moiz, or that choice first when requested.
- Report model/account failures and use only the other permitted author. Cancel replaced tasks; if neither works, preserve evidence and report the blocker.
- Use one report-only general delegate: no source edits, new tests or child delegates. Follow completion instructions without polling.
- Treat Luna as the smaller report-writing model: give an explicit brief with scope, audience, format/length, actual evidence paths, before/after states, verified facts and known gaps.
- Require source/image inspection for claims; distinguish parent-provided evidence from independently checked facts. A summary, filename or successful build is not visual proof.
- Verify the executed model, Luna's high setting, evidence links and factual claims. Name the actual author/account/reasoning. This does not replace required code review.

## Save and show
- Include meaningful before/after differences, comparable evidence, verification tied to the build/revision, remaining gaps and "Prepared by".
- Save Markdown to the agreed location or ignored local-docs/; outside Git use durable task artifacts. Keep reports private unless publication is authorized.
- Show the complete saved report as rendered Markdown in T3 using send_to_user or the final reply. Include absolute local evidence links and a report-file link.
- Respect send_to_user's current 4,000-character limit unless the host says otherwise; split at paragraph boundaries into numbered parts, preserve markup and confirm every delivery. Do not ask for continuation.
- File links, stdout, fenced Markdown and screenshots of a report do not replace in-chat delivery.
