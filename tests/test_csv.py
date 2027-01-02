import contextlib
import csv
import io
from pathlib import Path
import tempfile
import unittest

from voxel_sitemap_audit import main, write_csv


class CsvTests(unittest.TestCase):
    def export(self, body, *options):
        with tempfile.TemporaryDirectory() as root:
            path = Path(root) / 'résumé,1.xml'
            path.write_text(
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                + body + '</urlset>', encoding="utf-8")
            output = io.StringIO()
            with contextlib.redirect_stdout(output):
                status = main([str(path), "--csv", *options])
            rows = list(csv.reader(io.StringIO(output.getvalue())))
            self.assertEqual(rows[0], ["file", "severity", "code", "message", "url"])
            for row in rows[1:]:
                self.assertEqual(row[0], str(path))
                self.assertEqual(len(row), 5)
            return status, rows[1:]

    def test_file_and_message_are_exported_as_text(self):
        out = io.StringIO()
        issue = {"file": "@sample.xml", "severity": "warning", "code": "sample",
                 "message": "  +example, with comma"}
        write_csv([issue], out)
        row, = csv.DictReader(io.StringIO(out.getvalue()))
        self.assertEqual(row["file"], "'@sample.xml")
        self.assertEqual(row["message"], "'  +example, with comma")
        self.assertEqual(row["url"], "")
        self.assertEqual(issue["file"], "@sample.xml")

    def test_clean_header_only(self):
        self.assertEqual(self.export("<url><loc>https://example.org/</loc></url>"), (0, []))

    def test_warning_and_strict(self):
        status, rows = self.export("")
        self.assertEqual(status, 0)
        self.assertEqual(rows[0][1:], ["warning", "empty", "No sitemap entries.", ""])
        self.assertEqual(self.export("", "--strict")[0], 1)

    def test_text_cells_and_quoting(self):
        for prefix in "=+-@":
            with self.subTest(prefix=prefix):
                value = prefix + 'text,"sample"'
                status, rows = self.export(f"<url><loc>{value}</loc></url>")
                self.assertEqual(status, 1)
                self.assertEqual(rows[0][1:3], ["error", "invalid-url"])
                self.assertEqual(rows[0][-1], "'" + value)

    def test_exclusive_formats(self):
        with contextlib.redirect_stderr(io.StringIO()), self.assertRaises(SystemExit) as error:
            main(["example.xml", "--json", "--csv"])
        self.assertEqual(error.exception.code, 2)
