"""Read-only T3 observations and quota decisions."""

import json
import re
import subprocess
from datetime import UTC, datetime
from pathlib import Path
from urllib.parse import urlsplit

import weekly
from profiles import identifier


class Wait(Exception):
    def __init__(self, reason, kind="blocked", until=None):
        super().__init__(reason)
        self.kind, self.until = kind, until


def call(cfg, *args, body=None):
    try:
        p = subprocess.run(
            [str(Path(cfg["cli"]).expanduser()), *args],
            input=body,
            capture_output=True,
            text=True,
            check=True,
            timeout=25,
        )
        return json.loads(p.stdout)
    except (OSError, ValueError, subprocess.SubprocessError):
        raise Wait("T3 request unavailable or unreadable") from None


def utc(n):
    return datetime.fromtimestamp(n, UTC).isoformat(timespec="seconds")


def stamp(value):
    d = datetime.fromisoformat(value)
    if not d.tzinfo:
        raise ValueError("Time zone missing")
    return d.timestamp()


def occupied(row):
    return any(
        row.get(k)
        for k in ("activeRunId", "pendingBackgroundTasks", "blockedOnThreadWait")
    ) or row["status"] in ("running", "queued", "starting", "preparing", "waiting")


def observe(cfg):
    c, w = cfg["coordinator"], cfg["worker"]
    providers = [a["provider"] for a in w["pool"]]
    results = []
    for role, allowed in [(w, providers), (c, [c["provider"]])]:
        tid = role["thread"]
        data = call(cfg, "thread", "show", tid, "--json", "--messages", "32")
        t = data["thread"]
        if (
            t["threadId"] != tid
            or t["projectId"] != cfg["project"]
            or urlsplit(t["link"]).path.rstrip("/").split("/")[-2:]
            != [cfg["environment"], tid]
            or t["model"] != role["model"]
            or t["providerInstanceId"] not in allowed
            or t["interactionMode"] != "default"
            or t["archived"]
            or t["settled"]
        ):
            raise Wait("Thread identity, mode or selection changed")
        selection = call(cfg, "thread", "configure", tid, "--json")
        opts = {a["id"]: a["value"] for a in selection["options"]}
        if (
            selection["instanceId"] != t["providerInstanceId"]
            or selection["model"] != role["model"]
            or opts != role["options"]
            or len(opts) != len(selection["options"])
        ):
            raise Wait("Changed or inconsistent configuration")
        results.append(data)
    rows = call(cfg, "thread", "list", "--project", cfg["project"], "--json")
    busy = set()
    for data in results:
        t = data["thread"]
        found = [r for r in rows if r["threadId"] == t["threadId"]]
        if len(found) != 1 or any(
            found[0][k] != t[k]
            for k in (
                "projectId",
                "latestRunId",
                "providerInstanceId",
                "model",
                "status",
                "itemCount",
                "snoozed",
                "settled",
            )
        ):
            raise Wait("Thread changed during check")
        row = found[0]
        if (
            row.get("archived")
            or row["waitingForInput"] is not False
            or row["pendingBackgroundTasks"]
            or row.get("pendingQuestionRequestIds")
            or occupied(row)
        ):
            if t["threadId"] == c["thread"]:
                raise Wait("Coordinator busy or waiting for input", "busy")
            busy.add(t["providerInstanceId"])
    busy |= {
        r["providerInstanceId"] for r in rows if occupied(r) or r["waitingForInput"]
    }
    return (*results, busy)


def classify(data, worker):
    t = data["thread"]
    if (
        t["pendingRequestCount"] != 0
        or t.get("waitingForInput")
        or t.get("pendingQuestionRequestIds")
        or occupied(t)
        or not identifier(t["latestRunId"])
    ):
        raise Wait("Unfinished turn or pending input", "busy")
    messages = data["messages"]
    for m in reversed(messages):
        if m["role"] == "user" and m.get("createdBy") == "user":
            if re.search(
                r"(?i)^\s*(?:please\s+)?(?:stop|pause|cancel|disable|hold)\b|\b(?:stop|pause|cancel|disable) (?:the |this )?(?:monitor|worker|automation|scheduler)\b",
                m["text"],
            ):
                raise Wait("User stop", "hold")
            break
    if t["snoozed"] and not (worker and t["status"] == "failed"):
        raise Wait("Snoozed", "busy")
    if t["status"] == "failed" or data.get("error"):
        error = data.get("error")
        if isinstance(error, dict):
            if error.get("runId", t["latestRunId"]) != t["latestRunId"]:
                raise Wait("Unrelated error")
            if re.search(
                r"(?i)\b(?:delegate|child|subagent)\b", str(error.get("message"))
            ):
                raise Wait("Unrelated provider failure", "hold")
            error = error.get("title") or error.get("message")
        if (
            t["status"] == "failed"
            and isinstance(error, str)
            and re.fullmatch(
                r"(?i)usage[_ -]limit[_ -]reached|you['’]ve hit your usage limit\.(?: (?:upgrade|try again).*)?|your workspace is out of credits\. add credits to continue\.?",
                error.strip(),
            )
        ):
            return "quota"
        raise Wait("Unconfirmed failure or interrupted work", "hold")
    last = messages[-1]
    if (
        t["status"] not in ("completed", "idle")
        or last["role"] != "assistant"
        or last["runId"] != t["latestRunId"]
        or not last["text"].strip()
    ):
        raise Wait("Missing final reply or manual interruption", "hold")
    text = re.sub(r"(?i)\s*\[next:\s*\d+m\]\s*$", "", last["text"]).strip()
    if re.search(
        r"(?im)\[hold\]\s*$|\b(?:please (?:confirm|approve)|waiting for (?:your|user) (?:input|approval|permission|decision|reply|answer|confirmation)|need your (?:approval|permission|decision))\b",
        text,
    ):
        raise Wait("Human decision or hold", "hold")
    if text.endswith("?"):
        if not worker or re.search(
            r"(?i)\b(approve|approval|authorize|permission|confirm|decision)\b", text
        ):
            raise Wait("Possible approval or question", "hold")
        return "question"
    return "done"


def weekly_window(row, provider, now, fresh_seconds, proof):
    # A T3 cache entry locates the account, never authorizes a missing session.
    limits = row["limits"]
    window = limits["windows"][0]
    checked = stamp(limits["checkedAt"])
    if (
        row.get("driver") != "codex"
        or window.get("id") != "primary"
        or window.get("windowDurationMins") != 10080
        or checked > now
    ):
        raise Wait("Unverified weekly-only account")
    label = row.get("displayName")
    key = (provider, label)
    if key not in proof:
        try:
            proof[key] = (now, *weekly.read(provider, label))
        except (
            LookupError,
            TypeError,
            AttributeError,
            ValueError,
            OSError,
            EOFError,
            subprocess.SubprocessError,
        ):
            raise Wait("Direct weekly-only verification failed") from None
    observed, percent, reset = proof[key]
    if now - checked <= fresh_seconds:
        cached = window["remainingPercent"]
        if (
            type(cached) not in (float, int)
            or not 0 <= cached <= 100
            or stamp(window["resetsAt"]) != reset
        ):
            raise Wait("Conflicting weekly quota")
        percent = min(percent, cached)
    return {
        "checkedAt": utc(observed),
        "windows": [
            {"kind": "weekly", "remainingPercent": percent, "resetsAt": utc(reset)}
        ],
    }


def capacity(cfg, rows, account, now, waits, proof):
    provider = account["provider"]
    found = [r for r in rows if r["id"] == cfg["environment"] + ":" + provider]
    if len(found) != 1 or not found[0].get("limits"):
        raise Wait("Missing account quota")
    limits = found[0]["limits"]
    windows = limits["windows"]
    sole_week = (
        account is cfg["coordinator"]
        and account.get("weekly_only", False)
        and len(windows) == 1
        and windows[0]["kind"] == "weekly"
    )
    buffer = 60 * cfg["minutes"]["reset_buffer"]
    if sole_week:
        # Preserve a known reset even if the independent read is unavailable.
        cached = windows[0]
        balance = cached["remainingPercent"]
        reset = stamp(cached["resetsAt"])
        if (
            0 <= now - stamp(limits["checkedAt"]) <= cfg["fresh_seconds"]
            and type(balance) in (int, float)
            and 0 <= balance <= account["reserve"]
            and reset > now
        ):
            waits[provider] = max(waits.get(provider, 0), reset + buffer)
        limits = weekly_window(found[0], provider, now, cfg["fresh_seconds"], proof)
        windows = limits["windows"]
    checked = stamp(limits["checkedAt"])
    if not 0 <= now - checked <= cfg["fresh_seconds"]:
        raise Wait("Stale or incomplete quota")
    blocked = []
    for w in windows:
        percent = w["remainingPercent"]
        reset = stamp(w["resetsAt"])
        if type(percent) not in (float, int) or not 0 <= percent <= 100 or reset <= now:
            raise Wait("Invalid or expired quota")
        if percent <= (
            account["reserve"] if sole_week or w["kind"] == "session" else 0
        ):
            blocked.append(reset)
    until = waits.get(provider, 0)
    if now >= until and checked < until - buffer:
        raise Wait("Reading predates the observed reset")
    if blocked:
        waits[provider] = max(waits.get(provider, 0), max(blocked) + buffer)
    # Partial data still imposes a reset buffer when a low balance is known.
    if not sole_week and any(
        sum(w["kind"] == k for w in windows) != 1 for k in ("session", "weekly")
    ):
        raise Wait("Incomplete quota")
    return {
        "provider": provider,
        "reserve": account["reserve"],
        "checked": limits["checkedAt"],
        "windows": [(w["kind"], w["remainingPercent"], w["resetsAt"]) for w in windows],
        "until": waits.get(provider, 0),
        "depleted": bool(blocked),
        "direct_weekly_only": sole_week,
    }


def choose(
    cfg, state, rows, w, busy, now, failed, coordinator_failure=None, proof=None
):
    if proof is None:
        proof = {}
    pool = cfg["worker"]["pool"]
    current = w["providerInstanceId"]
    waits = state.setdefault("waits", {})
    failures = state.setdefault("failures", {})
    accounts = [cfg["coordinator"], *pool]
    readings = {}
    errors = {}
    # A missing coordinator reading must not lose the worker's reset evidence.
    for account in accounts:
        provider = account["provider"]
        try:
            readings[provider] = capacity(cfg, rows, account, now, waits, proof)
        except Wait as exc:
            errors[provider] = exc

    coordinator = cfg["coordinator"]["provider"]
    for provider, run in [
        (current, w["latestRunId"] if failed else None),
        (coordinator, coordinator_failure),
    ]:
        if run and provider in readings:
            if readings[provider]["depleted"]:
                failures[provider] = run
            elif failures.get(provider) != run or not waits.get(provider):
                errors[provider] = Wait("Waiting for verified exhaustion or reset")

    if coordinator in errors:
        raise errors[coordinator]
    c = readings[coordinator]
    if c["until"] > now:
        raise Wait("Coordinator at reserve", "reset", c["until"])
    if coordinator in busy:
        raise Wait("Coordinator account in use", "busy")
    if current in errors:
        raise errors[current]
    source = readings[current]
    if current in busy:
        raise Wait("Worker account in use", "busy")
    if w["snoozed"] and (
        not failed
        or not any(
            p == 0 and abs(stamp(w["snoozedUntil"]) - stamp(r)) <= 1
            for _, p, r in source["windows"]
        )
    ):
        raise Wait("Manual or unverified snooze", "busy")
    if source["until"] <= now:
        return c, source, source
    if not cfg["policy"]["switch"] or not source["depleted"]:
        raise Wait("Worker at reserve or within buffer", "reset", source["until"])
    deadlines = [source["until"]]
    for a in pool:
        if a["provider"] == current:
            continue
        if a["provider"] in errors:
            continue
        target = readings[a["provider"]]
        if target["until"] > now:
            deadlines.append(target["until"])
        elif target["provider"] not in busy:
            return c, source, target
    if len(deadlines) == len(pool):
        raise Wait("Waiting for first available account", "reset", min(deadlines))
    raise Wait("Alternatives busy or unverified")
