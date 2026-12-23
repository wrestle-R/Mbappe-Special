---
name: to-tickets
description: Split an agreed plan or specification into implementation tickets when the user asks for issues, dependencies or a work breakdown.
---

# To Tickets

Read the plan and any linked issue, including its comments. Check the project
glossary, architecture decisions and existing tracker settings. Draft in chat or
locally if no tracker is configured. If the idea is still rough, list decisions
that block the breakdown and resolve them before saving affected tickets.

## 1. Split by behavior

Give each ticket one independently verifiable outcome that fits a fresh agent
session. Include every layer needed to demonstrate it, plus acceptance checks.
Put necessary preparatory changes first. List only dependencies that actually
prevent work from starting.

For example, "Save a delivery address and show it after reload" can cover
storage, the API and the form in one ticket.

## 2. Handle changes that span the codebase

When a rename or migration would break all callers at once, use an expand and
contract sequence.

1. Add the new form alongside the old one.
2. Migrate callers in manageable batches. Each batch depends on the first
   ticket.
3. Remove the old form after every batch passes and no callers remain.

If individual batches cannot pass alone, plan a shared integration branch and a
final verification ticket blocked by every batch. Be clear about where checks
can pass.

## 3. Confirm the breakdown

Show a numbered list with each title, delivered behavior and blockers. Ask about
size, missing dependencies and any splits or merges. Incorporate corrections
until approved. Reuse an existing approval for the same breakdown.

## 4. Save each ticket

Write in dependency order. Include the parent when applicable, the outcome,
acceptance checkboxes, status and blockers. Mark independent tickets as ready to
start. Avoid file paths and code unless a short, labeled prototype excerpt
captures a decision better than prose.

- **Local files.** Write one file per ticket at
  `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, starting at `01`. Use numbers
  and titles under "Blocked by", or "None". Use `ready-for-agent` as the default
  status.
- **External tracker.** Publish only when authorized. Create one issue per
  ticket. Use native dependencies or list real issue IDs under "Blocked by".
  Follow the configured ready label and sub-issue convention. Leave the parent
  issue's text and status alone. Omit "Blocked by" when the tracker stores
  dependencies directly. Otherwise use the headings "Parent" (if applicable),
  "What to build", "Acceptance criteria" and "Blocked by".

Use this format for each local file.

```markdown
# <NN>: <Ticket title>

**What to build:** <Observable outcome>

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] <Acceptance criterion>
```

Return the paths or issue links and identify which tickets can start now.
