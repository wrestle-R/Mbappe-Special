---
name: rdp-commit
description: Write or revise a Git commit message when the user asks for a subject, a message or a commit.
metadata:
  version: 1.0.0
---

# RDP Commit

Read the staged diff and recent subjects. If the user only wants wording, use
the supplied diff or summary and leave Git untouched.

## Write the subject

Name the change in a few ordinary words. Prefer a short lowercase phrase unless
the repository uses another convention. Match the user's tone. Skip forced
jokes, release notes and unnecessary prefixes.

- For a retry that used to send a second receipt, try `send one receipt per
  order`.
- If the diff mixes unrelated work, flag the mismatch before describing it as a
  single change.

Add a body when requested or when the reason would otherwise be lost. Claim a
passing test or release only with evidence. Leave Git identity and configuration
alone.
