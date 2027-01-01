import { Link } from 'react-router-dom';
import { ReportPreview } from '../components/audit/ReportPreview';
import { ArrowRight, ArrowUpRight, CheckIcon, Eyebrow, PillLink, Rule } from '../components/ui';
import { CHECKS, CHECK_GROUPS } from '../lib/checks';
import { usePageMeta } from '../lib/meta';

const STEPS = [
  {
    number: '01',
    title: 'Add your XML',
    body: 'Drag in several sitemaps at once, paste raw XML, or start from the bundled samples. Everything is read into memory on this device.',
  },
  {
    number: '02',
    title: 'Read the report',
    body: 'Totals, severity, the exact file and entry, and a concrete correction for every finding. Filter by file, severity or free text.',
  },
  {
    number: '03',
    title: 'Export or compare',
    body: 'Download CSV or JSON, print a clean summary, and opt into local history to compare this run against the next one.',
  },
];

const PRIVACY_ROWS = [
  {
    title: 'Sitemap contents are never stored',
    body: 'Parsing happens in memory. No request leaves the page, and there is no backend to send anything to.',
  },
  {
    title: 'History is off until you opt in',
    body: 'Local history keeps counts only — no URLs, no messages. It lives in this browser and nowhere else.',
  },
  {
    title: 'Deleting is instant and complete',
    body: 'Remove a single run or clear everything. Nothing is recoverable remotely because nothing was ever sent.',
  },
];

const FACTS = ['No account', 'No network requests', 'Same checks as the CLI', 'MIT licensed'];

export function Landing() {
  usePageMeta({
    title: 'Voxel Sitemap Audit — local-first XML sitemap QA',
    description:
      'Audit XML sitemaps in your browser or CLI. Fifteen checks for limits, origins, lastmod values, duplicates and unsafe XML. No uploads, accounts or telemetry.',
    path: '/',
  });

  return (
    <>
      <section className="page pt-12 pb-14 sm:pt-16 sm:pb-16">
        <div className="max-w-4xl">
          <Eyebrow>Local-first sitemap QA</Eyebrow>
          <h1 className="display mt-4 text-ink">
            Catch sitemap errors <span className="text-violet">before they ship.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-[1.05rem] leading-relaxed text-body sm:text-[1.15rem]">
            Drop in your XML sitemaps and get a precise report on limits, origins, lastmod values and duplicate
            URLs in seconds. Fifteen checks, parsed in your browser — never uploaded, never logged.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <PillLink to="/audit" arrow>
              Audit a sitemap
            </PillLink>
            <PillLink to="/docs" variant="light">
              See what it checks
            </PillLink>
          </div>

          <ul className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.82rem] text-muted">
            {FACTS.map((fact, index) => (
              <li key={fact} className="flex items-center gap-5">
                {index > 0 ? <span className="h-1 w-1 rounded-full bg-line-strong" aria-hidden="true" /> : null}
                <span className="flex items-center gap-1.5">
                  <CheckIcon className="h-3.5 w-3.5 text-violet" />
                  {fact}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-12 sm:mt-14">
          <ReportPreview />
        </div>
      </section>

      <section className="page py-16 sm:py-20" aria-labelledby="checks-heading">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:items-end">
          <div>
            <Eyebrow>The checks</Eyebrow>
            <h2 id="checks-heading" className="h2-section mt-3">
              Fifteen checks, each with a fix.
            </h2>
          </div>
          <p className="text-[0.98rem] leading-relaxed text-body">
            Every finding names the file, the entry and the correction. Nothing is graded on a curve, nothing is
            invented, and the same codes appear in the CLI output so a pipeline and a person read the same report.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {CHECK_GROUPS.map((group) => {
            const items = CHECKS.filter((check) => check.group === group);
            return (
              <div key={group} className="card p-5">
                <div className="flex items-baseline justify-between">
                  <h3 className="h3-card">{group}</h3>
                  <span className="text-[0.72rem] font-semibold text-muted">{items.length}</span>
                </div>
                <Rule className="my-4" />
                <ul className="space-y-2.5">
                  {items.map((check) => (
                    <li key={check.code} className="flex items-start gap-2">
                      <span
                        className={`mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full ${
                          check.severity === 'error' ? 'bg-danger' : 'bg-warn'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="text-[0.85rem] leading-snug text-body">{check.title}</span>
                    </li>
                  ))}
                </ul>
                <p className="mono mt-4 text-[0.7rem] text-muted">
                  {items.filter((item) => item.severity === 'error').length} error ·{' '}
                  {items.filter((item) => item.severity === 'warning').length} warning
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.82rem]">
          <Link to="/docs" className="inline-flex items-center gap-1 font-semibold text-ink hover:text-violet">
            Open the check reference
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <p className="text-muted">
            Limits: 50 MB and 50,000 entries per file, 2,048 characters per URL, exactly one{' '}
            <span className="mono text-[0.78rem]">loc</span> per entry.
          </p>
        </div>
      </section>

      <section className="border-y border-line bg-surface py-16 sm:py-20" aria-labelledby="how-heading">
        <div className="page">
          <Eyebrow>How it works</Eyebrow>
          <h2 id="how-heading" className="h2-section mt-3 max-w-2xl">
            Three steps from a local file to a report you can act on.
          </h2>

          <ol className="mt-10 grid gap-0 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li
                key={step.number}
                className={`border-t border-line pt-5 md:pr-8 ${
                  index < STEPS.length - 1 ? 'md:border-r md:border-line md:pr-8' : ''
                } ${index > 0 ? 'mt-8 md:mt-0 md:pl-8' : ''}`}
              >
                <span className="mono text-[0.78rem] font-semibold text-violet">{step.number}</span>
                <h3 className="mt-3 text-[1.1rem] font-semibold tracking-[-0.02em] text-ink">{step.title}</h3>
                <p className="mt-2 text-[0.9rem] leading-relaxed text-body">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="page py-16 sm:py-20" aria-labelledby="privacy-heading">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <Eyebrow>Privacy by construction</Eyebrow>
            <h2 id="privacy-heading" className="h2-section mt-3">
              Your sitemaps stay on your device.
            </h2>
            <p className="mt-4 max-w-md text-[0.98rem] leading-relaxed text-body">
              A sitemap can reveal unpublished pages, staging hosts and campaign URLs. That is why this tool has no
              upload endpoint, no analytics and no account — the report is built where the file already is.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <PillLink to="/privacy" variant="light" size="sm">
                Read the privacy note
              </PillLink>
              <PillLink to="/reports" variant="quiet" size="sm" arrow>
                Local history
              </PillLink>
            </div>
          </div>

          <ul className="divide-y divide-line border-y border-line">
            {PRIVACY_ROWS.map((row) => (
              <li key={row.title} className="flex gap-4 py-5">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-soft text-violet">
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-[0.95rem] font-semibold text-ink">{row.title}</p>
                  <p className="mt-1 text-[0.88rem] leading-relaxed text-body">{row.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="page pb-16 sm:pb-20" aria-labelledby="cli-heading">
        <div className="card grid gap-8 p-6 sm:p-9 lg:grid-cols-[1fr_1.05fr] lg:items-center">
          <div>
            <Eyebrow>Command line</Eyebrow>
            <h2 id="cli-heading" className="h2-section mt-3">
              The same rules in your terminal.
            </h2>
            <p className="mt-4 text-[0.95rem] leading-relaxed text-body">
              The repository still ships its dependency-free Python CLI, unchanged, with the same codes and
              severities. Use it in CI to block a deploy, or in the browser when you need to look at a file someone
              just sent you.
            </p>
            <Link
              to="/docs#cli"
              className="mt-5 inline-flex items-center gap-1 text-[0.86rem] font-semibold text-ink hover:text-violet"
            >
              CLI reference and exit codes
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-hidden rounded-xl border border-line bg-ink">
            <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
              <span className="h-2 w-2 rounded-full bg-white/25" aria-hidden="true" />
              <span className="h-2 w-2 rounded-full bg-white/25" aria-hidden="true" />
              <span className="h-2 w-2 rounded-full bg-white/25" aria-hidden="true" />
              <span className="ml-2 text-[0.7rem] font-medium text-white/50">terminal</span>
            </div>
            <pre className="overflow-x-auto px-4 py-4 text-[0.78rem] leading-relaxed text-white/85">
              <code>{`$ python3 voxel_sitemap_audit.py sitemap.xml products.xml \\
    --site https://example.com --strict

ERROR invalid-url: products.xml: Expected an absolute
  HTTP(S) URL without credentials or fragments.
WARNING invalid-lastmod: sitemap.xml: Use an ISO date or
  timezone-aware date-time. https://example.com/blog
2 file(s), 1 error(s), 2 warning(s)
$ echo $?
1`}</code>
            </pre>
          </div>
        </div>
      </section>

      <section className="page pb-4" aria-labelledby="cta-heading">
        <div className="overflow-hidden rounded-[26px] bg-ink px-6 py-12 text-white sm:px-12 sm:py-16">
          <div className="max-w-2xl">
            <p className="eyebrow text-white/50">Ready when you are</p>
            <h2 id="cta-heading" className="display mt-4 text-white">
              Audit before the <span className="text-pink">next deploy.</span>
            </h2>
            <p className="mt-5 text-[1rem] leading-relaxed text-white/70">
              No uploads, no accounts, no tracking — just the fifteen checks that catch a broken sitemap while it is
              still a local file.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <PillLink to="/audit" variant="light" arrow>
                Open the workspace
              </PillLink>
              <Link
                to="/docs"
                className="inline-flex items-center gap-1 rounded-full px-4 py-3 text-sm font-semibold text-white/80 hover:text-white"
              >
                Read the check reference
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
        <p className="mt-4 text-center text-[0.78rem] text-muted">
          Static QA only: no crawling, no live HTTP status checks and no indexing guarantees.
        </p>
      </section>
    </>
  );
}
