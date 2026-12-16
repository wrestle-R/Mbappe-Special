#!/usr/bin/env python3
"""Check Git's index for private paths and optional local-only identifiers."""
import argparse
from pathlib import Path
import subprocess
import sys


def git(root, *args):
    return subprocess.run(
        ['git', '-C', str(root), *args], capture_output=True, check=False
    )


def check(root, denylist=None):
    listing = git(root, 'ls-files', '-z')
    if listing.returncode:
        raise RuntimeError('Cannot read the Git index.')
    findings = set()
    for raw in listing.stdout.split(b'\0'):
        if not raw:
            continue
        name = raw.decode('utf-8', errors='replace')
        parts = Path(name).parts
        if any(part in {'local-docs', 'secrets'} for part in parts) or (
            Path(name).name.startswith('.env')
            and not Path(name).name.endswith(('.example', '.sample', '.template'))
        ):
            findings.add((name, '', 'private file staged'))
    patterns = [
        ('-E', r'[/](home|Users)[/][a-zA-Z0-9_.-]+[/]|t3-thread[:]//', 'machine path or chat link'),
    ]
    if denylist:
        tokens = [line.strip() for line in denylist.read_text().splitlines()
                  if line.strip() and not line.lstrip().startswith('#')]
        if tokens:
            # Feed identifiers through stdin; never print or put them in process arguments.
            result = subprocess.run(
                ['git', '-C', str(root), 'grep', '--cached', '-I', '-n', '-i', '-F', '-f', '-', '--'],
                input=('\n'.join(tokens) + '\n').encode(), capture_output=True
            )
            collect(result, 'private identifier', findings)
    for mode, pattern, reason in patterns:
        result = git(root, 'grep', '--cached', '-I', '-n', mode, pattern, '--')
        collect(result, reason, findings)
    return sorted(findings)


def collect(result, reason, findings):
    if result.returncode not in (0, 1):
        raise RuntimeError('Cannot scan indexed text.')
    for row in result.stdout.decode('utf-8', errors='replace').splitlines():
        # Do not echo matched lines or identifiers, including in error messages.
        name, separator, rest = row.partition(':')
        line = rest.partition(':')[0] if separator else ''
        findings.add((name, line if line.isdigit() else '', reason))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path.cwd())
    parser.add_argument('--denylist', type=Path, help='Private UTF-8 file, one literal identifier per line')
    args = parser.parse_args()
    try:
        findings = check(args.root, args.denylist)
    except (OSError, RuntimeError):
        print('Public-content check failed: repository or private rules unavailable.', file=sys.stderr)
        return 2
    for name, line, reason in findings:
        print(f'{name}{":" + line if line else ""}: {reason}')
    if findings:
        return 1
    print('Public-content checks passed for indexed files. Inspect the diff as well.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
