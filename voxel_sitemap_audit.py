#!/usr/bin/env python3
"""Local XML sitemap QA. No network requests, dependencies or telemetry."""
import argparse
import csv
from collections import Counter
from datetime import date, datetime
import json
from pathlib import Path
import sys
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET

MAX_BYTES = 52_428_800
MAX_ENTRIES = 50_000
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"


def qualify(tag):
    return f"{{{NS}}}{tag}"


def valid_date(value):
    try:
        if len(value) == 10:
            date.fromisoformat(value)
            return True
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        return parsed.tzinfo is not None
    except ValueError:
        return False


def origin_of(value):
    try:
        p = urlsplit(value)
        if p.scheme.lower() not in ("http", "https") or not p.hostname:
            return None
        if p.username or p.password or p.fragment or any(c.isspace() for c in value):
            return None
        port = p.port or (443 if p.scheme.lower() == "https" else 80)
        return (p.scheme.lower(), p.hostname.lower(), port)
    except ValueError:
        return None


def audit(paths, expected_origin=None):
    """Return an auditable result, separating errors from advisory warnings."""
    issues = []
    files = []
    seen = Counter()
    def add(path, severity, code, message, url=None):
        item = dict(file=str(path), severity=severity, code=code, message=message)
        if url is not None:
            item["url"] = url
        issues.append(item)

    for path in map(Path, paths):
        try:
            with path.open("rb") as stream:
                raw = stream.read(MAX_BYTES + 1)
        except OSError as exc:
            add(path, "error", "file-read", str(exc))
            continue
        if len(raw) > MAX_BYTES:
            add(path, "error", "file-size", "Sitemap exceeds 50 MB uncompressed.")
            continue
        try:
            # Strict UTF-8, with optional byte-order mark, prevents declaration bypass.
            xml = raw.decode("utf-8-sig")
        except UnicodeDecodeError:
            add(path, "error", "encoding", "Sitemap must be UTF-8 XML.")
            continue
        if "<!DOCTYPE" in xml.upper() or "<!ENTITY" in xml.upper():
            add(path, "error", "unsafe-xml", "DOCTYPE and ENTITY declarations are not supported.")
            continue
        try:
            root = ET.fromstring(xml)
        except ET.ParseError as exc:
            add(path, "error", "xml-parse", str(exc))
            continue
        if root.tag not in (qualify("urlset"), qualify("sitemapindex")):
            add(path, "error", "root", "Expected sitemap namespace and urlset or sitemapindex.")
            continue
        kind = "urlset" if root.tag == qualify("urlset") else "sitemapindex"
        entries = root.findall(qualify("url" if kind == "urlset" else "sitemap"))
        files.append({"file": str(path), "kind": kind, "entries": len(entries)})
        if not entries:
            add(path, "warning", "empty", "No sitemap entries.")
        if len(entries) > MAX_ENTRIES:
            add(path, "error", "entry-count", "Sitemap exceeds 50,000 entries.")
        origins = set()
        for entry in entries:
            locations = entry.findall(qualify("loc"))
            if len(locations) != 1 or not (locations[0].text or "").strip():
                add(path, "error", "missing-loc", "Each entry needs exactly one nonempty loc.")
                continue
            loc = (locations[0].text or "").strip()
            if len(loc) >= 2048:
                add(path, "error", "url-length", "Location must be shorter than 2048 characters.", loc)
            origin = origin_of(loc)
            if origin is None:
                add(path, "error", "invalid-url", "Expected an absolute HTTP(S) URL without credentials or fragments.", loc)
            else:
                origins.add(origin)
                if expected_origin and origin != expected_origin:
                    add(path, "warning", "origin-mismatch", "URL origin differs from the supplied site origin.", loc)
            seen[(kind, loc)] += 1
            if seen[(kind, loc)] > 1:
                add(path, "warning", "duplicate-loc", "Location occurs more than once in supplied files.", loc)
            for lastmod in entry.findall(qualify("lastmod")):
                if not valid_date((lastmod.text or "").strip()):
                    add(path, "warning", "invalid-lastmod", "Use an ISO date or timezone-aware date-time.", loc)
        if len(origins) > 1:
            add(path, "warning", "mixed-origins", "Multiple origins in this file; verify cross-site submission authorization.")
    counts = Counter(i["severity"] for i in issues)
    return {"files": files, "errors": counts["error"], "warnings": counts["warning"], "issues": issues}


def csv_cell(text):
    # CSV quoting alone does not stop spreadsheet formula evaluation.
    if text.lstrip().startswith(("=", "+", "-", "@")) or text.startswith(("\t", "\r", "\n")):
        return "'" + text
    return text


def write_csv(issues, stream):
    columns = ("file", "severity", "code", "message", "url")
    writer = csv.writer(stream, lineterminator="\n", quoting=csv.QUOTE_ALL)
    writer.writerow(columns)
    for issue in issues:
        writer.writerow(csv_cell(issue.get(key, "")) for key in columns)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("files", nargs="+", help="Local, uncompressed UTF-8 sitemap XML files")
    parser.add_argument("--site", help="Expected origin, e.g. https://example.com")
    output = parser.add_mutually_exclusive_group()
    output.add_argument("--csv", action="store_true",
                        help="Write one CSV row per issue (file, severity, code, message, url)")
    output.add_argument("--json", action="store_true", help="Emit machine-readable JSON")
    parser.add_argument("--strict", action="store_true", help="Exit nonzero for warnings too")
    args = parser.parse_args(argv)
    origin = None
    if args.site:
        origin = origin_of(args.site)
        if not origin:
            parser.error("--site must be an absolute HTTP(S) URL without credentials or fragments")
    result = audit(args.files, origin)
    if args.csv:
        write_csv(result["issues"], sys.stdout)
    elif args.json:
        print(json.dumps(result, indent=2, ensure_ascii=True))
    else:
        for item in result["issues"]:
            print(f'{item["severity"].upper()} {item["code"]}: {item["file"]}: {item["message"]} {item.get("url", "")}')
        print(f'{len(result["files"])} file(s), {result["errors"]} error(s), {result["warnings"]} warning(s)')
    return int(bool(result["errors"] or (args.strict and result["warnings"])))


if __name__ == "__main__":
    sys.exit(main())
