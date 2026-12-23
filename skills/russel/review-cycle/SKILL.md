---
name: review-cycle
description: Coordinate four threads when the user requests a review cycle with independent code and visual reviews, fixes and a stopping rule.
---

# Review Cycle

Follow project defaults for each role unless the user specifies otherwise. The
user only needs to message the Orchestrator. On T3, follow the [host
instructions](references/t3.md) before dispatch.

## Set the stopping rule

Reuse the brief and project instructions. Resolve only missing decisions. The
Implementer keeps one private brief with the target, branch or artifact,
baseline, allowed edits, acceptance checks, role IDs, models, limits and next
action.

- Default to one round with in-scope fixes. For plan-only requests, stop after
  the plan. For review only, skip edits. If approval is required, wait before
  applying fixes.
- Accept a positive whole round count, a score and scale, or explicit
  `unbounded`. Reject invalid scores and clarify conflicting limits. Complete
  fixed rounds even after a clean result unless early stopping is specified.
  With a target and cap, stop at whichever comes first.
- Agree on criteria, score aggregation and blocking severities up front. For
  score-only or unbounded runs, pause after two consecutive rounds without
  meaningful improvement unless overridden.
- Respect cancellation, time, cost and host limits. Report any limit you cannot
  measure.

## Assign four separate threads

Each role needs a distinct thread ID even when models match. Replace `Project`
with one short, unique label. Keep these exact titles and sidebar order across
rounds. Keep models and round numbers out of titles.

```text
Project
├── Orchestrator - Project
├── Implementer - Project
├── Code Reviewer - Project
└── Visual Reviewer - Project
```

- **Orchestrator** stays available for conversation, coordinates handoffs,
  resolves findings and decides when to stop. Leave edits, builds, tests and
  waits to the Implementer.
- **Implementer** is the sole writer. Manage setup, changes, checks, evidence,
  reviewer dispatch and checkpoints. Route questions through the Orchestrator.
- **Code Reviewer** inspects the actual diff, contracts and tests for
  correctness, regressions and missing coverage. Stay read-only.
- **Visual Reviewer** judges the rendered experience from references, captures,
  recordings and interactions. Never inspect code, diffs or implementation
  notes. Stay read-only.

Before creating or replacing a thread, check saved IDs and search active and
snoozed threads, even with grouping off. A snoozed Implementer still owns the
work. Unsnooze and reuse that thread. If two threads claim a role, reconcile
their work before dispatch. Pause the handoff if ownership is unclear.

Reuse the Orchestrator and Implementer. Keep one current reviewer per role. When
fresh context is required, wait for the previous reviewer to finish before
replacing it. Keep completed reports. With grouping enabled, keep all four
visible in one group, including idle roles and replacements. Verify placement on
launch and resume.

## Switch accounts from the Orchestrator

"Use this account" means the account selected in the Orchestrator when the user
sends the message. A named account takes precedence. Apply the latest request to
all four roles and future reviews in this run unless the user narrows the scope.
Follow the [T3 switch procedure](references/t3.md#switch-the-whole-run). No
separate messages from the user are needed.

Keep thread IDs, models, reasoning settings, group and round progress intact.
Checkpoint active work, verify each switch and resume unfinished work once.
Report pending or blocked roles in one update. Never silently substitute an
account or model.

## Establish the baseline

Trace the current flow, reproduce the problem and check relevant code,
configuration, tests and previous attempts. Record what works, what must stay
intact and what remains uncertain. Capture baseline interactions and performance
measurements where relevant. Summarize findings, proposed changes and acceptance
checks before editing. Record later user instructions and the round they affect.

## Run each round

1. **Freeze the candidate.** Prepare and verify a candidate. Freeze its revision
   or working snapshot during review. Preserve the baseline and unrelated edits.
2. **Review independently.** Review the same snapshot independently. Default to
   blind scoring with neutral criteria and anonymous inputs. Withhold previous
   scores, targets, implementation history and preferred winners. Use context
   when requested or necessary for code contracts.
3. **Compare the renders.** Match visual comparisons by build settings, viewport
   and state. Check the full view at normal size, close-ups and motion. Explain
   when visual review is inapplicable. Missing required evidence is a coverage
   gap.
4. **Resolve disagreements.** Collect both reports with evidence, severity,
   acceptance checks, gaps and requested scores before discussion. Reconcile
   disagreements through observable behavior without revealing code to the
   Visual Reviewer. Preserve original scores. Escalate unresolved issues with
   both positions and a proposed check.
5. **Verify fixes.** Record reasons for deferred or rejected findings. Fix
   accepted issues and verify. After edits, get one fresh confirmation from both
   reviewers on the new snapshot within this round. Carry unresolved issues
   forward. For review only, check both reports for coverage and verify
   that the source stayed unchanged.
6. **Count the round.** Count only rounds with matching reports and
   verification. A target requires the agreed score, coverage, passing checks
   and no disallowed blockers. Compare like rubrics and check every required
   dimension. Interrupted runs and stale evidence cannot pass.

For experiments, retain the best verified candidate on ties or losses. Change
approach after two unsuccessful trials of one hypothesis. Use focused checks
during experiments and full required coverage at milestones and final
acceptance.

## Checkpoint and stop

Save the snapshot, results, evidence, thread and task references, limits and
next action. Resume from live state without duplicating work. Report
before-and-after evidence, distinguishing detail improvements from overall
gains.

On completion, cancellation or a blocker, cancel obsolete work and release only
resources owned by this run. Report completed rounds, actual models, final
snapshot, scores and scale, resolved and open findings, verification and stop
reason. Commits, pushes, merges, deployments, releases and external messages
require separate authorization.
