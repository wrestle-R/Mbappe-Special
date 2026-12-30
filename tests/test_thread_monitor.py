"""Scripted T3 replies. No calls to installed providers or notification tools."""

import json
import sys
import tempfile
import unittest
from copy import deepcopy
from pathlib import Path
from unittest.mock import patch

SKILL = Path(__file__).resolve().parents[1] / "skills/russel/thread-monitor"
sys.path.insert(0, str(SKILL / "scripts"))
import monitor as m
import profiles


def snapshot(cfg, role, provider, run):
    tid = role["thread"]
    return {
        "thread": {
            "threadId": tid,
            "projectId": cfg["project"],
            "providerInstanceId": provider,
            "model": role["model"],
            "latestRunId": run,
            "status": "completed",
            "interactionMode": "default",
            "link": f"https://example.org/threads/{cfg['environment']}/{tid}",
            "itemCount": 2,
            "archived": False,
            "settled": False,
            "snoozed": False,
            "pendingRequestCount": 0,
            "activeRunId": None,
            "waitingForInput": False,
            "pendingBackgroundTasks": [],
        },
        "messages": [{"role": "assistant", "runId": run, "text": "Ready."}],
    }


class Replay(unittest.TestCase):
    def setUp(self):
        self.cfg = profiles.load(SKILL / "assets/profile.json")
        self.c = self.cfg["coordinator"]
        self.w = self.cfg["worker"]
        self.coord = snapshot(self.cfg, self.c, "planner", "brief")
        self.worker = snapshot(self.cfg, self.w, "work-a", "first")
        self.now = 2000000000
        self.state = {}
        self.sent = []
        self.alerts = []
        self.peers = []
        self.rows = [self.quota(x) for x in ("planner", "work-a", "work-b")]

    def quota(self, p):
        return {
            "id": self.cfg["environment"] + ":" + p,
            "limits": {
                "checkedAt": m.utc(self.now),
                "windows": [
                    {"kind": k, "remainingPercent": 80, "resetsAt": m.utc(self.now + d)}
                    for k, d in (("session", 3600), ("weekly", 7200))
                ],
            },
        }

    def fake(self, cfg, *args, body=None):
        if args == ("usage", "limits"):
            return {"accounts": deepcopy(self.rows)}
        if args[:2] == ("thread", "list"):
            rows = deepcopy([self.coord["thread"], self.worker["thread"], *self.peers])
            for row in rows:
                for key in ("archived", "activeRunId", "pendingRequestCount"):
                    row.pop(key, None)
            return rows
        data = self.coord if args[2] == self.c["thread"] else self.worker
        if args[:2] == ("thread", "show"):
            return deepcopy(data)
        if args[:2] == ("thread", "configure"):
            self.assertEqual(args[3:], ("--json",))
            t = data["thread"]
            return {
                "instanceId": t["providerInstanceId"],
                "model": t["model"],
                "options": [],
            }
        self.assertEqual(args, ("thread", "send", self.c["thread"], "-", "--json"))
        self.assertIn("pending", self.persisted)
        self.sent.append(body)
        return {}

    def tick(self, side=None):
        with (
            patch("checks.call", side or self.fake),
            patch("monitor.call", side or self.fake),
        ):
            m.tick(
                self.cfg,
                self.state,
                lambda s: setattr(self, "persisted", deepcopy(s)),
                lambda: True,
                lambda: self.now,
                lambda flag, reason: self.alerts.append(flag) or True,
            )
        self.state = json.loads(json.dumps(self.persisted))

    def reply(self, hint="[small]"):
        run = "check" + str(len(self.sent))
        self.coord["thread"]["latestRunId"] = run
        self.coord["messages"] = [
            {"role": "user", "text": self.sent[-1], "runId": run},
            {"role": "assistant", "text": "Report\n" + hint, "runId": run},
        ]

    def test_two_cycles_and_manual_switch(self):
        self.tick()
        self.assertIn(self.cfg["message"], self.sent[0])
        self.reply()
        self.tick()
        self.assertEqual(self.state["next"], self.now + 120)
        self.now += 120
        self.tick()
        self.assertEqual(len(self.sent), 1)
        self.worker = snapshot(self.cfg, self.w, "work-b", "next")
        self.tick()
        self.assertEqual(len(self.sent), 2)
        self.assertIn("work-b", self.sent[-1])
        self.reply("[hold]")
        self.tick()
        self.assertTrue(self.state["hold"])

    def test_different_profile_status_only(self):
        self.cfg.update(
            goal="Check page numbers",
            message="Report missing pages",
            helper={"provider": "extra", "model": "example-helper"},
        )
        self.cfg["policy"].update(assign=False, follow_manual=False)
        self.cfg["minutes"]["idle"] = 7
        self.c["thread"] = "editor"
        self.w["thread"] = "writer"
        self.coord = snapshot(self.cfg, self.c, "planner", "brief")
        self.worker = snapshot(self.cfg, self.w, "work-a", "sample")
        profiles.validate(self.cfg)
        self.tick()
        self.assertIn("STATUS ONLY", self.sent[0])
        self.assertIn("missing pages", self.sent[0])
        self.assertNotIn("t3_thread_send", self.sent[0])
        self.reply("[idle]")
        self.tick()
        self.assertEqual(self.state["next"], self.now + 420)
        self.now += 420
        self.worker = snapshot(self.cfg, self.w, "work-b", "edit")
        self.tick()
        self.assertTrue(self.state["hold"])
        self.assertEqual(len(self.sent), 1)

    def test_guarded_recovery_and_no_repeat(self):
        self.cfg["policy"].update(switch=True, follow_manual=False)
        self.worker["thread"].update(
            status="failed", snoozed=True, snoozedUntil=m.utc(self.now + 3601)
        )
        self.worker["error"] = {"title": "Usage limit reached", "runId": "first"}
        self.rows[1]["limits"]["windows"][0]["remainingPercent"] = 0
        self.tick()
        self.assertIn("t3_thread_organize", self.sent[0])
        self.assertIn('"instanceId": "work-b"', self.sent[0])
        self.assertIn("first", self.sent[0])
        self.reply()
        self.worker = snapshot(self.cfg, self.w, "work-b", "first")
        self.tick()
        self.tick()
        self.assertEqual(len(self.sent), 1)
        self.worker = snapshot(self.cfg, self.w, "work-b", "recovered")
        self.tick()
        self.assertEqual(len(self.sent), 2)

    def test_quota_failure_needs_reset_proof(self):
        self.worker["thread"]["status"] = "failed"
        self.worker["error"] = "Usage limit reached"
        self.tick()
        self.assertFalse(self.sent)
        self.rows[1]["limits"]["windows"][0]["remainingPercent"] = 0
        self.tick()
        self.assertEqual(self.state["next"], self.now + 3780)
        self.now += 3781
        self.rows = [self.quota(p) for p in ("planner", "work-a", "work-b")]
        self.tick()
        self.assertEqual(len(self.sent), 1)
        self.assertNotIn("modelSelection=", self.sent[0])

    def test_pre_reset_reading_cannot_prove_recovery(self):
        self.cfg["fresh_seconds"] = 300
        self.worker["thread"]["status"] = "failed"
        self.worker["error"] = "Usage limit reached"
        self.rows[1]["limits"]["windows"][0]["remainingPercent"] = 0
        self.tick()
        self.now += 3785
        self.rows = [self.quota(p) for p in ("planner", "work-a", "work-b")]
        self.rows[1]["limits"]["checkedAt"] = m.utc(self.now - 190)
        self.tick()
        self.assertFalse(self.sent)
        self.rows[1] = self.quota("work-a")
        self.tick()
        self.assertEqual(len(self.sent), 1)

    def test_routine_question_and_changed_source(self):
        self.worker["messages"][-1]["text"] = "Which sample file should I use?"
        self.tick()
        self.assertIn("(question)", self.sent[0])
        self.setUp()
        self.cfg["policy"]["switch"] = True
        self.rows[1]["limits"]["windows"][0]["remainingPercent"] = 0

        def recovered(cfg, *args, **kwargs):
            result = self.fake(cfg, *args, **kwargs)
            if args == ("usage", "limits"):
                self.rows[1] = self.quota("work-a")
            return result

        self.tick(recovered)
        self.assertFalse(self.sent)

    def test_alert_deadline_and_coordinator_busy(self):
        self.cfg["alerts"].update(enabled=True, after_minutes=1)
        self.coord["thread"]["status"] = "running"
        self.tick()
        self.now += 600
        self.tick()
        self.assertFalse(self.alerts)
        self.coord["thread"]["status"] = "completed"
        self.tick()
        self.assertEqual(self.state["next"], self.now + 60)
        self.now += 60
        self.tick()
        self.assertEqual(self.alerts, [False])

    def test_worker_reset_while_coordinator_unavailable(self):
        self.worker["thread"]["status"] = "failed"
        self.worker["error"] = "Usage limit reached"
        self.rows[1]["limits"]["windows"][0]["remainingPercent"] = 0
        self.rows[0]["limits"]["windows"].pop()
        self.tick()
        self.assertFalse(self.sent)
        self.now += 3781
        self.rows = [self.quota(p) for p in ("planner", "work-a", "work-b")]
        self.tick()
        self.assertEqual(len(self.sent), 1)

    def test_coordinator_failure_requires_confirmed_reset(self):
        self.coord["thread"]["status"] = "failed"
        self.coord["error"] = "Usage limit reached"
        self.tick()
        self.assertFalse(self.sent)
        self.assertFalse(self.state.get("hold"))
        self.rows[0]["limits"]["windows"][0]["remainingPercent"] = 0
        self.tick()
        self.assertEqual(self.state["next"], self.now + 3780)
        self.now += 3781
        self.rows = [self.quota(p) for p in ("planner", "work-a", "work-b")]
        self.tick()
        self.assertEqual(len(self.sent), 1)

    def test_partial_quota_still_imposes_reset_buffer(self):
        self.rows[0]["limits"]["windows"].pop()
        self.rows[0]["limits"]["windows"][0]["remainingPercent"] = 0
        self.tick()
        self.now += 3605
        self.rows = [self.quota(p) for p in ("planner", "work-a", "work-b")]
        self.tick()
        self.assertFalse(self.sent)
        self.assertEqual(self.state["next"], self.now + 175)

    def test_human_hold_and_busy_worker_do_not_hide_receipt(self):
        self.tick()
        self.reply("[hold]")
        self.worker["thread"].update(status="running", activeRunId="task")
        self.tick()
        self.assertTrue(self.state.get("hold"))
        self.assertEqual(len(self.sent), 1)

    def test_no_switch_on_generic_failure_or_waiting_peer(self):
        self.peers = [
            {
                "threadId": "elsewhere",
                "providerInstanceId": "work-a",
                "status": "waiting",
                "waitingForInput": False,
            }
        ]
        self.tick()
        self.assertFalse(self.sent)
        self.peers.clear()
        self.worker["thread"]["status"] = "failed"
        self.worker["error"] = "rate limit, try later"
        self.rows[1]["limits"]["windows"][0]["remainingPercent"] = 0
        self.cfg["policy"]["switch"] = True
        self.tick()
        self.assertTrue(self.state.get("hold"))
        self.assertFalse(self.sent)

    def test_manual_selection_pinned_even_before_first_dispatch(self):
        self.cfg["policy"]["follow_manual"] = False
        self.rows[0]["limits"]["windows"].pop()
        self.tick()
        self.worker = snapshot(self.cfg, self.w, "work-b", "new")
        self.rows[0] = self.quota("planner")
        self.tick()
        self.assertFalse(self.sent)
        self.assertTrue(self.state.get("hold"))

    def weekly(self):
        self.c["weekly_only"] = True
        self.rows[0].update(driver="codex", displayName="Plan")
        limits = self.rows[0]["limits"]
        limits["windows"].pop(0)
        limits["windows"][0].update(id="primary", windowDurationMins=10080)
        return limits

    def test_direct_weekly_coordinator_only(self):
        self.weekly()
        with patch("weekly.read", return_value=(80, self.now + 7200)) as read:
            self.tick()
            read.assert_called_once_with("planner", "Plan")
            self.assertIn("only a weekly window", self.sent[0])
            self.reply()
            self.tick()
            self.worker = snapshot(self.cfg, self.w, "work-a", "next")
            self.rows[1]["limits"]["windows"].pop(0)
            self.tick()
            self.assertEqual(len(self.sent), 1)
            self.assertEqual(read.call_count, 2)
            self.rows[1] = self.quota("work-a")
            read.side_effect = TimeoutError
            self.tick()
            self.assertEqual(len(self.sent), 1)
            self.assertEqual(
                self.state["reason"], "Direct weekly-only verification failed"
            )

    def test_weekly_guards(self):
        for case in (
            "disabled",
            "wrong driver",
            "extra window",
            "reserve",
            "expired",
            "cached low",
            "returned session",
            "duplicate",
            "future",
            "missing",
        ):
            with (
                self.subTest(case=case),
                patch("weekly.read", return_value=(80, self.now + 7200)) as read,
            ):
                self.setUp()
                limits = self.weekly()
                if case == "disabled":
                    self.c.pop("weekly_only")
                elif case == "wrong driver":
                    self.rows[0]["driver"] = "other"
                elif case == "extra window":
                    limits["windows"].append(
                        {
                            "kind": "burst",
                            "remainingPercent": 0,
                            "resetsAt": m.utc(self.now + 500),
                        }
                    )
                elif case == "reserve":
                    read.return_value = (10, self.now + 7200)
                elif case == "expired":
                    read.return_value = (80, self.now - 1)
                elif case == "cached low":
                    limits["windows"][0]["remainingPercent"] = 8
                elif case == "returned session":
                    self.rows[0] = self.quota("planner")
                    self.rows[0]["limits"]["windows"][0]["remainingPercent"] = 0
                elif case == "duplicate":
                    self.rows.append(deepcopy(self.rows[0]))
                elif case == "future":
                    limits["checkedAt"] = m.utc(self.now + 10)
                else:
                    limits["windows"].clear()
                self.tick()
                self.assertFalse(self.sent)
                if case in ("reserve", "cached low"):
                    self.assertEqual(self.state["next"], self.now + 7380)
                if case in (
                    "disabled",
                    "wrong driver",
                    "returned session",
                    "duplicate",
                    "future",
                ):
                    read.assert_not_called()

    def test_weekly_explicit_response(self):
        import weekly

        snap = {
            "limitId": "codex",
            "primary": {
                "windowDurationMins": 10080,
                "usedPercent": 2,
                "resetsAt": self.now + 500,
            },
            "secondary": None,
            "spendControlReached": False,
            "individualLimit": None,
            "rateLimitReachedType": None,
        }
        data = {
            "ordinaryUsageAllowed": True,
            "rateLimits": snap,
            "rateLimitsByLimitId": {"codex": snap},
        }
        with (
            patch("weekly.account", return_value=("binary", "folder")),
            patch("weekly.request", return_value=data) as request,
        ):
            self.assertEqual(weekly.read("planner", "Plan"), (98, self.now + 500))
            for problem in (
                "missing",
                "denied",
                "spent",
                "secondary",
                "conflict",
                "individual",
                "malformed",
            ):
                value = deepcopy(data)
                record = value["rateLimits"]
                if problem == "missing":
                    record.pop("secondary")
                elif problem == "denied":
                    value["ordinaryUsageAllowed"] = False
                elif problem == "spent":
                    record["spendControlReached"] = True
                elif problem == "secondary":
                    record["secondary"] = {
                        "windowDurationMins": 300,
                        "usedPercent": 100,
                    }
                elif problem == "conflict":
                    value["rateLimits"] = {}
                elif problem == "individual":
                    record["individualLimit"] = {"remainingPercent": 0}
                else:
                    record["primary"]["usedPercent"] = True
                request.return_value = value
                with self.assertRaises((KeyError, ValueError)):
                    weekly.read("planner", "Plan")

    def test_private_reason_and_recovery(self):
        with patch("monitor.subprocess.run") as send:
            m.alert(False, "Incomplete quota")
            m.alert(False, "private details")
            m.alert(True, "private details")
        messages = [c.args[0][-1] for c in send.call_args_list]
        self.assertIn("Incomplete quota", messages[0])
        self.assertNotIn("private details", str(messages))
        self.assertEqual(messages[2], "Checks resumed")
        self.cfg["alerts"].update(enabled=True, after_minutes=1)
        self.rows[0]["limits"]["windows"][0]["remainingPercent"] = 0
        self.tick()
        self.assertEqual(self.state["next"], self.now + 60)
        self.now += 60
        self.tick()
        self.assertEqual(self.alerts, [False])

    def test_earliest_reset_and_persistent_buffer(self):
        self.cfg["policy"]["switch"] = True
        for i, p in [(1, 15), (2, 0)]:
            self.rows[i]["limits"]["windows"][0]["remainingPercent"] = p
        self.rows[1]["limits"]["windows"][1]["remainingPercent"] = 0
        self.tick()
        self.assertEqual(self.state["next"], self.now + 3600 + 180)
        self.now += 3610
        self.rows = [self.quota(p) for p in ("planner", "work-a", "work-b")]
        self.tick()
        self.assertFalse(self.sent)
        self.now += 170
        self.tick()
        self.assertFalse(self.sent)
        self.now += 3600
        self.rows = [self.quota(p) for p in ("planner", "work-a", "work-b")]
        self.tick()
        self.assertEqual(len(self.sent), 1)

    def test_stall_and_recovery(self):
        self.cfg["alerts"].update(enabled=True, after_minutes=1)
        self.rows[0]["limits"]["windows"].pop(0)
        for _ in range(3):
            self.tick()
            self.now += 60
        self.assertEqual(self.alerts, [False])
        self.assertFalse(self.sent)
        self.rows = [self.quota(p) for p in ("planner", "work-a", "work-b")]
        self.tick()
        self.reply()
        self.tick()
        self.assertEqual(self.alerts, [False, True])

    def test_blockers(self):
        for field, value in [
            ("threadId", "wrong"),
            ("projectId", "wrong"),
            ("link", "bad"),
            ("model", "unknown"),
            ("providerInstanceId", "unknown"),
            ("pendingRequestCount", 1),
            ("settled", True),
            ("snoozed", True),
            ("archived", True),
            ("waitingForInput", True),
            ("status", "stopped"),
            ("pendingBackgroundTasks", ["job"]),
            ("activeRunId", "active"),
        ]:
            for name in ("worker", "coord"):
                with self.subTest(field=field, role=name):
                    self.setUp()
                    getattr(self, name)["thread"][field] = value
                    self.tick()
                    self.assertFalse(self.sent)

    def test_stale_or_unconfirmed(self):
        for problem in (
            "peer",
            "snooze",
            "delegate",
            "question",
            "stop",
            "stale",
            "missing",
            "reserve",
            "options",
            "busy alternative",
        ):
            with self.subTest(problem=problem):
                self.setUp()
                self.cfg["policy"]["switch"] = True
                if problem == "peer":
                    self.peers = [
                        {
                            "threadId": "another",
                            "providerInstanceId": "planner",
                            "status": "running",
                        }
                    ]
                elif problem in ("snooze", "delegate", "busy alternative"):
                    self.worker["thread"].update(
                        status="failed",
                        snoozed=problem == "snooze",
                        snoozedUntil=m.utc(self.now + 20),
                    )
                    self.worker["error"] = (
                        "delegate usage limit reached"
                        if problem == "delegate"
                        else "Usage limit reached"
                    )
                    self.rows[1]["limits"]["windows"][0]["remainingPercent"] = 0
                    if problem == "busy alternative":
                        self.peers = [
                            {
                                "threadId": "another",
                                "providerInstanceId": "work-b",
                                "status": "running",
                            }
                        ]
                elif problem == "question":
                    self.worker["messages"][-1]["text"] = "Can you approve?"
                elif problem == "stop":
                    self.coord["messages"].insert(
                        0,
                        {
                            "role": "user",
                            "createdBy": "user",
                            "text": "Please stop now",
                        },
                    )
                elif problem == "stale":
                    self.rows[1]["limits"]["checkedAt"] = m.utc(self.now - 181)
                elif problem == "missing":
                    self.rows[0]["limits"]["windows"].pop(0)
                elif problem == "reserve":
                    self.rows[0]["limits"]["windows"][0]["remainingPercent"] = 10
                else:
                    self.c["options"] = {"detail": "full"}
                self.tick()
                self.assertFalse(self.sent)

    def test_uncertain_send_restart(self):
        def timeout(cfg, *args, **kwargs):
            reply = self.fake(cfg, *args, **kwargs)
            if args[1] == "send":
                raise m.Wait("timeout")
            return reply

        self.tick(timeout)
        self.tick()
        self.assertTrue(self.state["hold"])
        self.assertEqual(len(self.sent), 1)

    def test_new_question_during_preflight(self):
        def change(cfg, *args, **kwargs):
            reply = self.fake(cfg, *args, **kwargs)
            if args[:2] == ("usage", "limits"):
                self.coord["thread"]["pendingRequestCount"] = 1
            return reply

        self.tick(change)
        self.assertFalse(self.sent)

    def test_validation(self):
        for key, value in [
            ("minutes", {}),
            ("fresh_seconds", False),
            ("project", "-option"),
            ("owner", "bad"),
        ]:
            with self.assertRaises(ValueError):
                profiles.validate({**self.cfg, key: value})
        with (
            tempfile.TemporaryDirectory() as folder,
            patch.object(profiles, "CONFIG", Path(folder)),
        ):
            with self.assertRaises(ValueError):
                profiles.init("../escape")
            profiles.init("sample")
            with self.assertRaises(FileExistsError):
                profiles.init("sample")


class CommandTest(unittest.TestCase):
    def test_sandbox(self):
        """Exercise the installed entry point against an executable fake CLI."""
        import subprocess
        import time

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            env = {
                "HOME": directory,
                "PATH": "/usr/bin:/bin",
                "PYTHONDONTWRITEBYTECODE": "1",
            }
            script = SKILL / "scripts/monitor.py"
            command = [sys.executable, str(script)]

            def invoke(*args, ok=True):
                result = subprocess.run(
                    [*command, *args],
                    cwd=root,
                    env=env,
                    capture_output=True,
                    text=True,
                    timeout=10,
                    check=False,
                )
                self.assertEqual(result.returncode == 0, ok, result.stderr)
                return result.stdout

            profile = Path(invoke("init", "demo").strip())
            self.assertEqual(profile.stat().st_mode & 0o777, 0o600)
            provider = root / "fake"
            provider.write_text("""#!/usr/bin/env python3
import sys,json
from pathlib import Path
data=json.loads(Path("data").read_text())
cmd=sys.argv[1:3]
if cmd==["thread","show"]:
    result=data[sys.argv[3]]
elif cmd==["thread","configure"]:
    assert len(sys.argv)==5
    t=data[sys.argv[3]]["thread"]
    result={"instanceId":t["providerInstanceId"],"model":t["model"],"options":[]}
elif cmd==["thread","list"]:
    result=[t["thread"] for t in data.values() if "thread" in t]
elif cmd==["usage","limits"]:
    result=data["limits"]
elif cmd==["thread","send"]:
    with open("effects","a") as out:
        out.write(json.dumps([sys.argv[3],sys.stdin.read()])+"\\n")
    result={"ok":True}
else:
    raise AssertionError(cmd)
print(json.dumps(result))
""")
            provider.chmod(0o700)
            replay = Replay()
            replay.setUp()
            replay.now = int(time.time())
            cfg = profiles.load(profile)
            cfg["cli"] = str(provider)
            profile.write_text(json.dumps(cfg))
            (root / "data").write_text(
                json.dumps(
                    {
                        replay.c["thread"]: replay.coord,
                        replay.w["thread"]: replay.worker,
                        "limits": {
                            "accounts": [
                                replay.quota(a) for a in ("planner", "work-a", "work-b")
                            ]
                        },
                    }
                )
            )
            invoke("validate", "demo")
            self.assertIn("[preview]", invoke("preview", "demo"))
            invoke("start", "demo", ok=False)
            effects = root / "effects"
            self.assertFalse(effects.exists())
            duplicate = Path(invoke("init", "copy").strip())
            invoke("start", "copy", "--activate", ok=False)
            duplicate.unlink()
            for turn in range(2):
                with subprocess.Popen(
                    [*command, "start", "demo", "--activate"], cwd=root, env=env
                ) as loop:
                    try:
                        end = time.monotonic() + 8
                        while time.monotonic() < end:
                            status = json.loads(invoke("inspect", "demo"))
                            if status["running"] and status["reason"] == "Check sent":
                                break
                            time.sleep(0.05)
                        else:
                            self.fail(str(status))
                        invoke("start", "demo", "--activate", ok=False)
                        invoke("pause", "demo", "--activate")
                        self.assertEqual(
                            json.loads(invoke("inspect", "demo"))["control"], "pause"
                        )
                        invoke("resume", "demo", "--activate")
                        invoke("stop", "demo", "--activate")
                        self.assertEqual(loop.wait(timeout=4), 0)
                    finally:
                        if loop.poll() is None:
                            loop.terminate()
                self.assertFalse(json.loads(invoke("inspect", "demo"))["running"])
                self.assertEqual(
                    [json.loads(row)[0] for row in effects.read_text().splitlines()],
                    ["planning-room"],
                )
            cfg["owner"] = "existing"
            profile.write_text(json.dumps(cfg))
            invoke("start", "demo", "--activate", ok=False)
            fake = root / "adapter.py"
            fake.write_text("import sys\nprint(sys.argv[1])")
            fake.chmod(0o600)
            link = profile.with_suffix(".link")
            link.write_text(
                json.dumps({"profile": m.digest(cfg), "adapter": str(fake)})
            )
            link.chmod(0o600)
            for action in ("inspect", "preview", "start", "pause", "resume", "stop"):
                self.assertEqual(invoke(action, "demo", "--activate").strip(), action)
            self.assertEqual(len(effects.read_text().splitlines()), 1)
