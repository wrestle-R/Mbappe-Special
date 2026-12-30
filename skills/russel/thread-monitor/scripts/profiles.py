"""Local profiles. No provider credentials or executable shell fragments."""

import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIG = (
    Path(os.environ.get("XDG_CONFIG_HOME") or Path.home() / ".config")
    / "thread-monitor"
)
STATE = (
    Path(os.environ.get("XDG_STATE_HOME") or Path.home() / ".local/state")
    / "thread-monitor"
)


def require(ok, label):
    if not ok:
        raise ValueError("Check " + label)


def unique(items):
    result = {}
    for key, value in items:
        require(key not in result, "duplicate JSON key")
        result[key] = value
    return result


def load(path):
    return json.loads(path.read_text(), object_pairs_hook=unique)


def fields(obj, names, label):
    require(type(obj) is dict and set(obj) == set(names.split()), label + " fields")


def identifier(value):
    return isinstance(value, str) and re.fullmatch(
        r"[a-zA-Z0-9_][a-zA-Z0-9._:%@/+~-]{0,511}", value
    )


def integer(value, lo, hi, label):
    require(type(value) is int and lo <= value <= hi, label)


def validate(cfg):
    fields(
        cfg,
        "cli owner environment project coordinator worker helper goal message policy minutes fresh_seconds alerts",
        "profile",
    )
    c, w, policy = cfg["coordinator"], cfg["worker"], cfg["policy"]
    coordinator_fields = "thread provider model options reserve"
    if isinstance(c, dict) and "weekly_only" in c:
        coordinator_fields += " weekly_only"
        require(type(c["weekly_only"]) is bool, "coordinator weekly_only")
    fields(c, coordinator_fields, "coordinator")
    fields(w, "thread model options pool", "worker")
    fields(policy, "instructions assign switch follow_manual", "policy")
    fields(cfg["alerts"], "enabled after_minutes", "alerts")
    fields(cfg["minutes"], "idle busy small blocked reset_buffer", "minutes")
    cli = cfg["cli"]
    require(cfg["owner"] in ("standalone", "existing"), "profile owner")
    require(
        isinstance(cli, str) and (cli == "t3" or Path(cli).expanduser().is_absolute()),
        "CLI path",
    )
    for key in ("environment", "project"):
        require(identifier(cfg[key]), key)
    for role in (c, w):
        require(
            identifier(role["thread"]) and identifier(role["model"]), "thread and model"
        )
        opts = role["options"]
        require(
            type(opts) is dict
            and all(identifier(k) and type(v) in (bool, str) for k, v in opts.items()),
            "model options",
        )
    require(c["thread"] != w["thread"], "distinct threads")
    require(isinstance(w["pool"], list) and w["pool"], "ordered worker pool")
    providers = set()
    for account in [c, *w["pool"]]:
        if account is not c:
            fields(account, "provider reserve", "worker account")
        provider = account["provider"]
        require(
            identifier(provider) and provider not in providers, "distinct providers"
        )
        providers.add(provider)
        integer(account["reserve"], 0, 99, "session reserve")
    if cfg["helper"] is not None:
        fields(cfg["helper"], "provider model", "helper")
        require(all(identifier(v) for v in cfg["helper"].values()), "helper settings")
        require(cfg["helper"]["provider"] not in providers, "separate helper provider")
    for text in (cfg["goal"], cfg["message"], policy["instructions"]):
        require(
            isinstance(text, str)
            and text.strip()
            and len(text) <= 4000
            and "\0" not in text,
            "goal, message and safety instructions",
        )
    for flag in [
        cfg["alerts"]["enabled"],
        policy["assign"],
        policy["switch"],
        policy["follow_manual"],
    ]:
        require(type(flag) is bool, "boolean flags")
    require(
        not policy["switch"] or policy["assign"] and len(w["pool"]) > 1,
        "switch requires assignments and alternatives",
    )
    for key, minutes in cfg["minutes"].items():
        integer(minutes, 1, 1440, key)
    integer(cfg["fresh_seconds"], 30, 300, "fresh_seconds")
    integer(cfg["alerts"]["after_minutes"], 1, 1440, "alert time")
    return cfg


def path_for(name):
    require(re.fullmatch(r"[a-z][a-z0-9-]{0,47}", name), "profile name")
    return CONFIG / (name + ".json")


def profile(name):
    path = path_for(name)
    require(
        not path.is_symlink()
        and path.stat().st_uid == os.getuid()
        and not path.stat().st_mode & 0o077,
        "private profile permissions (chmod 600)",
    )
    return validate(load(path))


def init(name):
    path = path_for(name)
    CONFIG.mkdir(mode=0o700, parents=True, exist_ok=True)
    with path.open("x") as f:
        f.write((ROOT / "assets/profile.json").read_text())
    return path
