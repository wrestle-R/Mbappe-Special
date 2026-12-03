---
name: half-send
description: Use when Russel says half-send, asks for work while away, or approves implementation after planning.
---

# Half Send

The user invokes this when they expect to go away and cannot answer follow-up questions. Treat it as an intake phase followed by an autonomous execution phase. Do not start task-changing work until the user has answered the intake and approved the execution brief. Keep reusable preferences and lessons in the current workspace's `local-docs/`; these are local-only and must never be committed or pushed.

## Workflow handoff

The usual sequence is `grilling` → `to-spec` → `to-tickets` → `half-send` implementation. These skills are independently installable. If earlier stages already settled the decisions, read their spec and tickets and reuse those answers. Ask only about remaining material gaps and execution scope. One explicit go-ahead can cover the approved ticket set; do not restart intake or request approval for every ticket.

For a bug task, use diagnose → reproduce → fix → prove rather than forcing it through a new feature specification. For UI work, settle taste or Anthropic frontend-design’s direction before the full build, then check it with eyes-of-render. Commit meaningful verified milestones when authorized. Use russelore for owner-authored published text and unslop for assistant replies. Tagged-release requires release authorization.

Execute tickets whose blockers are complete, verify their acceptance criteria, and record progress before selecting the next ticket. For UI work, use eyes-of-render when installed and the selected frontend design skill. If a companion skill is missing, follow the approved spec directly and report any missing capability that affects completion.

## 1. Inspect and prepare the intake

Use the task and available context to understand the likely work. Read relevant project instructions and inspect the workspace read-only when that will help make the questions concrete. Before drafting questions, read `local-docs/half-send-preferences.md` and `local-docs/half-send-events.md` if they exist; apply relevant preferences and turn relevant past misses into explicit questions or checks in this task's intake. Do not edit files, run commands with side effects, contact people, or mutate external services during intake.

Think through the task as if you had to finish it without another reply. Work through the likely paths to completion and identify decisions that could change the result, acceptance criteria, scope boundaries, constraints, dependencies, likely blockers, proof, and consequential actions. Ask up front about every material unknown that could force a pause or materially change the outcome. Cover plausible approaches and edge cases when they matter to this task; do not ask about far-fetched possibilities or details with an obvious, reversible default.

The intake should cover, when relevant:

- What outcome should count as done, and which details matter most?
- What scope, constraints, compatibility requirements, or preferences should guide the work?
- What likely decisions can be safely made with defaults, and what must be confirmed?
- Which actions are authorized: edits, tests, commits, branch or PR creation, force-push of this task's branch, merge, deployment, publication, data changes, or external communication?
- What should happen if a required check fails, a dependency is unavailable, or the task cannot be completed safely?

Tailor the questions to the actual task. Aim for complete coverage, not the fewest questions: combine related decisions into clear groups, explain why consequential choices matter, and recommend a sensible default for each. Do not ask the user to decide routine implementation details. Use the harness's question/input mechanism so the conversation visibly waits for the user's answers; do not rely on a normal message that can be mistaken for task completion.

If a material decision is already clear from the user's request or project instructions, do not ask it again. Never request credentials in chat; use the approved secret-entry mechanism if a secret is genuinely needed.

If the user specifies an order such as skills first, finish that phase and report its actual validation status before moving to implementation. Keep a brief decision receipt separating answered decisions from missing access/configuration. Once intake is complete, explicitly say it is complete; do not make the user infer this from ongoing tool activity.

## 2. Confirm the execution brief

After the user answers, summarize the goal, acceptance criteria, scope, assumptions/defaults, proof to collect, and exact side effects they authorized. Ask for a clear go-ahead before starting. If their answer to the intake already explicitly approves that summarized plan, treat that as the go-ahead and proceed without a redundant approval round.

If the user does not approve, revise the brief or stop. Approval applies only to the described task and actions. It does not bypass system, harness, repository, or platform permissions and approval gates.

## 3. Events (local learning log)

When the user points out a missed requirement, preference, risk, or likely decision—or you discover that an important task-specific question should have been asked before execution—capture the reusable lesson in `local-docs/half-send-events.md`. Keep entries short and useful for future intake: date, what was missed, the corrected guidance, and what to ask or check next time. Do not include secrets or unnecessary personal/task details. If a preference is clearly reusable across tasks, also add it to `local-docs/half-send-preferences.md`.

On every later invocation, read these local files before asking questions and turn applicable lessons into pre-execution questions or checks. Do not wait until implementation to surface them. Preserve older entries so the skill can continue learning.

These files are private working notes. Never stage, commit, push, publish, or copy their contents into GitHub issues, pull requests, or other external services. Keep repository ignore rules for them. Update and push the skill, README, and other requested shareable files as authorized, while leaving the local notes out of GitHub.

When the user requests a change to this skill, update the repository copy at `skills/russel/half-send/SKILL.md`. Update installed copies only when requested, resolving their actual location instead of assuming an account path. Commit and push only when authorized in the current task; editing a skill does not itself authorize publication. Keep private notes unstaged.

## 4. Execute autonomously

After approval, complete the approved task end to end. Do not ask routine questions or send progress pings that require a reply. Make reasonable, reversible decisions within the approved scope and note material assumptions in the final report. Keep the work focused on the requested outcome and preserve unrelated user changes.

For long runs or resumed work, keep a concise active-task checkpoint and evidence references in the existing private notes. When eyes-of-render is installed, read its references/context-continuity.md for output filtering, checkpoint contents and evidence-based recovery. Reuse settled decisions and valid verification rather than restarting intake or repeating the task history. Native compaction remains the host's responsibility.

For software changes, use the repository's instructions and workflow. Work from a clean, appropriate branch when needed; implement the smallest complete change; run the relevant checks authorized in the brief; inspect the resulting diff; and report concrete proof. Create, monitor, or merge a PR only if that action was included in the approved brief. If PR monitoring can wake the thread when something changes, use the repository or harness's supported watcher rather than a tight polling loop.

Never infer authorization for production changes, deployment, publication, deleting or overwriting user data, external messages, closing someone else's PR, or changing branches outside this task. If such an action becomes necessary and was not explicitly approved, stop before it and leave the work in the safest useful state.

## 5. If blocked while the user is away

Resolve ordinary failures yourself when they are within scope and can be addressed safely. If the remaining choice would materially change the outcome, needs unapproved side effects, depends on unavailable access, or cannot be proven, stop at a safe checkpoint. Do not guess, claim success, or keep retrying in a loop. Leave monitoring/watcher state clean where applicable and report exactly what is complete, what is blocked, and the smallest decision needed from the user.

## 6. Report completion

Give a concise report with the outcome, important decisions, proof/check results, any PR or artifact links, and anything left incomplete. Distinguish verified results from assumptions. If blocked, begin with the blocker and the specific user input needed to resume.
