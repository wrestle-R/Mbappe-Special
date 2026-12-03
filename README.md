# The Mbappe Special

These are the skills I use. Some are mine, some are from other people, and I keep my copies here so I can customise them for how I work. Every install below points to this repo.

Skills can run code in your agent session. The examples below leave the installer version and repository revision open. For a reproducible install, use a trusted version of the `skills` CLI and install from a local checkout at a commit you have reviewed. Review updates before installing them too.

## My Skills

### [russelore](skills/russel/russelore/SKILL.md)

My writing voice for website copy, blogs and text written as me.

```sh
npx skills add wrestle-R/Mbappe-Special --skill russelore
```

### [half-send](skills/russel/half-send/SKILL.md)

Asks the important questions first, then finishes the approved work while I’m away.

```sh
npx skills add wrestle-R/Mbappe-Special --skill half-send
```

### [eyes-of-render](skills/russel/eyes-of-render/SKILL.md)

My project workflow and checks for a consistent UI that holds up on screen.

```sh
npx skills add wrestle-R/Mbappe-Special --skill eyes-of-render
```

### [proof-of-polish](skills/russel/proof-of-polish/SKILL.md)

Shows what changed, with before-and-after evidence and verification in a Markdown report prepared by Luna high or Hydrogen on Moiz, shown directly in T3.

```sh
npx skills add wrestle-R/Mbappe-Special --skill proof-of-polish
```

### [rdp-commit](skills/russel/rdp-commit/SKILL.md)

Short casual commit names that sound like something I’d actually write.

```sh
npx skills add wrestle-R/Mbappe-Special --skill rdp-commit
```

### [readme-rdp](skills/russel/readme-rdp/SKILL.md)

A little backstory and the useful instructions, without making the README a whole project.

```sh
npx skills add wrestle-R/Mbappe-Special --skill readme-rdp
```

### [tagged-release](skills/russel/tagged-release/SKILL.md)

Sol handles the release, Luna waits, and Sol handles the result; needs model delegation.

```sh
npx skills add wrestle-R/Mbappe-Special --skill tagged-release
```

### [mobile-development-rdp](skills/russel/mobile-development-rdp/SKILL.md)

My Android workflow for cloud APK builds, emulator and USB testing, and fixing failed releases on the same tag.

```sh
npx skills add wrestle-R/Mbappe-Special --skill mobile-development-rdp
```

### [skeuomorphism-ui](skills/russel/skeuomorphism-ui/SKILL.md)

Builds tactile React interfaces with raised controls, recessed fields and Gavin’s Skeuomorphism UI components.

```sh
npx skills add wrestle-R/Mbappe-Special --skill skeuomorphism-ui
```

### [gemini-call](skills/russel/gemini-call/SKILL.md)

Gemini reviews the UI with annotated screenshots, then Sol applies and verifies the changes. Add a number to run it again on the updated build.

```sh
npx skills add wrestle-R/Mbappe-Special --skill gemini-call
```

## pstack

### [unslop](skills/pstack/unslop/SKILL.md)

Cuts AI writing patterns from the agent’s replies and explanations to me.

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

Original sources and revisions are recorded in [the source manifest](upstream-sources.json). These copies keep their original names and licenses, with task descriptions and automatic invocation settings customized for my workflow.
