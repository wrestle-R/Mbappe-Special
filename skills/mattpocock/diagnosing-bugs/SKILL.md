---
name: diagnosing-bugs
description: Reproduce and isolate a fault when the user asks to debug a crash, failing check, incorrect result or performance regression.
---

# Diagnosing Bugs

Check the project glossary and relevant architecture decisions. Keep credentials
in the environment. Replace secrets and sensitive headers with `<REDACTED>` in
every command, log and artifact you share.

## 1. Reproduce the reported failure

Find one command that exercises the failing path and checks the exact symptom.
Run it before proposing causes. Show the command and the relevant redacted
output.

- Start with a focused test, an HTTP request, a CLI fixture or a browser flow.
- If needed, replay a sanitized trace, isolate the path in a small harness, try
  generated inputs or compare two versions. Automate a reliable check for `git
  bisect run` when a known good revision exists.
- If a human action is unavoidable, adapt the [interactive
  script](scripts/hitl-loop.template.sh) to capture the result.

Prefer a check that runs unattended in seconds. Isolate the filesystem, clock,
network and random seed where relevant. For intermittent failures, repeat under
controlled conditions and record failures per attempt. Increase the rate in an
isolated environment before drawing conclusions.

If you cannot reproduce the failure, list the attempts and request the smallest
missing input, such as a sanitized trace, access to the affected environment or
approval for temporary instrumentation. Stop short of a diagnosis.

## 2. Reduce the case

Confirm the failure across runs. Save the original scenario and measurement.
Remove one input, step or dependency at a time, rerunning after each change.
Keep what the failure requires.

## 3. Distinguish the causes

Rank three to five plausible causes and state a prediction for each. Share the
list before testing. Continue without waiting unless a decision needs the user.

Test one variable at a time. Prefer a breakpoint or direct inspection. If logs
are necessary, give each temporary probe a searchable prefix such as
`[DEBUG-a4f2]`. For a slowdown, measure a baseline and compare timings, profiles
or query plans before changing code.

## 4. Fix and verify

1. Turn the reduced case into a failing test if it exercises the real sequence
   of calls. If you change code or a fixture to force a failure, diff it
   against a clean copy to confirm the intended change took effect. If no
   suitable test boundary exists, explain the gap and keep the reproduction as
   evidence.
2. Fix the proven cause within the approved scope. Rerun the regression test and
   the full original scenario. Compare intermittent failure rates under the same
   conditions.
3. Remove temporary probes and disposable harnesses. Search for the debug
   prefix. Report the cause, before and after results and any coverage gaps.
   Include the cause in the commit or PR description when requested.
