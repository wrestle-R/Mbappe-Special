---
name: limits
description: Open the Limits dashboard or check T3 Code accounts, remaining subscription quota and reset times. Use only when the user explicitly asks for a limits check, comparison or dashboard.
---

# Limits

Use the Limits MCP server or [local CLI](references/workflows.md). Installing this skill alone does not install either one.

- Check once per request. Never poll, check on every turn or start a background monitor. Pass the calling T3 thread ID as `threadId` when available. Never guess the active account.
- For “Open Limits”, call `limits_dashboard`. Use the [snapshot fallback](references/workflows.md) if the host lacks MCP Apps.
- For this thread, call `limits_current`. For all accounts, call `limits_list`. Report the account, remaining percentage per window and local reset times. Mark stale or missing readings as unverified.
- For low accounts, call `limits_low` with the requested `threshold` from 0 to 100. The default is 15. For upcoming resets, call `limits_resets`.
- For an explicit capacity comparison, use `usablePercent` and `advice`. Check every window. Exclude unsuitable accounts from unattended work. Flag shared capacity across concurrent threads. Never promise a run will finish, switch accounts or spend reset credits.
