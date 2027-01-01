# Release notes

## 1.0.0 — first open-source release

The first release where the sitemap auditor exists as a product, not only a CLI:
the same fifteen checks are available in a browser workspace beside the existing
command-line tool, under the MIT license.

### Added

- **Browser workspace** (`web/`): landing page, audit workspace, local reports,
  check reference, privacy note and about page. Drag and drop several sitemaps,
  paste XML, or load bundled sample fixtures.
- **Python parity**: the TypeScript engine reports the same check codes,
  severities and issue order as `voxel_sitemap_audit.py`, enforced by a parity
  harness over shared fixtures.
- **Reports and exports**: totals, per-finding remediation text, search,
  severity/file filters, sorting, CSV and JSON export, and a print-only summary.
- **Duplicate and index handling**: duplicate locations across files, sitemap
  index children validated as indexes rather than downloaded.
- **Opt-in local history**: counts only, in `localStorage`, with run comparison,
  individual delete and clear-all. No account, no backend.
- **Voxel brand system**: the approved multicolour cube logo, the Billing design
  tokens (`--home-*` palette), Bricolage Grotesque / Manrope / Inter typefaces
  self-hosted from `@fontsource-variable/*`, and the live Voxel app-suite links
  in the header menu and footer.
- **Real icon and social assets**: `favicon.ico`, 16/32 px PNGs, a 180 px touch
  icon, a 512 px manifest icon and a 1200×630 `og.png`, generated from the
  approved logo by `web/scripts/generate-brand-assets.py`.
- **SEO**: per-route title, description, canonical and Open Graph tags, plus
  generated `robots.txt` and `sitemap.xml`, all built from the configured
  production origin (`VITE_PUBLIC_SITE_URL`).
- **Deployment configuration**: `vercel.json` static build with SPA rewrites and
  security headers.

### Fixed

- The Python CI job failed on `ubuntu-latest` because `actions/setup-python` has
  no Python 3.9 build for the 26.04 runner image. The workflow now pins
  `ubuntu-24.04` and tests 3.9, 3.12 and 3.13.
- Canonical and Open Graph URLs are absolute in the built HTML instead of
  pointing at `localhost:3000`.

### Unchanged

- `voxel_sitemap_audit.py` keeps its interface, exit codes and dependency-free
  standard-library implementation.
- Privacy guarantees: no uploads, no cookies, no analytics, no third-party
  requests, and no crawling.
- MIT license and the existing contributor and security documentation.
