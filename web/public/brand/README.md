# Voxel brand assets

The single place the Sitemap Audit app reads Voxel brand assets from, so the
same approved artwork can be reused by other Voxel projects without copying
application code between repositories.

## What is here

| File | Source | Used for |
| --- | --- | --- |
| `voxel-logo.png` | Approved public logo, `https://voxelnetworks.in/voxel_logo.png` (500×500, transparent) | Header/footer wordmark and README |
| `voxel-favicon.ico` | Approved public favicon, `https://voxelnetworks.in/favicon.ico` | Reference copy of the approved favicon |

Generated from `voxel-logo.png` by `web/scripts/generate-brand-assets.py`, and
committed so the build needs no network access:

| File | Purpose |
| --- | --- |
| `../favicon.ico`, `../favicon-16.png`, `../favicon-32.png` | Browser tab icon |
| `../apple-touch-icon.png` (180×180) | iOS home screen |
| `../icon-512.png` (512×512) | Manifest / large icon |
| `../og.png` (1200×630) | Open Graph and Twitter social preview |

## Brand colours, sampled from the approved cube

| Token | Value | Where it comes from |
| --- | --- | --- |
| Pink | `#FF0068` | Cube left face |
| Deep blue | `#0030C0` | Cube top face |
| Yellow | `#FFCA00` | Cube front face |
| Light blue | `#0BB2FF` | Cube highlight |
| Ink | `hsl(0 0% 8%)` | Billing `--home-ink` |
| Paper | `hsl(0 0% 100%)` | Billing `--home-paper` |
| Muted | `hsl(218 12% 36%)` | Billing `--home-muted` |
| Line | `hsl(218 20% 86%)` | Billing `--home-line` |
| Invoice blue | `hsl(214 88% 46%)` | Billing `--home-invoice` |
| Quotation violet | `hsl(271 58% 47%)` | Billing `--home-quotation` |
| Receipt green | `hsl(155 65% 30%)` | Billing `--home-receipt` |

Typography follows Voxel Billing: **Bricolage Grotesque** 700/800 for headings,
**Manrope** 400–800 for body copy and **Inter** for the dense audit workspace,
all installed from `@fontsource-variable/*` packages so the app makes no
third-party font requests.

## What is deliberately not here

Only reusable brand artwork and design tokens are shared. No Voxel Billing
source, business logic, customer data, environment files, auth or database
configuration, private screenshots or proprietary billing assets are copied
into this MIT-licensed repository. The private Billing repository was not
accessible from this project, so its design tokens are reproduced from the
documented values above and the logo comes from the public site.

## Regenerating the derived icons

```sh
docker run --rm -v "$PWD/web/public:/pub" -v /tmp:/tmp \
  -v "$PWD/web/scripts/generate-brand-assets.py:/tmp/gen.py:ro" python:3.12-slim \
  sh -ec "pip install -q pillow && python /tmp/gen.py"
```

The script needs `bricolage-800.ttf` and `manrope-500.ttf` in `/tmp` (both are
SIL Open Font License, downloadable from Google Fonts). Only the generator is
committed; the rendered PNGs are committed too, so CI never runs this script.
