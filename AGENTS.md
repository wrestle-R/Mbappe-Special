# Repository instructions

## Public skills and private installations

This repository is the public distribution. Every tracked file, example, reference, asset, script and commit message must be suitable for other users to read and run.

- Keep published skills generic and configurable. Do not include the owner's private account labels, model preferences, project/chat identifiers, machine paths, device names, access configuration, personal history or transcripts. Use fictional examples and placeholders.
- Preserve established skill names, public repository URLs, upstream attribution and licenses. Those identify the package and its sources; they do not authorize publishing private usage details.
- The owner's installed laptop skills are a separate, personalized edition. Preserve their local defaults, additional references and access instructions. Never overwrite them wholesale with repository copies, or copy them wholesale into this repository.
- When authorized to update installed skills, discover the actual installation paths and resolve symlinks first. Back up affected files privately, merge only the intended changes and verify that local references still resolve. Install new skills separately; keep personalization in local files outside this repository.
- Record private preferences and installation mappings only in ignored local notes or the local installation. Do not put actual personal values into this file, validation fixtures, public denylist files or commit messages. Do not read or copy credential-bearing references merely to synchronize skill instructions.
- Public cleanup and laptop customization are independent operations. Do not upload, push, publish, or synchronize local personal files as a side effect of either. User authorization determines whether installed copies should also change.

## Validation and continuity

Before committing, inspect the staged diff for private details. Run `python3 scripts/check-public-content.py` once that checker is available. An optional private denylist can add machine-local identifiers without publishing them. The checker supplements inspection; it cannot prove the absence of every kind of personal information.

Keep `/local-docs/` ignored and never stage or upload it. Preserve existing ignore rules and local-only references. Maintain concise task notes when available so future sessions retain the public/private split without asking the owner to repeat it.

Deleting a detail from the current tree does not erase it from Git history. Report historical exposure separately. Do not rewrite shared history or force-push without explicit authorization.
