<p align="center">
  <img src="web/public/brand/voxel-logo.png" width="72" height="72" alt="Voxel cube logo" />
</p>

# Voxel Sitemap Audit

A privacy-first XML sitemap QA tool for developers, agencies and site owners. Catch sitemap errors before deployment, not after a search-console warning.

[![Tests](https://github.com/itsdchanda/voxel-sitemap-audit/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/itsdchanda/voxel-sitemap-audit/actions/workflows/tests.yml)
[![Web](https://github.com/itsdchanda/voxel-sitemap-audit/actions/workflows/web.yml/badge.svg?branch=main)](https://github.com/itsdchanda/voxel-sitemap-audit/actions/workflows/web.yml)
[![License: MIT](https://img.shields.io/github/license/itsdchanda/voxel-sitemap-audit)](LICENSE)

**No third-party runtime dependencies in the CLI. No network requests. No telemetry.** Sitemaps are read from local files in the CLI or parsed in the browser tab, and nothing is uploaded.

Two implementations run the same fifteen checks and report the same codes, severities and issue order:

| Surface | Stack | Where your file goes |
| --- | --- | --- |
| Browser workspace (`web/`) | React 19, TypeScript, Vite | Parsed in the tab, never uploaded |
| Command line (`voxel_sitemap_audit.py`) | Python 3.9+, standard library only | Read from disk, never transmitted |

![Voxel Sitemap Audit landing page with the hero and a sample audit report](docs/screenshots/landing.png)

## Browser workspace

A static, multipage product: landing page, audit workspace, local reports, check reference, privacy note and about page.

- Drag and drop several XML sitemaps at once, paste raw XML, or load the bundled sample fixtures.
- Optional expected site origin and a strict mode that treats warnings as blocking (matching `--strict`).
- Totals, severity, file and entry detail, an actionable fix for every finding, plus search, severity/file filters and sorting.
- Duplicate location detection across files, sitemap index handling (children are validated as an index, not downloaded), `lastmod`, origin, URL and protocol-limit validation.
- CSV and JSON export, plus a print-only summary.
- Opt-in local history: counts only, stored in `localStorage`, with run comparison, individual delete and clear-all.
- No account, no backend, no cookies, no analytics. Fonts are self-hosted, so the page makes no third-party requests.

![The audit workspace showing totals, findings with remediation text and export controls, using the bundled sample data](docs/screenshots/audit-report.png)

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
python3 voxel_sitemap_audit.py sitemap.xml --csv > findings.csv
```

Choose either `--csv` or `--json`. CSV contains one row per finding in report order.
The header (`file,severity,code,message,url`) is present even for clean input.
A missing URL is an empty cell. To reduce unintended spreadsheet formula
evaluation, the exporter prefixes potentially formula-like cells with an
apostrophe. Use JSON when exact original strings are needed.

Use `--strict` to fail a CI build on warnings as well as errors. Exit code `0` means clean, `1` means at least one error (or a warning under `--strict`), `2` means invalid arguments.

## Checks

Fifteen checks, identical in both surfaces. Severity decides the verdict: any `error` blocks, warnings only block under strict mode.

| Code | Severity | Group | What it catches |
| --- | --- | --- | --- |
| `file-size` | error | File and format | Uncompressed file above the 50 MB protocol limit |
| `encoding` | error | File and format | Bytes that are not strict UTF-8 |
| `unsafe-xml` | error | File and format | `DOCTYPE` or `ENTITY` declarations (rejected before parsing) |
| `xml-parse` | error | File and format | Malformed XML: unclosed tags, bad attributes, stray characters |
| `file-read` | error | File and format | A file that could not be read at all |
| `root` | error | Structure and limits | Root is not `urlset`/`sitemapindex` in the sitemaps.org 0.9 namespace |
| `empty` | warning | Structure and limits | A file that parses but lists no entries |
| `entry-count` | error | Structure and limits | More than 50,000 entries in one sitemap |
| `missing-loc` | error | Structure and limits | An entry without exactly one nonempty `<loc>` |
| `url-length` | error | Structure and limits | A location at or beyond 2,048 characters |
| `invalid-url` | error | URLs and freshness | Not an absolute HTTP(S) URL, or it carries credentials, a fragment or whitespace |
| `origin-mismatch` | warning | URLs and freshness | A URL origin different from the expected site origin you supplied |
| `duplicate-loc` | warning | URLs and freshness | The same location repeated across the supplied files |
| `invalid-lastmod` | warning | URLs and freshness | A `lastmod` that is neither an ISO date nor a timezone-aware date-time |
| `mixed-origins` | warning | URLs and freshness | Several origins inside one file (cross-site submission needs authorisation) |

The full reference, with remediation text, limits and exit codes, is at `/docs` in the app and mirrored in the source at `web/src/lib/checks.ts`.

## Limitations

This is a static QA tool, **not** an indexing guarantee, exhaustive XML schema validator, crawler or search-console replacement.

- Provide local uncompressed XML files. Sitemap indexes are checked, but child sitemaps are not fetched.
- Live HTTP status, canonical tags, `robots.txt` directives and rendered content are out of scope. Check those separately.
- Warnings are advisory: valid cross-site submissions exist.
- One documented parity difference remains: `xml-parse` message text comes from the browser XML parser rather than ElementTree, so only that message may differ.
- The app checks what you give it; it never discovers sitemaps on a site.

## Privacy and security

Sitemap contents stay on the device that opened them.

- The browser app has no upload endpoint and makes no outbound requests; reports are generated locally.
- The only client-side storage is opt-in history, which keeps counts, file names, timestamps and the expected origin — never URLs, messages or XML.
- The CLI is offline: it reads local files and writes to stdout.
- Sitemap values are always rendered as text, never as HTML, and locations are not turned into clickable links.
- Safety bounds: strict UTF-8 decoding, `DOCTYPE`/`ENTITY` rejected before parsing, 50 MB and 50,000 entries per file, 2,048 characters per location, 40 files per browser run, and findings capped at 5,000 rows in the browser (counts stay complete) so a pathological file cannot lock the tab.
- Deployment headers set a strict CSP, `nosniff`, `frame-ancestors 'none'` and a restrictive permissions policy.

The privacy note in the app (`/privacy`) documents this in full, including the local storage keys. Report a vulnerability as described in [SECURITY.md](SECURITY.md).

## Deployment

`vercel.json` at the repository root configures a static Vercel build:

- install: `cd web && npm ci`
- build: `cd web && npm run build`
- output: `web/dist`
- SPA rewrites for client routes, plus security headers.

Canonical URLs, `/robots.txt` and `/sitemap.xml` are generated from `web/seo-routes.json` at build time by the Vite plugin in `web/vite.config.ts`. The absolute origin comes from `VITE_PUBLIC_SITE_URL` when set, then Vercel's `VERCEL_PROJECT_PRODUCTION_URL`, then `http://localhost:3000`. Set `VITE_PUBLIC_SITE_URL` (for example `https://sitemap-audit.example.com`) in the hosting project to pin canonical URLs, `og:url`, `og:image` and the sitemap to the production domain. In development the same files are served from the request host, so a preview stays correct without a hardcoded domain.

Deployment is a separate, manual step: this repository contains the build configuration but no deploy pipeline, and nothing is deployed automatically from CI.

## Tests and CI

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

- `.github/workflows/tests.yml` runs the Python suite on **3.9, 3.12 and 3.13** on a pinned `ubuntu-24.04` runner.
- `.github/workflows/web.yml` runs lint, typecheck, unit tests and the production build, then the Python ↔ browser parity job.

### Parity harness

`web/src/lib/__fixtures__/` holds sitemap fixtures that exercise every check. `web/scripts/export_expected.py` runs the Python CLI over them and writes `python-expected.json`; `web/src/lib/audit.parity.test.ts` runs the TypeScript engine over the same files and compares file summaries, counts, findings, order and locations.

```sh
python3 web/scripts/export_expected.py web/src/lib/__fixtures__/python-expected.json
cd web && npm run test:parity
```

## Accessibility and SEO

- Every route sets its own title, description, canonical URL and Open Graph tags; `sitemap.xml` and `robots.txt` are generated from the same route list.
- Skip-to-content link, visible focus rings, labelled form fields and controls, `aria-live` result notices, keyboard-operable menus (Escape closes the app-suite menu) and tables that stay readable at 390 px width.
- Reduced-motion preferences are respected, and colour contrast follows the Voxel palette (`#FF0068`, `#0030C0`, `#FFCA00` accents on white and near-black ink).
- Icons and social preview ship as real assets: `favicon.ico`, 16/32 px PNGs, a 180 px touch icon, a 512 px manifest icon and a 1200×630 `og.png`.

## Brand assets

Voxel brand artwork lives in one documented place, [`web/public/brand/`](web/public/brand/README.md): the approved cube logo, the palette sampled from it, the Billing design tokens, the typefaces and the script that regenerates the icons. Only reusable brand artwork is shared — no Voxel Billing source, business logic, customer data, configuration, credentials or private screenshots are copied into this MIT-licensed repository.

Typography follows Voxel Billing: **Bricolage Grotesque** (headings), **Manrope** (body) and **Inter** (dense workspace tables), installed from `@fontsource-variable/*` packages under the SIL Open Font License so the app needs no third-party font requests.

## Project structure

```
voxel_sitemap_audit.py          Python CLI
tests/test_audit.py             CLI test suite
web/                            Browser workspace (React + TypeScript + Vite)
  src/lib/audit.ts              Browser audit engine (parity with the CLI)
  src/lib/checks.ts             Check catalogue, remediation text, docs source
  src/lib/voxelApps.ts          Live Voxel app-suite links
  src/lib/__fixtures__/         Shared parity fixtures and Python golden report
  src/pages/                    Landing, workspace, reports, docs, privacy, about
  src/samples/                  Bundled example.com sample files
  public/brand/                 Shared Voxel brand assets and token notes
  scripts/export_expected.py    Python → JSON expected report
  scripts/parity.mjs            Parity harness
  scripts/generate-brand-assets.py  Icons and social preview generator
docs/screenshots/               README screenshots captured from the running app
vercel.json                     Static build and headers for Vercel
```

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md). Start with the test suites:

```sh
python3 -m unittest discover -s tests -v
cd web && npm test
```

Small reproducible bug reports, fixtures using `example.com`, and tests are welcome. Never upload customer URLs containing private tokens or credentials.

## License and attribution

MIT — see [LICENSE](LICENSE). Copyright © Voxel Networks / Debarghya Chanda.

- Design and brand: Voxel Networks ([voxelnetworks.in](https://voxelnetworks.in/), [app suite](https://voxelnetworks.in/apps)).
- Typefaces: Bricolage Grotesque, Manrope and Inter, all under the SIL Open Font License.
- No customer project code or assets are included. Not affiliated with Google or Bing.

## Complementary release checks

After checking the XML sitemap, run [Voxel Release Check](https://github.com/itsdchanda/voxel-release-check) against your static build directory to identify missing page metadata, broken local links and basic image accessibility issues. Both tools operate locally, without network calls.
