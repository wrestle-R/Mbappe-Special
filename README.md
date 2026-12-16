# The Mbappe Special

These are the skills I use. Some are mine, some are from other people, and I keep my copies here so I can customise them for how I work. Every install below points to this repo.

Skills can run code in your agent session. The examples below leave the installer version and repository revision open. For a reproducible install, use a trusted version of the `skills` CLI and install from a local checkout at a commit you have reviewed. Review updates before installing them too.

The skills keep their existing names and source folders so installs remain compatible. Supply your own author samples, model/provider choices and project policies. No personal account, fixed model or private project path is required. Companion skills are used when available and relevant; host-specific tools are required only for the workflow that needs them.

## Public and local editions

The repository contains reusable skills. Personal voice samples, account/model choices, device configuration and access references belong in a separate local installation or private notes. Keep existing local customizations when merging updates; do not replace personalized copies wholesale or copy them back into this repository. [AGENTS.md](AGENTS.md) records this boundary for contributors and agents.

Before committing, run `python3 scripts/check-public-content.py`. It checks the Git index for private files, machine paths and chat links. Add `--denylist /path/to/private-identifiers.txt` to check local names without committing that list. Inspect the diff too; the checker cannot identify every kind of personal information. Removing current content does not erase earlier Git history.

## Review cycle

[review-cycle](skills/russel/review-cycle/SKILL.md) coordinates three roles: an orchestrator available for conversation, a standalone implementation worker, and an independent read-only reviewer dispatched by the worker. Threads share one distinct project label, for example `Orchestrator - Atlas`, `Implementer - Atlas` and `Reviewer - Atlas`. Choose each model and reasoning setting separately. It supports fixed rounds, score targets, explicit unbounded runs and optional limits.

```sh
npx skills add wrestle-R/Mbappe-Special --skill review-cycle
```

Example requests:

- "Use review-cycle for five rounds with my configured models."
- "Use review-cycle until 9/10, with a maximum of five rounds. Score correctness and usability equally, with no high-severity findings remaining."
- "Use review-cycle unbounded with my chosen orchestrator, implementer and reviewer. Disable the stagnation stop and do not push."

Blind scoring hides prior scores and the target from the judge. The worker preserves a shared brief, freezes the candidate during review, and verifies any fixes before the round closes. Unavailable models, missing evidence and exhausted limits are reported as blockers. This is an agent workflow, not an installed background service; automatic continuation needs host support. See the skill for defaults and the [T3 mapping](skills/russel/review-cycle/references/t3.md) for thread mechanics.

## Russel’s skills

### [russelore](skills/russel/russelore/SKILL.md)

Writes website copy, blogs and captions using the author’s supplied voice samples.

```sh
npx skills add wrestle-R/Mbappe-Special --skill russelore
```

### [half-send](skills/russel/half-send/SKILL.md)

Asks the important questions first, then finishes the approved work while you’re away.

```sh
npx skills add wrestle-R/Mbappe-Special --skill half-send
```

### [eyes-of-render](skills/russel/eyes-of-render/SKILL.md)

A project workflow and checks for a consistent UI that holds up on screen.

```sh
npx skills add wrestle-R/Mbappe-Special --skill eyes-of-render
```

### [proof-of-polish](skills/russel/proof-of-polish/SKILL.md)

Shows what changed with comparable before-and-after evidence and verification. Prepare the report directly or choose a separate author model.

```sh
npx skills add wrestle-R/Mbappe-Special --skill proof-of-polish
```

### [rdp-commit](skills/russel/rdp-commit/SKILL.md)

Short, plain-language commit messages that follow your tone and repository conventions.

```sh
npx skills add wrestle-R/Mbappe-Special --skill rdp-commit
```

### [readme-rdp](skills/russel/readme-rdp/SKILL.md)

A little backstory and the useful instructions, without making the README a whole project.

```sh
npx skills add wrestle-R/Mbappe-Special --skill readme-rdp
```

### [tagged-release](skills/russel/tagged-release/SKILL.md)

Creates authorized tagged releases, verifies artifacts and handles bounded recovery. A separate waiting model is optional.

```sh
npx skills add wrestle-R/Mbappe-Special --skill tagged-release
```

### [mobile-development-rdp](skills/russel/mobile-development-rdp/SKILL.md)

Android APK builds, emulator and USB testing, and release recovery using the project’s build and device policies.

```sh
npx skills add wrestle-R/Mbappe-Special --skill mobile-development-rdp
```

### [skeuomorphism-ui](skills/russel/skeuomorphism-ui/SKILL.md)

Builds tactile React interfaces with raised controls, recessed fields and Gavin’s Skeuomorphism UI components.

```sh
npx skills add wrestle-R/Mbappe-Special --skill skeuomorphism-ui
```

### [gemini-call](skills/russel/gemini-call/SKILL.md)

A chosen Gemini model reviews the UI with annotated screenshots, then the implementer applies and verifies the findings. Add a number for sequential rounds.

```sh
npx skills add wrestle-R/Mbappe-Special --skill gemini-call
```

## pstack

### [unslop](skills/pstack/unslop/SKILL.md)

Cuts AI writing patterns from the agent’s replies and explanations.

```sh
npx skills add wrestle-R/Mbappe-Special --skill unslop
```

### [sharpen](skills/pstack/sharpen/SKILL.md)

Makes a task more precise without making it bigger.

```sh
npx skills add wrestle-R/Mbappe-Special --skill sharpen
```

### [in-your-own-words](skills/pstack/in-your-own-words/SKILL.md)

Checks that the agent understood what I’m trying to do.

```sh
npx skills add wrestle-R/Mbappe-Special --skill in-your-own-words
```

### [why](skills/pstack/why/SKILL.md)

Finds the reasoning behind a decision from the actual project history.

```sh
npx skills add wrestle-R/Mbappe-Special --skill why
```

### [correct](skills/pstack/correct/SKILL.md)

Turns mistakes the agent keeps repeating into fixes the repo can enforce.

```sh
npx skills add wrestle-R/Mbappe-Special --skill correct
```

### [tdd](skills/pstack/tdd/SKILL.md)

Writes a focused failing regression test when there’s a practical way to test the bug.

```sh
npx skills add wrestle-R/Mbappe-Special --skill tdd
```

### [principle-fix-root-causes](skills/pstack/principle-fix-root-causes/SKILL.md)

Finds where a bug started instead of patching where it showed up.

```sh
npx skills add wrestle-R/Mbappe-Special --skill principle-fix-root-causes
```

### [principle-prove-it-works](skills/pstack/principle-prove-it-works/SKILL.md)

Checks the actual result before calling the work done.

```sh
npx skills add wrestle-R/Mbappe-Special --skill principle-prove-it-works
```

### [principle-test-behavior-not-implementation](skills/pstack/principle-test-behavior-not-implementation/SKILL.md)

Tests what users and callers can observe.

```sh
npx skills add wrestle-R/Mbappe-Special --skill principle-test-behavior-not-implementation
```

### [principle-make-operations-idempotent](skills/pstack/principle-make-operations-idempotent/SKILL.md)

Keeps retries, sync operations and installers from doing the same thing twice.

```sh
npx skills add wrestle-R/Mbappe-Special --skill principle-make-operations-idempotent
```

## Matt Pocock

### [grilling](skills/mattpocock/grilling/SKILL.md)

Works through the important decisions in question rounds with recommended answers.

```sh
npx skills add wrestle-R/Mbappe-Special --skill grilling
```

### [to-spec](skills/mattpocock/to-spec/SKILL.md)

Turns the conversation into a spec of what we agreed to build.

```sh
npx skills add wrestle-R/Mbappe-Special --skill to-spec
```

### [to-tickets](skills/mattpocock/to-tickets/SKILL.md)

Splits a spec into complete pieces of work with clear blockers.

```sh
npx skills add wrestle-R/Mbappe-Special --skill to-tickets
```

### [setup-matt-pocock-skills](skills/mattpocock/setup-matt-pocock-skills/SKILL.md)

Configures the project tracker used by the spec and ticket skills.

```sh
npx skills add wrestle-R/Mbappe-Special --skill setup-matt-pocock-skills
```

### [diagnosing-bugs](skills/mattpocock/diagnosing-bugs/SKILL.md)

Reproduces the reported bug, tests the cause and verifies the fix.

```sh
npx skills add wrestle-R/Mbappe-Special --skill diagnosing-bugs
```

## Leonxlnx

### [design-taste-frontend](skills/leonxlnx/design-taste-frontend/SKILL.md)

Frontend art direction and design checks, with tooling that needs Node 22+ and Chromium.

```sh
npx skills add wrestle-R/Mbappe-Special --skill design-taste-frontend
```

## Anthropic

### [frontend-design](skills/anthropic/frontend-design/SKILL.md)

Gives a frontend its own visual direction instead of another generic layout.

```sh
npx skills add wrestle-R/Mbappe-Special --skill frontend-design
```

Original sources and revisions are recorded in [the source manifest](upstream-sources.json). These copies keep their original names and licenses, with local adaptations recorded in the manifest.
