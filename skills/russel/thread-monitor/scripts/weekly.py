"""Read a single Codex weekly quota from the coordinator's local T3 account."""

import json
import os
import shutil
import signal
import subprocess
from pathlib import Path

from profiles import load, require


def account(provider, label):
    root = Path(os.environ.get("T3CODE_HOME") or Path.home() / ".t3")
    entry = load(root / "userdata/settings.json")["providerInstances"][provider]
    binary = Path(entry["config"]["binaryPath"])
    home = Path(entry["config"]["homePath"])
    require(
        entry["driver"] == "codex"
        and label
        and entry["displayName"] == label
        and entry["enabled"] is True
        and entry["usageAccess"] == "allowed"
        and binary.is_absolute()
        and str(binary) == shutil.which("codex")
        and home.is_absolute()
        and home.is_dir()
        and home.resolve() == home
        and home.stat().st_uid == os.getuid(),
        "local Codex account",
    )
    return binary, home


def request(binary, home):
    def timeout(*_):
        raise TimeoutError

    env = {
        "HOME": str(Path.home()),
        "CODEX_HOME": str(home),
        "PATH": os.defpath,
        "LANG": "C.UTF-8",
    }
    with subprocess.Popen(
        [binary, "app-server", "--stdio"],
        env=env,
        cwd=Path.home(),
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
        text=True,
    ) as proc:

        def send(message):
            print(json.dumps(message), file=proc.stdin, flush=True)
            if "id" not in message:
                return
            for line in proc.stdout:
                reply = json.loads(line)
                if reply.get("id") == message["id"] and "method" not in reply:
                    return reply["result"]
            raise EOFError

        previous = signal.signal(signal.SIGALRM, timeout)
        try:
            signal.alarm(12)
            send(
                {
                    "method": "initialize",
                    "id": 1,
                    "params": {
                        "clientInfo": {"name": "thread_monitor", "version": "1"}
                    },
                }
            )
            send({"method": "initialized"})
            return send(
                {
                    "method": "account/rateLimits/read",
                    "id": 2,
                    "params": {"excludeResetCreditDetails": True},
                }
            )
        finally:
            signal.alarm(0)
            signal.signal(signal.SIGALRM, previous)
            proc.stdin.close()
            try:
                proc.wait(timeout=2)
            except subprocess.TimeoutExpired:
                proc.kill()


def read(provider, label):
    binding = account(provider, label)
    data = request(*binding)
    require(binding == account(provider, label), "unchanged Codex account")
    snapshot = data["rateLimitsByLimitId"]["codex"]
    window = snapshot["primary"]
    used = window["usedPercent"]
    require(
        data["ordinaryUsageAllowed"] is True
        and data["rateLimits"] == snapshot
        and snapshot["limitId"] == "codex"
        and snapshot["secondary"] is None
        and snapshot["spendControlReached"] is False
        and snapshot["rateLimitReachedType"] is None
        and snapshot["individualLimit"] is None
        and window["windowDurationMins"] == 10080
        and type(used) in (float, int)
        and 0 <= used <= 100
        and type(window["resetsAt"]) is int,
        "explicit weekly-only Codex reading",
    )
    return 100 - used, window["resetsAt"]
