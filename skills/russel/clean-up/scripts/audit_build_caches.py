"""Read-only Linux inventory of ignored compiler output in explicit project roots."""

import argparse
import os
import stat
import subprocess
from pathlib import Path

from clean_caches import busy, process_evidence, require_local_directory


def candidates(root):
    if (root / "package.json").is_file():
        for base in (".next/cache", ".next/dev/cache"):
            for compiler in ("turbopack", "webpack", "swc"):
                yield f"{base}/{compiler}"
        yield "node_modules/.vite"
    if any((root / name).is_file() for name in ("build.gradle", "build.gradle.kts")):
        yield "build/intermediates"


def checked_size(path):
    """Reject unexpected contents. Shared inodes are not guaranteed reclaimable."""
    require_local_directory(path)
    pending = [path]
    size = 0
    while pending:
        folder = pending.pop()
        with os.scandir(folder) as entries:
            for entry in entries:
                info = entry.stat(follow_symlinks=False)
                name = entry.name.lower()
                if (
                    info.st_uid != os.getuid()
                    or name.startswith(".env")
                    or name in {".git", "local-docs", "local.properties", "secrets"}
                    or name.endswith(
                        (".apk", ".aab", ".keystore", ".jks", ".pem", ".p12", ".key")
                    )
                ):
                    raise ValueError("protected contents")
                if stat.S_ISDIR(info.st_mode):
                    pending.append(Path(entry.path))
                elif not stat.S_ISREG(info.st_mode):
                    raise ValueError("link or special file")
                elif info.st_nlink == 1:
                    size += info.st_blocks * 512
    return size


def inspect(root, relative, processes):
    path = root / relative
    if not os.path.lexists(path):
        return None
    if busy(root, processes):
        return "skip: project in use"
    if relative.startswith(".next/") and any(
        os.path.lexists(root / lock) for lock in (".next/lock", ".next/dev/lock")
    ):
        return "skip: Next.js lock"
    if relative == "build/intermediates" and any(
        command.startswith("gradle")
        or (command == "java" and (not args or b"gradle" in b" ".join(args).lower()))
        for command, args, _ in processes
    ):
        return "skip: Gradle may be active"
    if path.resolve() != path:
        return "skip: redirected path"
    git = ["git", "--no-optional-locks", "-C", str(root)]
    tracked = subprocess.run(
        git + ["ls-files", "-z", "--", relative], capture_output=True, check=False
    )
    ignored = subprocess.run(
        git + ["check-ignore", "-q", "--", relative], capture_output=True, check=False
    )
    if tracked.returncode or tracked.stdout or ignored.returncode:
        return "skip: not verified as ignored and untracked"
    try:
        size = checked_size(path)
    except (OSError, RuntimeError, ValueError):
        return "skip: unsafe or unreadable tree"
    return f"review: {size} bytes"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "projects", type=Path, nargs="+", help="Package or Android module directories"
    )
    args = parser.parse_args()
    if not Path("/proc/self/mountinfo").is_file():
        parser.error("Linux process and mount information required")
    processes = list(process_evidence())
    for i, root in enumerate(dict.fromkeys(p.absolute() for p in args.projects), 1):
        if not root.is_dir() or root.resolve() != root:
            print(f"Project {i}: skip: missing or redirected root")
            continue
        for relative in candidates(root):
            result = inspect(root, relative, processes)
            if result:
                print(f"Project {i} {relative}: {result}")


if __name__ == "__main__":
    main()
