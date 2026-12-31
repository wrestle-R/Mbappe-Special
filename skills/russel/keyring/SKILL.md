---
name: keyring
description: Find, verify and reuse saved credentials for authorized tasks before asking for keys. Use Keyring for GitHub, npm checks, Cloudflare account tokens and HyprTrack Worker deployment or TURN secret updates. Use a project environment tool for general file sync.
---

# Keyring

Use the Keyring MCP server or local Keyring CLI. Installing the skill alone does not install either one.

## Reuse saved credentials first

1. Before opening a secret input, run `list_credentials` or `keyring list`. Match the requested provider, alias and account. If ambiguous, ask which public label to use.
2. Check the alias in `unattended` and use its named operation for the authorized task. Local access does not imply provider permissions or permission to publish. For an existing Worker use the [update workflow](references/workflows.md#update-an-existing-worker).
3. If MCP lacks the operation, check `keyring --help` and use the installed CLI. A stale session, locked desktop, disabled operation or provider denial does not mean the user needs to supply the saved key again. Report the specific blocker. Never ask for a duplicate, export a saved key or expand access to get around a denial.
4. Only request new secret input for a genuinely missing credential or authorized replacement. Keep entry in a private prompt. Never ask for a token in chat.

## Inventory and storage

- For a dashboard, call `open_keyring` with an empty object. Keep the token name, account, token type, storage, saved date, issue date and expiry visible together. Use the [snapshot fallback](references/workflows.md) if the host lacks MCP Apps.
- For a question, use `list_credentials` and report only the relevant records. An account label is a hint. Only `verifiedAccount` identifies the login returned by the provider at the recorded check time. Flag a mismatch.
- A local save date, package publication, thread mention and provider issue date describe different events. Leave missing dates unknown. Do not infer a token from a CLI login or use another account as a fallback.
- For an authorized operation, follow the [token workflow](references/workflows.md). Resolve ambiguous aliases first. Keep token values and passphrases in the native prompt. Never ask for them in chat or put them in arguments, labels, logs, screenshots or tool results.
