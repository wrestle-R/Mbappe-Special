---
name: thread-monitor
description: Set up, preview or control recurring checks between an existing T3 coordinator and worker. Use when the user wants scheduled follow-ups, account selection or quota-aware recovery.
---

# Thread Monitor

Start with `python3 scripts/monitor.py list` from this skill's directory.
Reuse the matching profile. For an existing service, inspect its status and
keep its owner in control. Never launch a parallel loop.

## Set it up in conversation

Try “Watch the export worker from this chat. Use the build account first,
keep 15% in reserve, and ask for one measured improvement at a time.”

1. Read the latest instructions and both existing threads. Resolve the project,
   environment, roles and actual model options using T3. Match names to
   provider IDs and confirm supported models. Never guess between duplicates.
2. Agree on the goal, message, stopping rule, permissions, ordered accounts,
   reserves, optional helper and whether the coordinator may switch the worker.
   Offer status only or one tailored next step. Confirm check intervals and
   local alerts. Require both quota windows by default. Only enable the
   [weekly-only exception](references/setup.md#weekly-only-coordinators)
   for an approved Codex coordinator. Ask only for missing decisions.
3. Follow the [setup guide](references/setup.md) to create a private profile
   from the [example](assets/profile.json). Validate and preview. Report the
   destination, proposed behavior, remaining limits and any blockers without
   sharing private content.
4. Only activate on explicit instruction for that profile. Installation,
   setup and preview grant no permission to send, switch or schedule. Verify
   status after each requested control. Explain when the next check is due.

## Coordinate the work

The monitor addresses only the coordinator. Read the latest human instructions
and the worker's progress before each assignment. Leave busy work alone.
Answer routine questions from context. Hold for approvals, conflicts, manual
stops, unclear delivery or completion. Send at most one specific next step
for the observed run with the supplied request key.

Follow the [handoff checks](references/setup.md#account-changes) before changing
anything. Keep the same worker, model, options and context. Never rotate the
coordinator, change authentication, buy capacity or infer new permissions.
