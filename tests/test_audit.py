import contextlib
import io
from pathlib import Path
import tempfile
import unittest

from voxel_sitemap_audit import audit, main, origin_of

NS = "http://www.sitemaps.org/schemas/sitemap/0.9"


def sitemap(body, kind="urlset"):
    return f'<{kind} xmlns="{NS}">{body}</{kind}>'


class AuditTests(unittest.TestCase):
    def run_xml(self, *texts, site=None):
        with tempfile.TemporaryDirectory() as td:
            paths = []
            for i, text in enumerate(texts):
                p = Path(td) / f"{i}.xml"
                p.write_text(text, encoding="utf-8")
                paths.append(p)
            return audit(paths, origin_of(site) if site else None)

    def test_clean(self):
        result = self.run_xml(sitemap("<url><loc>https://example.com/a</loc><lastmod>2027-01-01</lastmod></url>"))
        self.assertEqual((result["errors"], result["warnings"]), (0, 0))

    def test_invalid_and_duplicate(self):
        x = "<url><loc>https://example.com/a</loc><lastmod>2027-02-30</lastmod></url>"
        result = self.run_xml(sitemap(x), sitemap(x + "<url><loc>/relative</loc></url>"))
        self.assertEqual(result["errors"], 1)
        self.assertIn("duplicate-loc", [i["code"] for i in result["issues"]])
        self.assertIn("invalid-lastmod", [i["code"] for i in result["issues"]])

    def test_sitemap_index(self):
        result = self.run_xml(sitemap("<sitemap><loc>https://example.com/a.xml</loc></sitemap>", "sitemapindex"))
        self.assertEqual(result["files"][0]["kind"], "sitemapindex")
        self.assertEqual(result["errors"], 0)

    def test_origin_and_namespace(self):
        result = self.run_xml(sitemap("<url><loc>https://other.example/a</loc></url>"), site="https://example.com")
        self.assertIn("origin-mismatch", [i["code"] for i in result["issues"]])
        self.assertEqual(self.run_xml("<urlset/>")["errors"], 1)

    def test_unsafe_xml(self):
        result = self.run_xml('<!DOCTYPE urlset [<!ENTITY x "not accepted">]>' + sitemap(""))
        self.assertEqual(result["issues"][0]["code"], "unsafe-xml")

    def test_fragments_and_credentials(self):
        self.assertIsNone(origin_of("https://example.com/a#section"))
        self.assertIsNone(origin_of("https://user:secret@example.com/a"))
        self.assertIsNone(origin_of("https://example.com:99999/a"))
        self.assertEqual(origin_of("https://EXAMPLE.com"), origin_of("https://example.com:443"))

    def test_strict_exit(self):
        with tempfile.TemporaryDirectory() as td:
            p = Path(td) / "empty.xml"
            p.write_text(sitemap(""), encoding="utf-8")
            with contextlib.redirect_stdout(io.StringIO()):
                self.assertEqual(main([str(p)]), 0)
                self.assertEqual(main([str(p), "--strict", "--json"]), 1)


if __name__ == "__main__":
    unittest.main()
