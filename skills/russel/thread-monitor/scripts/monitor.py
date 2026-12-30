"""Foreground T3 monitor. Only an explicitly activated loop can send."""

import argparse
import fcntl
import hashlib
import json
import os
import subprocess
import sys
import tempfile
import time
import uuid
from contextlib import ExitStack
from pathlib import Path

from checks import Wait, call, choose, classify, observe, utc
from checks import stamp as iso_time
from profiles import CONFIG, STATE, init, load, path_for, profile, require


def write(path, obj):
    with tempfile.NamedTemporaryFile(mode="w", dir=path.parent, delete=False) as f:
        json.dump(obj, f)
        f.flush()
        os.fsync(f.fileno())
    os.replace(f.name, path)
    fd = os.open(path.parent, os.O_DIRECTORY)
    try:
        os.fsync(fd)
    finally:
        os.close(fd)


def delay_reason(reason):
    # Never display provider output, user text, paths or account names.
    if reason in {
        "Missing account quota",
        "Stale or incomplete quota",
        "Invalid or expired quota",
        "Incomplete quota",
        "Direct weekly-only verification failed",
        "Conflicting weekly quota",
        "Unverified weekly-only account",
        "Reading predates the observed reset",
        "Coordinator at reserve",
        "Worker at reserve or within buffer",
        "Waiting for first available account",
        "Waiting for verified exhaustion or reset",
        "Alternatives busy or unverified",
        "Evidence about to expire",
        "Changed during preflight",
        "Thread identity, mode or selection changed",
        "Changed or inconsistent configuration",
        "Thread changed during check",
        "Coordinator, deadline or local controls changed",
        "Incomplete T3 response",
        "T3 request unavailable or unreadable",
        "Unrelated error",
    }:
        return reason
    return "Could not verify the next check"


def alert(recovered, reason):
    try:
        subprocess.run(
            [
                "notify-send",
                "--hint=boolean:transient:true",
                "Thread monitor",
                "Checks resumed"
                if recovered
                else f"Checks delayed. {delay_reason(reason)}. Retrying automatically.",
            ],
            check=True,
            capture_output=True,
            timeout=5,
        )
        return True
    except (OSError, subprocess.SubprocessError):
        return False


def update(state, cfg, now, reason, kind, until=None):
    state["reason"] = reason
    state["next"] = until or now + 60 * cfg["minutes"].get(
        kind, cfg["minutes"]["blocked"]
    )
    if kind == "hold":
        state["hold"] = True
    if kind not in ("blocked", "reset"):
        state.pop("since", None)
    if cfg["alerts"]["enabled"]:
        if kind in ("blocked", "reset") and not state.get("alert"):
            due = state.setdefault("since", now) + cfg["alerts"]["after_minutes"] * 60
            if now < due:
                state["next"] = min(state["next"], due)
            else:
                state["alert"] = True
                return False
        elif kind == "receipt" and state.pop("alert", False):
            return True
    return None


def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True).encode()).hexdigest()


def prompt(cfg, marker, w, kind, quotas, deadline):
    coordinator, source, target = quotas
    quota_rule = "Require fresh session and weekly readings for both roles."
    if coordinator["direct_weekly_only"]:
        quota_rule = "Codex directly confirmed only a weekly window for the coordinator. Apply its reserve to that window. Honor any reported session limit. Workers always need both windows."
    run = w["latestRunId"]
    key = digest([cfg["environment"], w["threadId"], run])
    action = "STATUS ONLY. No assignment, change or worker message."
    if cfg["policy"]["assign"]:
        action = f"""If the task is unfinished, give one tailored next step or answer a routine question from context. Use t3_thread_send once on this same worker in this environment with clientRequestId=monitor-{key}. Preserve context. Do not retry. Follow the safety instructions below."""
        if kind == "quota":
            action += " Confirm the exact run's terminal provider quota failure in activity. Exclude delegate errors, unrelated failures and generic rate limits before resuming the checkpoint."
        if source != target:
            settings = {
                "instanceId": target["provider"],
                "model": cfg["worker"]["model"],
                "options": cfg["worker"]["options"],
            }
            action += f"""
Only if this source remains depleted or at reserve and this target is eligible, change just this worker via t3_thread_configure with modelSelection={json.dumps(settings)}. Verify model and options support before changing, then read back every setting. Stop on partial success. No other switch. Do this before the assignment."""
        if w["snoozed"]:
            action += f"""
Possible quota snooze ending {w["snoozedUntil"]}. Before acting verify automatic origin at this failure from activity, exact reset within one second and no later manual snooze. If ambiguous, stop. Only for that verified automatic snooze may you unsnooze this worker via t3_thread_organize and verify the result."""
    return f"""{marker}
Scheduled check for environment {cfg["environment"]}, project {cfg["project"]}, coordinator {cfg["coordinator"]["thread"]}, worker {w["threadId"]}, observed run {run} ({kind}). Deadline {utc(deadline)}.
Read the latest human goals, corrections and stops here, then t3_thread_read the worker's recent instructions, results, questions and status. Use the latest human goal over this starting brief. Check previous assignments. No implementation here.
Goal: {cfg["goal"]}
Focus: {cfg["message"]}
Worker constraints to relay: {cfg["policy"]["instructions"]}
Optional worker helper for isolated tests or discovery only: {json.dumps(cfg["helper"])}. Do not delegate here.
{action}
Mandatory guards override the brief. Only a switch explicitly described above is authorized. Before any change or send, re-read both threads and worker configuration, project peers and usage limits. Require the exact observed run, source (or your verified switch), project, environment, worker model {cfg["worker"]["model"]} and options {json.dumps(cfg["worker"]["options"])}. Verify the coordinator still uses provider {cfg["coordinator"]["provider"]}, model {cfg["coordinator"]["model"]} and options {json.dumps(cfg["coordinator"]["options"])}. Require unchanged reset windows and fresh readings within {cfg["fresh_seconds"]} seconds with available accounts above session reserves and positive other windows. {quota_rule} Evidence [coordinator, source, target] with [kind, remaining %, reset] windows: {json.dumps(quotas)}
Stop on expired deadline, unverified data, conflicts, active or queued worker work, shared busy accounts, prior assignment, pending input, approval, manual stop or snooze. Never switch the coordinator, change authentication, spend resets, infer permission or create another worker. Ask the user only for a genuine decision. Give a short progress report. End with [small] for a short check, [idle] for normal cadence, or [hold] for completion, cancellation, ambiguity or a human decision."""


def receipt(state, coord, cfg):
    marker = state.get("pending")
    if not marker:
        return
    messages = coord["messages"]
    matches = [
        m for m in messages if m["role"] == "user" and m["text"].startswith(marker)
    ]
    if len(matches) != 1:
        raise Wait("Uncertain delivery. Inspect coordinator history", "hold")
    replies = [
        m["text"].strip()
        for m in messages
        if m["role"] == "assistant" and m["runId"] == matches[0]["runId"]
    ]
    if (
        coord["thread"]["status"] == "failed"
        or not replies
        or replies[-1].endswith("[hold]")
    ):
        raise Wait("Review coordinator reply", "hold")
    if not replies[-1].endswith(("[small]", "[idle]")):
        raise Wait("Missing check acknowledgement", "hold")
    state.pop("pending")
    delay = cfg["minutes"]["small" if replies[-1].endswith("[small]") else "idle"]
    raise Wait("Coordinator replied", "receipt", state["sent"] + 60 * delay)


def plan(cfg, state, clock, proof=None):
    worker, coord, busy = observe(cfg)
    coordinator_kind = classify(coord, False)
    receipt(state, coord, cfg)
    kind = classify(worker, True)
    w = worker["thread"]
    provider = w["providerInstanceId"]
    state.setdefault("provider", provider)
    if (
        provider != state["provider"]
        and provider != state.get("target")
        and not cfg["policy"]["follow_manual"]
    ):
        raise Wait("Worker selection changed", "hold")
    state["provider"] = provider
    if provider == state.get("target"):
        state.pop("target", None)
    if provider in busy:
        raise Wait("Worker or account busy", "busy")
    if state.get("reviewed") == w["latestRunId"]:
        raise Wait("Already reviewed this worker run", "idle")
    rows = call(cfg, "usage", "limits")["accounts"]
    failure = coord["thread"]["latestRunId"] if coordinator_kind == "quota" else None
    quotas = choose(cfg, state, rows, w, busy, clock(), kind == "quota", failure, proof)
    return worker, coord, kind, quotas


def expiry(cfg, quotas, now):
    deadline = min(
        now + 240,
        *[
            min(
                int(iso_time(q["checked"])) + cfg["fresh_seconds"],
                *(iso_time(r) for _, _, r in q["windows"]),
            )
            for q in quotas
        ],
    )
    if deadline - now < 20:
        raise Wait("Evidence about to expire")
    return deadline


def tick(cfg, state, save, allowed, clock=time.time, notify=alert):
    try:
        # Only reuse direct evidence within this check, never across ticks.
        proof = {}
        a = plan(cfg, state, clock, proof)
        b = plan(cfg, state, clock, proof)
        if a != b:
            raise Wait("Changed during preflight")
        worker, coord, kind, quotas = b
        w = worker["thread"]
        now = clock()
        marker = "[monitor " + uuid.uuid4().hex + "]"
        deadline = expiry(cfg, quotas, now)
        body = prompt(cfg, marker, w, kind, quotas, deadline)
        tid = cfg["coordinator"]["thread"]
        # The CLI can queue a message or answer a question. Check last, then journal before I/O.
        if (
            call(cfg, "thread", "show", tid, "--json", "--messages", "32") != coord
            or not allowed()
            or deadline - clock() < 20
        ):
            raise Wait("Coordinator, deadline or local controls changed")
        state.update(
            pending=marker,
            reviewed=w["latestRunId"],
            provider=w["providerInstanceId"],
            target=quotas[2]["provider"] if cfg["policy"]["assign"] else None,
            sent=now,
        )
        save(state)
        if not allowed() or clock() >= deadline:
            raise Wait("Dispatch interrupted", "hold")
        call(cfg, "thread", "send", tid, "-", "--json", body=body)
        notice = update(
            state,
            cfg,
            clock(),
            "Check sent",
            "sent",
            clock() + 60 * cfg["minutes"]["small"],
        )
    except Wait as e:
        notice = update(state, cfg, clock(), str(e), e.kind, e.until)
    except (KeyError, TypeError, ValueError, AttributeError, IndexError, OverflowError):
        notice = update(state, cfg, clock(), "Incomplete T3 response", "blocked")
    # Journal before external effects, including local notifications.
    save(state)
    if notice is not None and allowed():
        delivered = notify(notice, state["reason"])
        if not delivered and not notice:
            state.pop("alert", None)
            save(state)


def identity(cfg):
    return {
        cfg["environment"] + "/" + cfg[k]["thread"] for k in ("worker", "coordinator")
    }


def conflicts(name, cfg):
    for path in CONFIG.glob("*.json"):
        if path.stem != name:
            require(
                identity(cfg).isdisjoint(identity(profile(path.stem))),
                "thread already bound to another profile",
            )


def lock(stack, key):
    file = stack.enter_context((STATE / (digest(key) + ".lock")).open("a"))
    fcntl.flock(file, fcntl.LOCK_EX | fcntl.LOCK_NB)


def run(name, cfg, folder):
    statefile = folder / "state.json"
    control = folder / "control"
    with ExitStack() as stack:
        for key in [name, *sorted(identity(cfg))]:
            lock(stack, key)
        conflicts(name, cfg)
        state = load(statefile) if statefile.exists() else {}
        binding = digest(
            [
                cfg["environment"],
                cfg["project"],
                cfg["coordinator"]["thread"],
                cfg["worker"]["thread"],
            ]
        )
        require(
            state.get("binding", binding) == binding,
            "changed thread binding, use a new profile",
        )
        require(not state.get("hold"), "hold, inspect and resume first")
        state["binding"] = binding
        require(not control.exists() or load(control) != "pause", "paused monitor")
        write(control, "run")

        def allowed():
            return (
                load(control) == "run"
                and profile(name) == cfg
                and not linked(name).exists()
            )

        while True:
            mode = load(control)
            if mode == "stop":
                return
            if (
                mode == "run"
                and not state.get("hold")
                and time.time() >= state.get("next", 0)
            ):
                require(allowed(), "changed profile, restart explicitly")
                tick(cfg, state, lambda s: write(statefile, s), allowed)
            if state.get("hold"):
                return
            time.sleep(1)


def linked(name):
    return path_for(name).with_suffix(".link")


def existing(name, cfg, action):
    """Only delegate to a separately installed owner. Never create a second loop."""
    file = linked(name)
    require(
        file.stat().st_uid == os.getuid()
        and not file.stat().st_mode & 0o077
        and not file.is_symlink(),
        "private binding permissions",
    )
    ref = load(file)
    require(ref["profile"] == digest(cfg), "existing service profile changed")
    adapter = Path(ref["adapter"])
    require(
        adapter.is_absolute()
        and adapter.stat().st_uid == os.getuid()
        and not adapter.stat().st_mode & 0o022
        and not adapter.is_symlink(),
        "trusted owner adapter",
    )
    subprocess.run([sys.executable, "-I", str(adapter), action], check=True, timeout=30)


def main():
    os.umask(0o077)
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "action",
        choices=[
            "list",
            "init",
            "validate",
            "preview",
            "start",
            "inspect",
            "pause",
            "resume",
            "stop",
        ],
    )
    p.add_argument("name", nargs="?")
    p.add_argument("--activate", action="store_true")
    args = p.parse_args()
    name, action = args.name, args.action
    if action == "list":
        for path in sorted(CONFIG.glob("*.json")):
            print(path.stem, profile(path.stem)["owner"])
        return
    require(name, "profile name")
    if action == "init":
        print(init(name))
        return
    cfg = profile(name)
    if action == "validate":
        print("Valid profile")
        return
    if action in ("start", "resume", "pause", "stop"):
        require(args.activate, "explicit --activate for controls")
    if cfg["owner"] == "existing" or linked(name).exists():
        require(
            cfg["owner"] == "existing" and linked(name).exists(),
            "missing or mismatched private binding",
        )
        existing(name, cfg, action)
        return
    folder = STATE / name
    statefile = folder / "state.json"
    state = load(statefile) if statefile.exists() else {}
    if action == "preview":
        conflicts(name, cfg)
        if state.get("hold"):
            raise Wait("Held for manual review")
        worker, _coord, kind, quotas = plan(cfg, state, time.time)
        print("Eligible at snapshot. Preview only.")
        print(
            prompt(
                cfg,
                "[preview]",
                worker["thread"],
                kind,
                quotas,
                expiry(cfg, quotas, time.time()),
            )
        )
        return
    control = folder / "control"
    if action == "inspect":
        running = False
        if folder.exists():
            with ExitStack() as stack:
                try:
                    lock(stack, name)
                except BlockingIOError:
                    running = True
        print(
            json.dumps(
                {
                    "running": running,
                    "control": load(control) if control.exists() else "none",
                    "reason": state.get("reason"),
                    "next": utc(state["next"]) if state.get("next") else None,
                    "hold": state.get("hold", False),
                    "receipt_pending": bool(state.get("pending")),
                }
            )
        )
        return
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    if action == "start":
        run(name, cfg, folder)
    elif action == "resume":
        if state.get("hold"):
            with ExitStack() as stack:
                lock(stack, name)
                state.pop("hold")
                state.pop("pending", None)
                state["next"] = 0
                write(statefile, state)
                write(control, "stop")
                print(
                    "Hold cleared. Start explicitly. The reviewed run will not be replayed."
                )
        else:
            require(control.exists() and load(control) == "pause", "paused monitor")
            write(control, "run")
    else:
        write(control, action)


if __name__ == "__main__":
    try:
        main()
    except Wait as e:
        sys.exit("Blocked: " + str(e))
    except BlockingIOError:
        sys.exit("Monitor already running")
    except (
        OSError,
        subprocess.SubprocessError,
        KeyError,
        TypeError,
        AttributeError,
        IndexError,
        ValueError,
    ) as e:
        sys.exit(
            str(e)
            if type(e) is ValueError
            else "Check CLI, local files and profile format"
        )
