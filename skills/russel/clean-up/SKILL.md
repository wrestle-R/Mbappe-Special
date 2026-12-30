---
name: clean-up
description: Audit disk usage or reclaim storage from build artifacts, caches, unused dependencies and Trash when the user requests cleanup or a scheduled cache cleanup runs.
---

# Clean Up

Audit first. Delete only what the user or an enabled cleanup schedule
authorizes. Record free bytes on the target volume and measure candidates by
allocated bytes.

## Protect resumable work

Keep conversation stores, agent state, scratch directories, worktrees,
transcripts, attachments, indexes and databases. Preserve anything a thread
needs, even outside its project. Protect source, uncommitted changes, notes,
secrets, release bundles and backups.

Check workspace records, active and resumable threads and all worktrees. When
coverage is incomplete, limit cleanup to verified caches and skip decisions that
depend on missing evidence.

## Check each candidate

- **Known caches.** From this skill directory, preview with
  `python3 scripts/clean_caches.py`. Add `--apply` only for authorized cleanup. The
  helper checks Linux `/proc` processes and mounts, skips live caches and
  prevents overlapping runs. On unsupported hosts, audit with platform tools.
  Use each app's cleanup controls for other caches. Preserve runtimes and
  profiles.
- **Rust debug builds.** Verify the project is idle, the exact target is ignored
  and no files under it are tracked. Preview with the command below. For an
  approved deletion, repeat without `--dry-run`. Verify that any release
  directory remains.

  ```sh
  cargo clean --dry-run --profile dev --manifest-path <Cargo.toml> --target-dir <target>
  ```

- **Dependencies.** Remove only the exact `node_modules` directory when a
  manifest and lockfile reproduce it, no files are tracked, no process uses it
  and no protected workspace depends on it.
- **Images and generated files.** Require evidence that each item is regenerable
  cache output or was discarded independently of any thread. Age and duplicate
  content cannot prove this. Check links from projects, notes and chats.
- **Trash.** Inspect each original location and its payload. Keep unresolved
  entries. Remove only eligible payloads and matching metadata. After
  interruption, enumerate again.

## When more space is needed

Use the [second-pass checklist](second-pass.md) to inspect Android, Next.js
and Vite compiler output, versioned package stores and app caches. Run
`python3 -B scripts/audit_build_caches.py /path/to/project` for a read-only
Linux report. It accepts multiple explicit project roots. Review candidates
individually before deleting anything. Existing scheduled cleanup stays
within its original scope.

## Verify the result

Confirm each deletion. Measure free bytes again and report the change separately
from candidate sizes. Explain important skips. Keep secrets and chat content out
of logs.
