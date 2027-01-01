#!/usr/bin/env python3
"""Export the Python CLI's report over the shared parity fixtures as JSON.

The browser engine is compared against this output, so both implementations are
checked against exactly the same files, order and expected origin. Run from
anywhere:

    python3 web/scripts/export_expected.py [output.json]
"""
import json
import os
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
WEB_ROOT = HERE.parent
REPO_ROOT = WEB_ROOT.parent
FIXTURES = WEB_ROOT / "src" / "lib" / "__fixtures__"

sys.path.insert(0, str(REPO_ROOT))

from voxel_sitemap_audit import audit, origin_of  # noqa: E402


def main() -> int:
    manifest = json.loads((FIXTURES / "manifest.json").read_text(encoding="utf-8"))
    xml_dir = FIXTURES / "xml"
    previous = Path.cwd()
    os.chdir(xml_dir)
    try:
        paths = [Path(name) for name in manifest["files"]]
        expected = manifest.get("expectedOrigin")
        result = audit(paths, origin_of(expected) if expected else None)
    finally:
        os.chdir(previous)

    payload = {
        "files": result["files"],
        "errors": result["errors"],
        "warnings": result["warnings"],
        "issues": [
            {
                "file": issue["file"],
                "severity": issue["severity"],
                "code": issue["code"],
                "message": issue["message"],
                "url": issue.get("url"),
            }
            for issue in result["issues"]
        ],
    }

    text = json.dumps(payload, indent=2, sort_keys=True, ensure_ascii=True) + "\n"
    if len(sys.argv) > 1:
        Path(sys.argv[1]).write_text(text, encoding="utf-8")
        print(f"wrote {sys.argv[1]}", file=sys.stderr)
    else:
        sys.stdout.write(text)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
