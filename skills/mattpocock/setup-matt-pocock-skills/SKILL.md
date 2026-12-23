---
name: setup-matt-pocock-skills
description: Configure or change the project tracker, triage labels and domain documentation when the user requests persistent setup for planning skills.
---

# Setup Matt Pocock's Skills

Use this for repository setup. A missing tracker alone should not prevent
drafting a spec or tickets.

## 1. Inspect the repository

Check remotes, root `CLAUDE.md` and `AGENTS.md`, their "Agent skills" sections,
`docs/agents/` and existing `.scratch/` conventions. Check for an installed
`triage` skill.

Locate `GLOSSARY.md`, `GLOSSARY-MAP.md` and root or package `docs/adr/` folders.
Offer to rename legacy `CONTEXT.md` or `CONTEXT-MAP.md` with `git mv` and update
their references if approved.

## 2. Resolve the settings

Summarize what exists. Ask about one unresolved area at a time, leading with a
recommendation.

1. **Tracker.** Recommend the existing remote's host. Use the
   [GitHub](issue-tracker-github.md), [GitLab](issue-tracker-gitlab.md) or
   [local Markdown](issue-tracker-local.md) template. For another tracker,
   record the user's workflow. Leave PR intake off unless requested. Skip
   the intake question.
2. **Labels.** Only when `triage` is installed, offer the [five default
   roles](triage-labels.md). Map any existing label names before creating new
   ones.
3. **Domain.** Default to a root glossary and `docs/adr/`. Only offer a glossary
   map with per-package glossaries when workspace configuration or separate
   package sources indicate a monorepo. Follow the [domain template](domain.md).

## 3. Confirm the draft

Update `CLAUDE.md` if present, otherwise use the existing `AGENTS.md`. Never
create a second instruction file. If neither exists, ask which
to create. Show the proposed "Agent skills" section and the corresponding files
in `docs/agents/` before writing. Allow edits.

## 4. Apply the approved choices

- Verify the repository with `gh repo view` or `glab repo view` for a hosted
  tracker. If the remote is missing, get the repository URL and approval before
  initializing Git or adding a remote. Preserve existing remotes. Stop if the
  intended project cannot be verified.
- Update the existing section in place or add it once. Give each setting a
  one-line summary and a link to `issue-tracker.md`, `domain.md` or
  `triage-labels.md` under `docs/agents/`. Preserve surrounding edits.
- Write the approved files. Omit the label section and file when triage is
  absent. Create only missing, authorized hosted labels with `gh label create`
  or `glab label create`.

Verify the links and mappings. Report which skills use the files and where to
edit them later.
