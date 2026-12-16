---
name: review-cycle
description: Orchestrate repeated independent review and implementation across three role threads, with configurable models, round limits and score targets.
---

# Review cycle

Run a three-role loop: an orchestrator coordinates, an implementer changes and verifies the target, and an independent reviewer evaluates it without editing. Use for requested iterative improvement, not every ordinary code change. This skill describes a workflow; it does not install a background service.

## Set the run

Reuse the current brief, project instructions and existing threads. Read linked threads before adopting their state. Ask only for unresolved choices that affect execution. Have the worker maintain one shared run brief in the existing private task notes or agreed artifact location, with these settings:

| Setting | Meaning and default |
| --- | --- |
| Target | Repository/branch or artifact, scope, baseline, acceptance checks and allowed edits. |
| Project label | One short word identifying this project/run, distinct from unrelated open chats. Reuse the same label for all three roles, such as `Spotify`; use `SpotifyFace` if needed to distinguish another Spotify run. |
| Models | Independent orchestrator, implementer and reviewer choices, including provider and supported reasoning settings. Inherit project preferences; otherwise keep the current orchestrator/implementer and resolve an available reviewer before launch. |
| Stop | `rounds: N`, `score: target/scale`, or explicit `unbounded`. If omitted, use one round. |
| Limits | Optional maximum rounds, elapsed time or cost; stop at the first reached limit. Report a cost limit as unsupported if usage cannot be measured. |
| Rubric | Required dimensions, score aggregation and blocking severities. For scoring, agree these before starting. |
| Review mode | Blind scoring by default: give neutral criteria and anonymous inputs, excluding previous scores, target score, implementation history and preferred winner. Use contextual review when requested or needed for code contracts. |
| Handoff | Automatic in-scope fixes by default; honor review-only or approval-before-fixes requests. |

Accept natural-language settings; no config file or syntax is required. Reject nonpositive/fractional round counts and out-of-range scores. Clarify contradictory settings. A round cap with a score target means stop on success OR the cap, reporting which occurred. Fixed rounds continue to N even after a clean review unless the user adds an early-stop rule.

`unbounded` removes the round cap. It does not remove cancellation, access failures, host limits or authorization boundaries. Do not silently invent a cap or promise infinite execution. Default to pausing after two consecutive rounds without meaningful improvement; the user may change or disable this stagnation rule. Score-only runs use the same rule unless overridden.

## Assign three roles

Name the threads `Orchestrator - <project>`, `Implementer - <project>` and `Reviewer - <project>`. Use the shared project label, not model names or task descriptions. Check open thread titles for collisions when the host supports it; reuse this run's existing threads and choose a distinct label for a separate run. Keep the label through handoffs and fresh review tasks; record round numbers in the shared brief rather than changing the title.

- Orchestrator: owns the brief, dispatch, evidence checks, finding decisions, stop evaluation and user updates. It stays available for conversation: dispatch, return control and handle completion events. It does not edit files, run builds/tests or hold blocking waits. Worker questions go here first; ask the user only when context cannot resolve them.
- Implementer: standalone execution thread and sole source writer; owns setup, processes, shared brief and checkpoints. It dispatches the read-only reviewer and reports results and blockers to the orchestrator. Receives accepted findings and acceptance checks; returns the exact revision or working-tree snapshot, changes, checks/results and evidence paths.
- Reviewer: read-only. Receives the target snapshot, agreed rubric, scope and original evidence. Returns actionable findings with location/evidence, severity, acceptance check, coverage gaps and scores when requested.

Keep three active role threads, not three new threads per round. Reuse the implementation thread. Use a fresh review task each round when the host or project requires independent review context; retire the previous one first. The worker may dispatch the reviewer; no additional workers unless separately requested. Honor any existing model-specific review policy. Never silently substitute a model or claim a handoff that did not happen.

The worker owns the loop below; the orchestrator decides phase gates and communicates outcomes. Use supported host thread/delegation and completion tools. If the host cannot support the chosen roles or automatic continuation, report that limitation before launch. For T3, read [host mapping](references/t3.md).

## Run and checkpoint

1. Freeze the current target identity and stop writes while testing/reviewing. If work is not yet implemented, have the implementer prepare and verify the first candidate. Preserve a usable baseline and unrelated user edits.
2. Review that candidate independently. For UI work, inspect actual captures and interactions with matched states, viewports and builds. For experiments, compare anonymous baseline/candidate inputs against the reference; allow a tie and retain the best verified version on ties or losses. After two losses/ties on one hypothesis, change the approach instead of repeating the same tweak. Code review uses the actual diff and surrounding contracts.
3. Check findings against evidence. Send accepted in-scope findings to the implementer; record rejected or deferred findings with reasons. Ask only for choices that change scope or require authorization.
4. The implementer fixes and verifies. If it edits after the review, obtain a fresh independent review of the resulting snapshot before closing the round. This confirmation belongs to the same round; unresolved findings carry into the next round. Do not spin through repeated repair/review attempts inside one round.
5. Count the round complete only when the reviewed snapshot and verification refer to the same target. Evaluate stopping conditions. A target score requires the agreed rubric, required coverage, passing acceptance checks and no disallowed blockers. Missing evidence or a stale score cannot pass.
6. Use focused checks for experiments and complete required coverage at milestones/final acceptance. For complex work, agree phase gates without imposing project-specific phases. Checkpoint completed rounds, snapshot, findings, scores, evidence, limits, thread/task references and exact next action. Continue from that state using event-driven completion, not polling or queued duplicate work.

A review-only round ends after review and available verification. A clean fixed-count round may make no edits; record that honestly. Failed launches, interrupted work and unavailable proof are incomplete rounds. On resume, inspect live task and source state before dispatching replacements.

## Stop and report

Stop on the configured condition, user cancellation, a blocker or exhausted limit. Cancel obsolete work and release only resources owned by this run. Preserve the best verified candidate; never reset unrelated edits to restore a baseline.

Report completed rounds, actual models, final snapshot, scores with their scale, resolved/open findings, verification, evidence and the stop reason. Distinguish target reached, round cap reached, stagnation and blocked execution. Commits, pushes, merges, deployment, release and external messages require their own authorization.
