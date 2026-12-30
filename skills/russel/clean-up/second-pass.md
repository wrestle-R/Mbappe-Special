# Finding more space

Use this checklist after the usual caches or when the user asks for a deeper
audit. The checklist does not expand existing schedules or grant new access.
Measure available bytes on each target volume before and after the pass.
Report the net change separately from file sizes. Concurrent builds, shared
blocks and open files can make the numbers differ.

## Build output

From the skill directory, pass the exact application or Android module roots.
The report uses the argument order as project numbers and prints relative paths.

```sh
python3 -B scripts/audit_build_caches.py /path/to/web /path/to/android/app
```

The Linux report has no deletion mode. It checks Git, process references,
Next.js locks, ownership, links, mount boundaries and protected files. Its
byte counts omit multiply linked files. A review entry still needs inspection.
It does not verify all open mappings, source ownership, build reproducibility
or references from other workspaces.

Before removing a candidate, confirm its manifest, build inputs, and applicable
lockfile exist. Check all worktrees, current builds, open handles and mapped
files. Keep anything needed by a project or thread. Recheck immediately before
deletion. Skip any uncertain path. Never clear an entire build or profile root.

- **Android**. Inspect only the module's ignored `build/intermediates` tree.
  Preserve `build/outputs`, signing keys, symbols, SDKs, emulator data and
  native sources. Hash APKs and bundles before and after. Skip active Gradle,
  CMake and native builds.
- **Next.js**. Inspect `webpack`, `turbopack` and `swc` under both `.next/cache`
  and `.next/dev/cache`. Keep images, fetch data and server output. Never
  remove a lock to make a project eligible.
- **Vite**. Check `node_modules/.vite` separately from installed dependencies.
  Confirm the development server is stopped and the contents are generated.

## Other candidates

- Check idle tool caches with their own commands. Examples include
  `pnpm store prune`, `uv cache prune` and `go clean -cache`. Verify the
  selected store first. An older versioned store may need its matching tool.
  Keep offline dependencies, editable installs and private packages that cannot
  be restored. Never run a package build cleanup while the builder is active.
- For closed browser and Electron apps, identify disposable HTTP and compiled
  code caches separately. Prefer the app's cache controls. Check for background
  processes and shared profiles. Keep cookies, credentials, settings, sessions,
  service workers, offline media, databases, extensions and conversation data.
- On Arch, inventory package archives by package and architecture. Use native
  version ordering, preserve the installed package, a rollback version, their
  signatures, the running kernel and local builds. Check for package locks
  before acting. Never break a lock.
- Preview Flatpak candidates with `flatpak uninstall --unused` in the intended
  installation and decline the prompt. Get explicit approval before removing
  runtimes. Verify the proposed list again and check app runtime references
  afterward. Leave pinned and active components in place.
- Treat Docker's reclaimable estimate as an upper bound. Inspect references
  from stopped containers, deployment scripts and rollback plans. Never use
  a blanket prune or remove volumes as part of routine cache cleanup.
