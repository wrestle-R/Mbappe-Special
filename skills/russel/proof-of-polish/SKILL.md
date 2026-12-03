---
name: proof-of-polish
description: Use when asked for a before-and-after report of completed changes, with comparable screenshots and verification shown in T3.
---

# Proof of Polish

Prepare an evidence-based Markdown report of meaningful changes and show the complete report directly in T3. Report preparation does not authorize new implementation, publication or extra review rounds.

## Preserve the evidence

If the report is requested before implementation, capture the relevant baseline before editing. Record the route or screen, user journey, build or source revision, device or viewport, theme and important fixture state. Capture the corresponding after state from the changed build with those conditions matched. Explain material differences in live data instead of presenting them as design changes.

Use the host's current browser and device tools and ownership rules. Capture only the relevant scope and remove private data before sharing evidence with a report author. Preserve original screenshots; put annotations on separate copies. Never invent, generate or retouch an image to represent an observed before or after state.

If work already happened, use genuine existing captures or an isolated reproducible baseline when practical. Do not reset the active checkout, overwrite user edits or perform a deployment just to recreate a before image. If a baseline or after capture is unavailable, state that. A source diff can support a code or documentation comparison but cannot stand in for visual evidence. Documentation-only changes do not need manufactured screenshots.

Collect the affected user journeys, meaningful differences, exact verification performed, outcomes and remaining gaps. Distinguish build success, installation success and exercised behavior. Mark evidence as checked, failed or unverified with a concrete reason. Keep captured private content and machine-specific access details out of the report and delegate brief.

## Select the report author

Use T3's orchestrator_capabilities according to its per-thread call rules. Resolve current provider, model and reasoning options rather than assuming stored provider IDs. Keep the main coding model unchanged. The permitted report authors are:

1. GPT-6 Luna, model gpt-6-luna, with reasoningEffort set to high on the current enabled Codex provider.
2. Gemini 4 Hydrogen, model gemini-4-hydrogen, on the enabled account whose display name is Moiz. Honor a requested supported reasoning option.

Prefer Luna high unless the user chooses Hydrogen on Moiz. If the selected author cannot run or finish because of an account or model failure, report the failure and use the other permitted author when available. Do not silently change reasoning level, account or model outside this pair. Stop an active replaced task before starting another. If neither author is available, preserve the evidence and report the blocker; do not attribute a main-agent draft to either author.

Launch one dedicated delegate_task with role general for report preparation. Keep source files read-only. Give it a self-contained brief with the approved scope, actual evidence paths, before/after revisions, verification results, known gaps and required output. Ask it to return the complete report text without editing files, running new tests or creating delegates. A report author is not a substitute for a separately required code reviewer.

### Prompt Luna explicitly

Treat Luna as the smaller report-writing model in this workflow. Give it a precise, self-contained prompt rather than relying on inferred intent or shared conversation history. Include:

- The exact task, audience, scope and expected report length or format.
- The before and after revisions, relevant file paths and comparable screenshot paths, with the states they represent.
- The checks actually performed, their results, verified facts and known gaps. Separate parent-provided evidence from anything the author independently checks.
- The required sections, evidence links, authorship line and full Markdown output. Ask it to read the supplied source evidence and inspect actual images before making claims about them.
- Its report-only role, the source files it must leave unchanged, and the instruction to state missing or unreadable evidence instead of guessing.

Curate a concise evidence packet when the context is large. Do not assume a filename, summary or successful build proves the observed UI or user journey. Check the returned report against the supplied evidence before showing it.

Confirm the returned task actually used the selected model and high reasoning for Luna. Record the actual author, provider display name and reasoning level in the report. Do not treat a returned path or authorship claim alone as proof. Follow the task's completion instructions rather than polling it.

## Write a readable report

Scale the length to the changes. Include:

- The outcome and what changed for the user, grouped by meaningful change or journey.
- Before and after evidence with captions that identify the compared screen and state. Link or embed actual screenshots when applicable. For source-only changes, show concrete old and new behavior or wording and identify the baseline revision.
- The checks performed, their outcomes and the exact build or revision they cover.
- Remaining defects, missing evidence and unverified scope without a claim of universal correctness.
- A "Prepared by" line naming the actual permitted author and reasoning level.

Avoid padding the report with every modified file or repeating identical screenshots. Investigate unsupported claims or unresolved evidence references before presenting it. Do not claim a visual inspection when the author could not view the captures.

## Save and show it in T3

Save the returned Markdown in the task's agreed report location. Otherwise use a descriptive file under the current repository's ignored local-docs/ directory, ensuring /local-docs/ is ignored before writing there. Outside a repository use the task's durable artifact directory. Keep reports and private evidence out of Git unless the user explicitly authorizes including them.

Always show the complete saved report as rendered Markdown directly in the current T3 conversation, with clickable absolute file paths for local evidence. Use send_to_user with the report text when available; otherwise include it in the final reply. A file link, tool stdout, screenshot of the report or fenced Markdown source does not fulfill in-chat delivery. Split a long report into consecutive clearly numbered messages if necessary and deliver all parts without asking the user to request continuation. Keep the saved file and displayed report consistent, and link the Markdown file so the user can reopen it.

For send_to_user, keep each message within its current 4,000-character limit, including part labels and links, unless the host reports a different limit. Split at paragraph boundaries, keep image/link markup intact, and check that every part was accepted before reporting in-chat delivery as complete.
