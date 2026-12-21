---
name: review-cycle
description: Orchestrate repeated independent review and implementation across four separate threads, with configurable models, round limits and score targets.
---

# Review cycle

Use this workflow when the user requests iterative improvement. Each role must run in a different thread, even when two roles use the same model. Never combine code and visual review in one conversation.

## Set the run

Reuse the current brief, project instructions and existing threads. Read linked threads before adopting their state. Ask only for unresolved choices that affect execution. Have the implementer maintain one shared run brief in the existing private task notes or agreed artifact location, with these settings:

| Setting | Meaning and default |
| --- | --- |
| Target | Repository/branch or artifact, scope, baseline, acceptance checks and allowed edits. |
| Project label | One short word identifying this project/run, distinct from unrelated open chats. Reuse the same label for all four roles, such as `Atlas`; use `AtlasDocs` if needed to distinguish another Atlas run. |
| Models | Choose a model, provider and supported reasoning settings for each role. Follow project preferences. Otherwise keep the current orchestrator and implementer and resolve both reviewer models before launch. |
| Stop | `rounds: N`, `score: target/scale`, or explicit `unbounded`. If omitted, use one round. |
| Limits | Optional maximum rounds, elapsed time or cost; stop at the first reached limit. Report a cost limit as unsupported if usage cannot be measured. |
| Rubric | Required dimensions, score aggregation and blocking severities. For scoring, agree these before starting. |
| Review mode | Blind scoring by default: give neutral criteria and anonymous inputs, excluding previous scores, target score, implementation history and preferred winner. Use contextual review when requested or needed for code contracts. |
| Handoff | Automatic in-scope fixes by default; honor review-only or approval-before-fixes requests. |

Accept natural-language settings; no config file or syntax is required. Reject nonpositive/fractional round counts and out-of-range scores. Clarify contradictory settings. A round cap with a score target means stop on success OR the cap, reporting which occurred. Fixed rounds continue to N even after a clean review unless the user adds an early-stop rule.

`unbounded` removes the round cap. It does not remove cancellation, access failures, host limits or authorization boundaries. Do not silently invent a cap or promise infinite execution. Default to pausing after two consecutive rounds without meaningful improvement; the user may change or disable this stagnation rule. Score-only runs use the same rule unless overridden.

## Assign four separate threads

Before creating or replacing a thread, check the run's saved thread IDs and search both active and snoozed threads, even when sidebar grouping is off. A snoozed Implementer still owns the work. Unsnooze and reuse that same thread. Never create another writer because the first disappeared from the sidebar.

If two threads already claim a role, reconcile their assignments and work in progress before sending more work. If ownership is unclear, pause that handoff and report the conflict. For T3, follow the [thread recovery steps](references/t3.md#recover-threads-before-launch) first.

Use these exact titles with the same short project label. Check open titles for collisions and choose a distinct label for a separate run. Keep model names and round numbers in the brief.

| Thread | Responsibility |
| --- | --- |
| `Orchestrator - <project>` | Own the scope, dispatch, decisions on findings, phase gates, stopping rules and user updates. Stay available for conversation. Leave edits, builds, tests and completion waits to the implementer. |
| `Implementer - <project>` | Be the sole writer. Analyze the current state before editing. Manage setup, processes, edits, checks, the shared brief and checkpoints. Dispatch both reviewers and return the exact snapshot, results, evidence and blockers to the orchestrator. |
| `Code Reviewer - <project>` | Review the actual diff, surrounding contracts and tests for correctness, regressions and missing coverage. Stay read-only. |
| `Visual Reviewer - <project>` | Judge only the rendered experience against the brief and references. Use screenshots, recordings and direct interactions. Never inspect source, diffs or implementation notes. Stay read-only. |

Record and verify four distinct thread IDs in the brief. Reuse the orchestrator and implementer across rounds. Keep one current thread per reviewer role. When a fresh review context is required, replace the previous thread for that role after it finishes. Keep completed reviews in history. Never substitute a model or claim a handoff that did not happen.

When sidebar grouping is enabled, keep all four threads visible in the project group in this exact top-to-bottom order. Each replacement takes its role's original position.

```text
Project
├── Orchestrator - Project
├── Implementer - Project
├── Code Reviewer - Project
└── Visual Reviewer - Project
```

Keep waiting roles in place, even between rounds. Leave them idle if snoozing would move them to the Snoozed section. Verify visibility and order on launch, replacement and resume. Leave the sidebar setting and unrelated threads alone.

The implementer runs the loop below and brings unresolved questions to the orchestrator. Check that the host supports separate threads and automatic continuation before launch. Report limitations instead of merging roles.

## Analyze the current state before editing

Have the implementer trace the affected flow end to end on the current revision. Reproduce the reported problem, inspect the relevant code, configuration and tests, and check previous attempts. Identify what already works, what must stay intact and which suspected causes still need evidence. Record a baseline the reviewers can compare against, including timings or resource use for performance work and captures of the actual interaction for visual work.

Summarize the findings, proposed changes and acceptance checks before the first edit. Honor a plan-only request. On later rounds, revisit what changed or remains uncertain. Record new user instructions in the brief and identify the first round they affect.

## Run and checkpoint

1. Freeze the current target identity and stop writes while testing/reviewing. If work is not yet implemented, have the implementer prepare and verify the first candidate. Preserve a usable baseline and unrelated user edits.
2. Review the same frozen snapshot in both threads. Give the code reviewer the diff, contracts and test evidence. Give the visual reviewer a separate, code-free brief with views matched by build settings, viewport and state. Conceal which is the baseline in blind reviews. Include motion evidence for transitions and check the full view at normal size as well as close-ups. For nonvisual work, the visual reviewer reports why visual checks do not apply. Missing required captures count as a coverage gap.
3. Collect both independent reports before discussion or edits. Each lists locations or evidence, severity, acceptance checks, gaps and requested scores. Then have the reviewers reconcile overlaps and disagreements using observable behavior only. Keep their original scores. Escalate unresolved issues to the orchestrator with both positions and a proposed check. Send accepted fixes to the implementer and record reasons for rejected or deferred findings.
4. The implementer fixes and verifies. After any edit, have both reviewers independently confirm the new snapshot once within the same round. Carry unresolved findings into the next round.
5. Count the round complete only when both reports and verification cover the same snapshot. Evaluate stopping conditions. A target score requires the agreed rubric, required coverage, passing acceptance checks and no disallowed blockers. Missing evidence or a stale score cannot pass.
6. Use focused checks for experiments and complete required coverage at milestones/final acceptance. For complex work, agree phase gates without imposing project-specific phases. Checkpoint completed rounds, snapshot, findings, scores, evidence, limits, thread/task references and exact next action. Continue from that state using event-driven completion, not polling or queued duplicate work.

For experiments, compare anonymous baseline and candidate inputs against the reference. Allow a tie and retain the best verified version on ties or losses. After two losses or ties on one hypothesis, change the approach.

A review-only round ends after both reports and available verification. A clean fixed-count round may make no edits; record that honestly. Failed launches, interrupted work and unavailable proof are incomplete rounds. On resume, inspect live task and source state before dispatching replacements.

## Stop and report

Stop on the configured condition, user cancellation, a blocker or exhausted limit. Cancel obsolete work and release only resources owned by this run. Preserve the best verified candidate; never reset unrelated edits to restore a baseline.

At each checkpoint, report what changed from the baseline, what remains open and what happens next. Show matched before-and-after evidence. Distinguish local detail gains from improvements to the whole experience. Compare scores only under the same rubric and check each required dimension when the target applies to all of them.

Finish with completed rounds, actual models, final snapshot, scores with their scale, resolved/open findings, verification, evidence and the stop reason. Distinguish target reached, round cap reached, stagnation and blocked execution. Commits, pushes, merges, deployment, release and external messages require their own authorization.
