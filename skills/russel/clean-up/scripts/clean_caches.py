#!/usr/bin/env python3
"""Preview or clear a small allowlist of Linux user caches."""

import argparse
from contextlib import contextmanager
import fcntl
from pathlib import Path
import os
import re
import shutil
import stat
import subprocess


GIB = 1024**3
CACHE_PATHS = (".cache/yay", ".gradle/caches", ".npm/_cacache")


@contextmanager
def cleanup_lock(home):
    lock_path = home / ".local/state/mbappe-clean-up"
    lock_path.mkdir(mode=0o700, parents=True, exist_ok=True)
    if lock_path.resolve() != lock_path or lock_path.stat().st_uid != os.getuid():
        raise RuntimeError(f"Unexpected lock directory: {lock_path}")
    fd = os.open(lock_path / "lock", os.O_CREAT | os.O_NOFOLLOW | os.O_WRONLY, 0o600)
    with os.fdopen(fd, "w") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        yield


def available_bytes(path):
    disk = os.statvfs(path)
    return disk.f_bavail * disk.f_frsize


def mount_paths():
    for line in Path("/proc/self/mountinfo").read_text().splitlines():
        mount = line.split()[4]
        yield Path(re.sub(r"\\([0-7]{3})", lambda m: chr(int(m[1], 8)), mount))


def require_local_directory(path):
    entry = path.lstat()
    if (
        not stat.S_ISDIR(entry.st_mode)
        or entry.st_uid != os.getuid()
        or path.resolve() != path
        or any(mount.is_relative_to(path) for mount in mount_paths())
    ):
        raise RuntimeError(f"Unexpected cache directory or mount: {path}")


def process_evidence():
    for process in Path("/proc").iterdir():
        if not process.name.isdecimal() or int(process.name) == os.getpid():
            continue
        comm = ""
        try:
            if process.stat().st_uid != os.getuid():
                continue
            comm = (process / "comm").read_text().strip()
            args = (process / "cmdline").read_bytes().split(b"\0")
            locations = [os.fsencode((process / "cwd").readlink())]
            for fd in (process / "fd").iterdir():
                try:
                    locations.append(os.fsencode(fd.readlink()))
                except FileNotFoundError:
                    continue
            yield comm, args, locations
        except (FileNotFoundError, ProcessLookupError):
            continue
        except PermissionError:
            if comm in ("node", "java") or comm.startswith(("npm", "gradle", "yay")):
                yield comm, [], []


def busy(path, processes):
    encoded = os.fsencode(path)
    for command, args, locations in processes:
        if any(
            field == encoded or encoded + b"/" in field
            for field in (*args, *locations)
        ):
            return True
        family = command.split(maxsplit=1)[0] if command else ""
        if path.name == "yay" and family in {"yay", "makepkg", "pacman"}:
            return True
        if path.parent.name == ".gradle" and (
            family == "gradle"
            or family == "java" and (not args or b"org.gradle" in b" ".join(args).lower())
        ):
            return True
        if ".npm" in path.parts and (
            command.startswith(("npm install", "npm ci", "npm update"))
            or not args and family in {"npm", "node"}
        ):
            return True
    return False


def allocated_bytes(path):
    output = subprocess.check_output(["du", "-xsB1", "--", path], text=True)
    return int(output.split("\t", 1)[0])


def remove_entry(path):
    if path.is_symlink() or not path.is_dir():
        path.unlink()
    else:
        shutil.rmtree(path)


def clear(home, apply):
    before = available_bytes(home)
    problems = False
    roots = [home / name for name in CACHE_PATHS]
    npx = home / ".npm/_npx"
    if npx.exists() or npx.is_symlink():
        try:
            require_local_directory(npx)
            roots.extend(path for path in sorted(npx.iterdir()) if path.is_dir())
        except (OSError, RuntimeError) as error:
            print(f"Skipped {npx}: {error}")
            problems = True
    for path in roots:
        if not path.exists() and not path.is_symlink():
            continue
        label = "~/" + str(path.relative_to(home))
        try:
            require_local_directory(path)
            entries = list(path.iterdir())
            if not entries:
                continue
            if busy(path, process_evidence()):
                print(f"Kept in use: {label}")
                continue
            size = allocated_bytes(path)
            if not apply:
                print(f"Would clear {label} ({size / GIB:.3f} GiB allocated)")
                continue
            if path.parent == npx:
                remove_entry(path)
                if path.exists() or path.is_symlink():
                    raise RuntimeError("entry still exists")
            else:
                for entry in entries:
                    remove_entry(entry)
                if any(path.iterdir()):
                    raise RuntimeError("cache was repopulated during cleanup")
            print(f"Cleared {label} ({size / GIB:.3f} GiB allocated)")
        except (OSError, RuntimeError, subprocess.CalledProcessError) as error:
            print(f"Could not clear {label}: {error}")
            problems = True
    after = available_bytes(home)
    print(f"Available {after / GIB:.2f} GiB. Change during run {(after - before) / GIB:+.2f} GiB.")
    return int(problems)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true", help="delete the previewed cache classes")
    args = parser.parse_args()
    if not shutil.rmtree.avoids_symlink_attacks:
        parser.error("requires symlink-safe directory removal")
    home = Path.home().resolve()
    if not args.apply:
        return clear(home, False)
    try:
        with cleanup_lock(home):
            return clear(home, True)
    except BlockingIOError:
        print("Another cleanup holds the lock. Skipped this run.")
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
