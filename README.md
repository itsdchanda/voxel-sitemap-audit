# Voxel Sitemap Audit

A privacy-first XML sitemap QA tool for developers, agencies and site owners. Catch sitemap errors before deployment, not after a search-console warning.

**No third-party runtime dependencies in the CLI. No network requests. No telemetry.** Sitemaps are read from local files in the CLI or parsed in the browser workspace, and nothing is uploaded.

Two implementations run the same fifteen checks:

| Surface | Stack | Where the file goes |
| --- | --- | --- |
| Browser workspace (`web/`) | React, TypeScript, Vite | Parsed in the tab, never uploaded |
| Command line (`voxel_sitemap_audit.py`) | Python 3.9+, standard library only | Read from disk, never transmitted |

## Browser workspace

A static, multipage product: landing page, audit workspace, local reports, check reference, privacy note and about page.

- Drag and drop several XML sitemaps at once, paste raw XML, or load the bundled sample fixtures.
- Optional expected site origin and a strict mode that treats warnings as blocking (matching `--strict`).
- Totals, severity, file and entry detail, an actionable fix for every finding, search, severity/file filters and sorting.
- Duplicate location detection across files, sitemap index handling (children are validated as an index, not downloaded), `lastmod`, origin, URL and protocol-limit validation.
- CSV and JSON export, plus a print-only summary.
- Opt-in local history: counts only, stored in `localStorage`, with run comparison, individual delete and clear-all.
- No account, no backend, no cookies, no analytics, no third-party assets. System fonts only.

```sh
cd web
npm ci
npm run dev      # http://localhost:3000
npm run build    # static output in web/dist
```

Requires Node 20.19+ (Node 22 in CI and the sandbox).

## Command line

```sh
python3 voxel_sitemap_audit.py sitemap.xml
python3 voxel_sitemap_audit.py sitemap.xml products.xml --site https://example.com --strict
python3 voxel_sitemap_audit.py sitemap.xml --json
```

Use `--strict` to block a CI build on warnings as well as errors. Exit code `0` means clean, `1` means at least one error (or a warning under `--strict`), `2` means invalid arguments.

## Checks

Both surfaces report the same codes, severities and issue order:

- **File and format** — `file-size`, `encoding`, `unsafe-xml` (DOCTYPE/ENTITY rejected), `xml-parse`, `file-read`.
- **Structure and limits** — `root`, `empty`, `entry-count`, `missing-loc`, `url-length`.
- **URLs and freshness** — `invalid-url`, `origin-mismatch`, `duplicate-loc`, `invalid-lastmod`, `mixed-origins`.

The full reference, with remediation text, limits and exit codes, is at `/docs` in the app and mirrored in the source at `web/src/lib/checks.ts`.

Warnings are advisory: valid cross-site submissions can exist. This is a static QA tool, **not an indexing guarantee, exhaustive XML schema validator, crawler, or search-console replacement**. Provide local uncompressed XML files; sitemap indexes are checked but child sitemaps are not downloaded. Check live HTTP status, canonical tags and robots directives separately.

## Privacy

Sitemap contents stay on the device that opened them:

- The browser app has no upload endpoint and makes no outbound requests; reports are generated locally.
- The only client-side storage is opt-in history, which keeps counts, file names, timestamps and the expected origin — never URLs, messages or XML.
- The CLI is offline: it reads local files and writes to stdout.

The privacy note in the app (`/privacy`) documents this in full, including the local storage keys.

## Safety bounds

- Strict UTF-8 decoding; a file that fails is reported instead of guessed at.
- `DOCTYPE` and `ENTITY` declarations are rejected before parsing, so entity expansion is not possible.
- 50 MB and 50,000 entries per file, 2,048 characters per location, 40 files per browser run.
- Findings are capped at 5,000 rows in the browser (counts stay complete) so a pathological file cannot lock the tab.
- Sitemap values are always rendered as text — never as HTML — and locations are not turned into clickable links.

## Development

```sh
# CLI
python3 -m unittest discover -s tests -v

# web workspace
cd web
npm ci
npm run lint         # eslint, zero warnings allowed
npm run typecheck    # tsc --noEmit
npm test             # vitest: audit engine, report export, history
npm run build        # typecheck + production build
npm run test:parity  # Python CLI vs TypeScript engine over shared fixtures
```

CI runs the Python suite on Python 3.9 and 3.12 (`.github/workflows/tests.yml`), and the web suite, lint, typecheck, build and parity check (`.github/workflows/web.yml`).

### Parity harness

`web/src/lib/__fixtures__/` holds sitemap fixtures that exercise every check. `web/scripts/export_expected.py` runs the Python CLI over them and writes `python-expected.json`; `web/src/lib/audit.parity.test.ts` runs the TypeScript engine over the same files and compares file summaries, counts, findings, order and locations.

```sh
python3 web/scripts/export_expected.py web/src/lib/__fixtures__/python-expected.json
cd web && npm run test:parity
```

`npm run test:parity` regenerates the expected report with `python3` when available and otherwise compares against the committed golden file. One documented difference remains: parser error **message text** comes from the browser XML parser rather than ElementTree, so only the message of `xml-parse` may differ.

## Deployment

`vercel.json` at the repository root configures a static Vercel build:

- install: `cd web && npm ci`
- build: `cd web && npm run build`
- output: `web/dist`
- SPA rewrites for client routes, plus security headers (CSP, `nosniff`, `frame-ancestors 'none'`).

`/robots.txt` and `/sitemap.xml` are generated from `web/seo-routes.json` at build time by the Vite plugin in `web/vite.config.ts`. Absolute URLs come from `VITE_PUBLIC_SITE_URL` when set, then Vercel's `VERCEL_PROJECT_PRODUCTION_URL`, then `http://localhost:3000`. Set `VITE_PUBLIC_SITE_URL` (for example `https://sitemap-audit.example.com`) to pin canonical URLs and the generated sitemap to a specific origin. In development the same files are served from the request host, so the preview stays correct without a hardcoded domain.

Deployment is a separate, manual step: this repository contains the build configuration but no deploy pipeline, and nothing is deployed automatically.

## Project structure

```
voxel_sitemap_audit.py          Python CLI (unchanged by the web workspace)
tests/test_audit.py             CLI test suite
web/                            Browser workspace (React + TypeScript + Vite)
  src/lib/audit.ts              Browser audit engine (parity with the CLI)
  src/lib/checks.ts             Check catalogue, remediation text, docs source
  src/lib/__fixtures__/         Shared parity fixtures and Python golden report
  src/pages/                    Landing, workspace, reports, docs, privacy, about
  src/samples/                  Bundled example.com sample files
  scripts/export_expected.py    Python → JSON expected report
  scripts/parity.mjs            Parity harness
vercel.json                     Static build and headers for Vercel
```

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md). Begin with the test suites:

```sh
python3 -m unittest discover -s tests -v
cd web && npm test
```

We welcome small reproducible bug reports, fixtures using example.com, and tests. Never upload customer URLs containing private tokens or credentials.

## License

MIT. See [LICENSE](LICENSE). No customer project code or assets are included. Project maintained independently by Voxel Networks / Debarghya Chanda. Not affiliated with Google or Bing.

## Complementary release checks

After checking the XML sitemap, run [Voxel Release Check](https://github.com/itsdchanda/voxel-release-check) against your static build directory to identify missing page metadata, broken local links and basic image accessibility issues. Both tools operate locally, without network calls.
