"""Exercise a read-only cache report in a temporary project."""

import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = (
    Path(__file__).resolve().parents[1]
    / "skills"
    / "russel"
    / "clean-up"
    / "scripts"
    / "audit_build_caches.py"
)


@unittest.skipUnless(sys.platform == "linux", "Linux process and mount checks")
class BuildCacheAudit(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name).resolve()
        subprocess.run(["git", "init", "-q", self.root], check=True)
        self.put(".gitignore", b".next/\nnode_modules/\nbuild/\n")
        self.put("package.json", b"{}")
        self.put("build.gradle.kts", b"")

    def put(self, name, data=b"test"):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        return path

    def run_report(self, *args, check=True):
        return subprocess.run(
            [sys.executable, "-B", SCRIPT, self.root, *args],
            check=check,
            capture_output=True,
            text=True,
        )

    def test_only_compiler_paths_are_reported_and_preserved(self):
        targets = [
            ".next/cache/webpack",
            ".next/dev/cache/turbopack",
            "node_modules/.vite",
            "build/intermediates",
        ]
        files = [self.put(name + "/data") for name in targets]
        for other in (
            ".next/cache/images/icon",
            ".next/dev/cache/fetch-cache/item",
            "build/outputs/app.apk",
            "node_modules/library/package.json",
        ):
            files.append(self.put(other))
        result = self.run_report().stdout
        for target in targets:
            self.assertIn(target + ": review:", result)
        self.assertEqual(len(result.splitlines()), len(targets))
        self.assertNotEqual(self.run_report("--apply", check=False).returncode, 0)
        self.assertTrue(all(path.read_bytes() == b"test" for path in files))

    def test_skip_tracked_symlink_protected_and_unignored(self):
        self.put(".next/cache/swc/tracked")
        subprocess.run(
            ["git", "-C", self.root, "add", "-f", ".next/cache/swc/tracked"], check=True
        )
        self.put("build/intermediates/key.jks")
        self.put("node_modules/.vite/code")
        self.put(".gitignore", b".next/\nbuild/\n")
        (self.root / ".next/cache/webpack").symlink_to(self.root)
        result = self.run_report().stdout
        self.assertEqual(result.count("skip:"), 4)
        self.assertNotIn("review:", result)

    def test_lock_open_file_and_shared_inode(self):
        path = self.put(".next/dev/cache/turbopack/data")
        lock = self.put(".next/dev/lock")
        self.assertIn("skip:", self.run_report().stdout)
        lock.unlink()
        with path.open("rb"):
            self.assertIn("project in use", self.run_report().stdout)
        os.link(path, self.root / "other")
        self.assertIn("review: 0 bytes", self.run_report().stdout)
