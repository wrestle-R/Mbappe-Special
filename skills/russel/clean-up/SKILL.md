---
name: clean-up
description: Audit or reclaim local disk space from disposable caches, idle project dependencies, and reviewed Trash entries while preserving resumable Codex and T3 threads. Use for laptop storage cleanup and scheduled maintenance.
---

# Clean up

- Audit the requested machine. Record free bytes before and after, measure candidates by allocated bytes, and report actual space reclaimed and meaningful skips. Apply deletion only when the user or an enabled cleanup schedule authorizes it.
- Preserve all conversation stores and agent state, including Codex and T3 account data, transcripts, attachments, indexes, databases, scratch directories, worktrees, and generated assets tied to threads. Preserve thread-related files outside those directories too. Keep source, uncommitted changes, project notes, secrets, release bundles, and user backups.
- From this skill directory, run `python3 scripts/clean_caches.py` to preview known local build and download caches. Use `--apply` in an authorized cleanup. The script requires Linux /proc process and mount information, keeps live caches and skips overlapping runs. On unsupported hosts, audit with platform tools instead of applying this script. Use an app's own cleanup mechanism for other identified caches, and keep installed runtimes or app profiles.
- For Rust debug builds, check the project is idle and Git ignores the exact target with zero tracked files. Verify with `cargo clean --dry-run --profile dev --manifest-path <Cargo.toml> --target-dir <target>`. Apply only the dev profile and verify any release directory still exists.
- For `node_modules`, require a reproducible install from a manifest and lockfile, zero tracked files in the directory, and no running process using it. Check available agent workspace records, resumable threads and all worktrees for ownership. Keep dependencies in protected or uncertain workspaces. Delete only the exact verified directory.
- Review unused images and other generated files individually. Deletion candidates are known regenerable cache output or files with positive evidence that they were discarded independently of any thread. File age and duplicate bytes alone cannot establish that. Preserve image links that existing chats, notes, or projects rely on.
- To empty Trash, enumerate entries with their original locations. Check original paths and payloads for protected work, including project and thread assets, and keep unresolved entries. Permanently remove only the eligible entry and its matching Trash metadata. Retry against the current set if the pass is interrupted.
- If thread or project coverage is incomplete, run the known-cache pass and skip any project, image, or Trash decision that depends on the missing evidence. Verify each reported deletion and keep logs free of secret values and chat text.
