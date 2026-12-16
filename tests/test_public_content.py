"""Behavior checks using an isolated Git index and fictional private identifiers."""
import importlib.util
from pathlib import Path
import subprocess
import tempfile
import unittest

spec = importlib.util.spec_from_file_location(
    'public_content', Path(__file__).resolve().parents[1] / 'scripts/check-public-content.py'
)
checker = importlib.util.module_from_spec(spec)
spec.loader.exec_module(checker)


class PublicContentTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        subprocess.run(['git', 'init', '-q', str(self.root)], check=True)

    def stage(self, name, content):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content)
        subprocess.run(['git', '-C', str(self.root), 'add', '-f', '--', name], check=True)

    def test_generic_content_and_placeholder_environment_are_allowed(self):
        self.stage('SKILL.md', 'Use the configured provider and project label.\n')
        self.stage('.env.example', 'API_KEY=placeholder\n')
        self.assertEqual(checker.check(self.root), [])

    def test_checks_index_even_when_working_copy_is_cleaned(self):
        private_path = '/'.join(('', 'home', 'example-user', 'private-project'))
        self.stage('SKILL.md', private_path + '\n')
        (self.root / 'SKILL.md').write_text('cleaned but not staged\n')
        self.assertEqual(checker.check(self.root), [('SKILL.md', '1', 'machine path or chat link')])

    def test_private_file_is_rejected(self):
        self.stage('local-docs/preferences.md', 'private\n')
        self.assertEqual(checker.check(self.root)[0][2], 'private file staged')

    def test_external_denylist_does_not_echo_private_value(self):
        token = 'fictional-private-account'
        self.stage('SKILL.md', token.upper() + '\n')
        rules = self.root / 'untracked-rules.txt'
        rules.write_text('# private rules\n' + token + '\n')
        findings = checker.check(self.root, rules)
        self.assertEqual(findings, [('SKILL.md', '1', 'private identifier')])
        self.assertNotIn(token, str(findings))


if __name__ == '__main__':
    unittest.main()
