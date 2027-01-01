# Voxel Sitemap Audit

A small, privacy-first XML sitemap QA CLI for developers, agencies and site owners. Catch sitemap errors before deployment, not after a search-console warning.

**No third-party dependencies. No network requests. No telemetry.** It runs on your own machine or CI runner and does not access search-engine accounts.

## Quick start

Requires Python 3.9 or newer.

```sh
python3 voxel_sitemap_audit.py sitemap.xml
python3 voxel_sitemap_audit.py sitemap.xml products.xml --site https://example.com --strict
python3 voxel_sitemap_audit.py sitemap.xml --json
```

Use the strict exit code to block a CI build on any reported issue. By default, only errors cause a nonzero exit code.

## Checks

- Valid UTF-8 XML, standard sitemap namespace and sitemap/index root.
- Size and entry-count limits, missing locations, absolute HTTP(S) URLs, URL length and invalid credentials/fragments.
- Repeated locations across supplied files.
- Invalid last-modified dates, unexpected site origin and mixed origins.

Warnings are advisory: valid cross-site submissions can exist. This is a static QA tool, **not an indexing guarantee, exhaustive XML schema validator, crawler, or search-console replacement**. Provide local uncompressed XML files; sitemap indexes are checked but child sitemaps are not downloaded. Check live HTTP status, canonical tags and robots directives separately.

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md). Begin with the test suite:

```sh
python3 -m unittest discover -s tests -v
```

We welcome small reproducible bug reports, fixtures using example.com, and tests. Never upload customer URLs containing private tokens or credentials.

## License

MIT. See [LICENSE](LICENSE). No customer project code or assets are included. Project maintained independently by Voxel Networks / Debarghya Chanda.

## Complementary release checks

After checking the XML sitemap, run [Voxel Release Check](https://github.com/itsdchanda/voxel-release-check) against your static build directory to identify missing page metadata, broken local links and basic image accessibility issues. Both tools operate locally, without network calls.
