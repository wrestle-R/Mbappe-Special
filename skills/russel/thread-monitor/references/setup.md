# Set up a monitor

Use Linux with Python 3.11+, a trusted T3 Code CLI connected to the intended
environment and a coordinator with T3 read, limits and send tools. Switching
also requires configuration and organization tools. The CLI must support JSON thread reads,
read-only configuration lookup, cached limits and message input via stdin
(`t3 thread send THREAD - --json`). Both roles must already
have a completed exchange in the same project. Check that no other scheduler
owns either role. The loop runs in the foreground while the terminal stays
open. It does not register a service or survive a reboot.

## Create a private profile

Run these from the installed skill directory. Replace the example name as needed.

```sh
python3 scripts/monitor.py list
python3 scripts/monitor.py init exports
```

Edit the printed JSON file outside Git. Use lowercase names starting with a
letter and up to 48 letters, digits or hyphens. Keep permissions at 600.
Profiles live under `~/.config/thread-monitor`, runtime state under
`~/.local/state/thread-monitor`. Both honor XDG overrides. Keep one profile
per pair. Retain its state across restarts. Never put credentials in profiles.
The message, brief, helper and quota evidence go to the coordinator.

Use these read-only commands with the selected CLI. Use the provider instance
ID, not its display name. The thread link must end in the environment and
thread IDs. Convert each option list to an object keyed by option ID.

```sh
t3 thread list --project PROJECT --json
t3 thread show THREAD --json --messages 32
t3 thread configure THREAD --json
t3 usage limits
```

- Set `cli` to `t3` or the absolute path to the matching executable.
  Check `t3 usage limits --help` for cached subscription limits. Unsupported
  builds and unverified quotas block dispatch. Both windows are required
  unless the coordinator has the explicit exception below.
  The loop rereads the T3 cache on each eligible check. Refresh through the
  trusted provider if T3 stops updating it. There is no login or reset action.
- Keep `owner` set to `standalone` for new monitors. Set both thread IDs,
  models and complete options. Give the coordinator its own provider.
  List allowed worker providers in preference order and each session
  reserve as an integer from 0 to 99. Require remaining capacity above that
  percentage and strictly positive capacity in every other window.
- Set `goal` to the outcome and stop condition, `message` to the focus of
  each check and `policy.instructions` to worker restrictions. The latest
  human request takes priority. A helper is optional guidance for the worker.
  Use `null` or an object such as
  `{"provider":"sandbox","model":"example-test-model"}`.
- For reports only, set `assign` and `switch` to false. For guarded failover
  set both to true and supply at least two worker accounts. With
  `follow_manual` enabled, verified changes inside the pool are accepted.
  Otherwise a change from the first verified selection or a later authorized
  handoff puts work on hold.
- Choose whole minutes from 1 to 1440 for `busy`, `small`, `idle`, `blocked`,
  `reset_buffer` and alert delay. Choose 30 to 300 for `fresh_seconds`.
  Optional `notify-send` alerts give a short reason for persistent delays
  such as stale readings or a quota reset. They omit names, chat text and
  raw errors. The next acknowledged check triggers one recovery alert.
  Notifications may appear on a shared screen.

## Weekly-only coordinators

Leave `coordinator.weekly_only` false unless the user explicitly allows
this for a local Codex coordinator. Set it to true only when the coordinator
can use a single seven-day window. Its reserve applies to that window.
Workers always require fresh session and weekly readings.

This option requires the trusted local T3 installation with its
`userdata/settings.json` under `T3CODE_HOME` (default `~/.t3`). Verify
that the coordinator entry points to its own account directory and the
absolute path of `codex` on PATH. The provider must allow usage reads.
When T3 lists only a primary seven-day window, preview and eligible checks
verify the account mapping and ask the local Codex app server for
`account/rateLimits/read`. This reads usage without invoking a model.
A cached weekly reading alone cannot authorize a check.

Both Codex quota records must agree, permit ordinary usage and explicitly
show no secondary window. When the cache is fresh, the lower balance wins
and the reset times must agree. If a session limit returns, the standard
checks apply. Missing evidence or unsupported versions block the check.

## Preview and control

```sh
python3 scripts/monitor.py validate exports
python3 scripts/monitor.py preview exports
python3 scripts/monitor.py inspect exports
```

Preview reads T3 and prints a proposed message or a blocker. Keep it private.
It sends nothing. The live loop checks again. After explicit activation approval
run the first command in a dedicated terminal. Use the others as needed from a
second terminal in the same directory.

```sh
python3 scripts/monitor.py start exports --activate
python3 scripts/monitor.py pause exports --activate
python3 scripts/monitor.py resume exports --activate
python3 scripts/monitor.py stop exports --activate
```

Pause and stop prevent future checks. They cannot recall an in-flight send.
Inspect to verify the loop has exited after stop. Start again after a stop or
reboot. Stop before editing a running profile. The loop locks both threads
locally and records the observed worker run before dispatch. Do not run
another scheduler or use a second state directory for the same pair.

The loop waits locally while busy. The coordinator ends its reply with
`[small]` or `[idle]` to select the next interval measured from dispatch.
The loop looks for that reply after the small interval. It skips previously
reviewed work until a new worker run appears. Use `[hold]` for completion,
a real decision or a stop. Holds exit the loop. Inspect the thread histories
before clearing a hold with resume, then start explicitly. Resolve any missed
assignment manually in the coordinator. Uncertain sends are never replayed.
The CLI cannot atomically check and send. A question or new turn arriving
in that final gap could receive the message. Avoid concurrent use of the
coordinator and pause before taking over.

## Account changes

Keep the current provider until a fresh window hits its reserve. Consider
alternatives in order, excluding busy project peers. If all are depleted,
wait until the first account clears all its blocked windows plus the buffer.
A coordinator shortage always waits. Recheck quotas after the wait.
After a terminal quota failure, require a low reading for that exact run.
To reuse the account, require a new reading taken after the observed reset
and wait out the buffer. If the failure was never confirmed, inspect it
manually. An ambiguous coordinator delivery always needs review.

The script never writes a provider setting. For a proposed switch, the
coordinator must re-read the exact run, latest human instructions, both
selections, pending work, peer usage and fresh limits before acting. Verify
the source is still depleted and only the proposed target is eligible for
this handoff. Check model and option support. For a failed run require
terminal provider quota evidence in that run's activity. Leave manual
snoozes alone. Only lift an automatic quota snooze after checking its origin
at failure, the matching reset and absence of later manual changes.

Change only the worker instance with `t3_thread_configure`, preserving
model and options. Read it back. Recheck all guards and the deadline before
one `t3_thread_send` with the supplied key on the original worker. Stop on
ambiguity. These final decisions depend on the coordinator following its
instructions. Project peer checks cannot account for usage outside the project.

## Existing installations

A trusted local installation can set `owner` to `existing` with an adjacent
private `NAME.link` JSON file containing `profile` (the script's `digest` of
the validated profile) and `adapter` (absolute path to an owner-controlled
Python script). The adapter receives one action argument. Inspect its source
before use. It must verify service identity, keep preview and inspect read-only
and honor manual stops. Existing profiles never start the standalone loop.
Controls and timing come from the existing service. Never download bindings
or adapters from an untrusted source.
