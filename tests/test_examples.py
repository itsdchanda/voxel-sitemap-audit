"""Exercise the documented fixtures through the command-line entry point."""
import json
from pathlib import Path
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]


class ExampleTests(unittest.TestCase):
    def run_example(self, name, *options):
        completed = subprocess.run(
            [
                sys.executable, "voxel_sitemap_audit.py", f"examples/{name}.xml",
                "--site", "https://example.com", "--json", *options,
            ],
            cwd=ROOT, capture_output=True, text=True,
        )
        self.assertEqual(completed.stderr, "")
        return completed.returncode, json.loads(completed.stdout)

    def test_valid_fixture_passes_strict_mode(self):
        status, result = self.run_example("valid", "--strict")
        self.assertEqual(status, 0)
        self.assertEqual((result["errors"], result["warnings"]), (0, 0))
        self.assertEqual(result["files"][0]["entries"], 2)

    def test_warning_fixture_only_fails_in_strict_mode(self):
        for options, expected_status in [((), 0), (("--strict",), 1)]:
            with self.subTest(options=options):
                status, result = self.run_example("warnings", *options)
                self.assertEqual(status, expected_status)
                self.assertEqual((result["errors"], result["warnings"]), (0, 1))
                self.assertEqual([issue["code"] for issue in result["issues"]], ["invalid-lastmod"])

    def test_invalid_fixture_fails_with_or_without_strict_mode(self):
        for options in [(), ("--strict",)]:
            with self.subTest(options=options):
                status, result = self.run_example("invalid", *options)
                self.assertEqual(status, 1)
                self.assertEqual((result["errors"], result["warnings"]), (1, 0))
                self.assertEqual([issue["code"] for issue in result["issues"]], ["invalid-url"])
