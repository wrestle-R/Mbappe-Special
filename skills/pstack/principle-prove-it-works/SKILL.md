---
name: principle-prove-it-works
description: Verify a change, installation, build or release directly before reporting that it works.
---

# Prove It Works

Name the result the user expects. Check it on the exact revision, build or
environment you intend to report.

## Choose direct evidence

- For a fix, rerun the original failing case.
- For a service, check the live process and exercise the affected endpoint.
- For an installation, launch the installed version and use the changed feature.
- For a release, verify the artifact available from the intended channel.

If observations disagree, first check that the probe targets the right version
and reads current data. Treat cached images, timestamps and another agent's
report as leads.

## Report the result

Reuse existing checks. Script a repeatable check when it materially improves
confidence. Small prose edits rarely need a new harness.

Show the result and any gaps. Keep evidence available for inspection. Commit
evidence only when authorized and the work needs a lasting audit trail.
