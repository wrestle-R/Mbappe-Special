---
name: to-spec
description: Draft a specification or PRD when the user wants agreed decisions turned into a feature description and acceptance criteria.
---

# To Spec

Use the conversation and project as the source of truth. Check the glossary,
relevant architecture decisions and current behavior. Record unresolved choices
as open questions. Do not restart the planning interview.

## Decide how to verify the feature

Find the highest existing interface that exercises the promised behavior. Prefer
one shared test path when it covers the feature. Explain any new test boundary
and flag it for confirmation if it changes what the user will accept.

## Write the spec

Use the requested format or these sections in order.

1. **Problem.** Describe what the user cannot do today.
2. **Solution.** Explain the new behavior from the user's perspective.
3. **User stories.** Number distinct needs. For each, name the actor, action and
   benefit. Cover only the agreed scope.
4. **Implementation decisions.** Record agreed module responsibilities,
   contracts, interactions and schema changes. Omit file paths and code snippets.
   Include a short, labeled prototype excerpt only when it expresses a decision
   more precisely than prose.
5. **Testing decisions.** State observable acceptance criteria, where to test
   them and which existing tests provide examples.
6. **Out of scope.** Name the exclusions that matter.
7. **Further notes.** Capture remaining questions or dependencies.

## Deliver the draft

Use the requested file or return the spec in chat. Publish only with
authorization, using the configured tracker and ready label. Missing tracker
setup need not block a draft.
