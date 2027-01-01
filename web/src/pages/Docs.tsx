import { Link } from 'react-router-dom';
import { Eyebrow, PillLink, Rule } from '../components/ui';
import { CHECKS, CHECK_GROUPS } from '../lib/checks';
import { MAX_BYTES, MAX_ENTRIES, MAX_FILES, MAX_ISSUES } from '../lib/audit';
import { usePageMeta } from '../lib/meta';

const LIMITS = [
  { label: 'Uncompressed size per file', value: `${MAX_BYTES / (1024 * 1024)} MB` },
  { label: 'Entries per file', value: MAX_ENTRIES.toLocaleString() },
  { label: 'Characters per location', value: '2,047 maximum (2,048 is an error)' },
  { label: 'Files per browser run', value: `${MAX_FILES}` },
  { label: 'Findings listed per report', value: `${MAX_ISSUES.toLocaleString()} (counts stay complete)` },
  { label: 'Accepted encoding', value: 'UTF-8, with an optional byte-order mark' },
];

const CLI_OPTIONS = [
  { flag: 'files...', detail: 'One or more local, uncompressed XML sitemap files.' },
  { flag: '--site URL', detail: 'Expected origin. URLs on another origin become origin-mismatch warnings.' },
  { flag: '--json', detail: 'Machine-readable report on stdout.' },
  { flag: '--strict', detail: 'Exit nonzero for warnings as well as errors.' },
];

const EXIT_CODES = [
  { code: '0', detail: 'No errors (and no warnings when --strict is set).' },
  { code: '1', detail: 'At least one error, or a warning while --strict is set.' },
  { code: '2', detail: 'Invalid arguments, for example a --site value that is not an absolute HTTP(S) origin.' },
];

const NOT_DONE = [
  'No crawling: the tool never requests a URL from your sitemap.',
  'No live HTTP status, canonical tag or robots directive checks.',
  'No child sitemap download: supply index children as separate files.',
  'No Google Search Console access and no indexing or ranking guarantee.',
  'No exhaustive XML schema validation beyond the checks listed here.',
];

function CheckTable() {
  return (
    <div className="mt-10 space-y-10">
      {CHECK_GROUPS.map((group) => {
        const items = CHECKS.filter((check) => check.group === group);
        return (
          <section key={group} aria-labelledby={`group-${group.replace(/\s+/g, '-').toLowerCase()}`}>
            <div className="flex items-baseline justify-between gap-3">
              <h2
                id={`group-${group.replace(/\s+/g, '-').toLowerCase()}`}
                className="text-[1.05rem] font-semibold tracking-[-0.01em] text-ink"
              >
                {group}
              </h2>
              <span className="text-[0.72rem] font-semibold text-muted">{items.length} checks</span>
            </div>
            <Rule className="mt-3" />

            <div className="mt-3 hidden overflow-x-auto rounded-xl border border-line md:block">
              <table className="w-full min-w-[760px] border-collapse text-left">
                <thead>
                  <tr className="table-head">
                    <th scope="col" className="px-3 py-2.5">
                      Code
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      Severity
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      What it means
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      How to fix it
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {items.map((check) => (
                    <tr key={check.code} className="align-top">
                      <th scope="row" className="px-3 py-3 text-left">
                        <span className="mono text-ink">{check.code}</span>
                        <p className="mt-0.5 max-w-[12rem] text-[0.72rem] leading-snug text-muted">{check.title}</p>
                      </th>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[0.74rem] font-semibold ${
                            check.severity === 'error' ? 'text-danger' : 'text-warn'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              check.severity === 'error' ? 'bg-danger' : 'bg-warn'
                            }`}
                            aria-hidden="true"
                          />
                          {check.severity}
                        </span>
                      </td>
                      <td className="max-w-[22rem] px-3 py-3 text-[0.84rem] leading-snug text-body">{check.summary}</td>
                      <td className="max-w-[22rem] px-3 py-3 text-[0.84rem] leading-snug text-body">
                        {check.remediation}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="mt-3 space-y-2 md:hidden">
              {items.map((check) => (
                <li key={check.code} className="card p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="mono text-[0.8rem] text-ink">{check.code}</span>
                    <span
                      className={`text-[0.72rem] font-semibold ${
                        check.severity === 'error' ? 'text-danger' : 'text-warn'
                      }`}
                    >
                      {check.severity}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[0.82rem] font-semibold text-ink">{check.title}</p>
                  <p className="mt-1 text-[0.82rem] leading-snug text-body">{check.summary}</p>
                  <p className="mt-1.5 text-[0.8rem] leading-snug text-muted">
                    <span className="font-semibold text-violet">Fix:</span> {check.remediation}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export function Docs() {
  usePageMeta({
    title: 'Check reference — Voxel Sitemap Audit',
    description:
      'Every sitemap check with its severity, what it means, how to fix it and how it maps to the Python CLI. Includes limits, exit codes and documented limitations.',
    path: '/docs',
  });

  return (
    <div className="page pt-10 pb-16 sm:pt-12">
      <div className="max-w-2xl">
        <Eyebrow>Documentation</Eyebrow>
        <h1 className="h1-page mt-3">Every check, and how to fix it.</h1>
        <p className="mt-4 text-[0.98rem] leading-relaxed text-body">
          Fifteen checks run in the browser workspace and in the Python CLI. They share the same codes, severities
          and issue order, so a report from a pipeline and a report from a person can be compared line by line.
        </p>
      </div>

      <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-2">
        {[
          { href: '#checks', label: 'Checks' },
          { href: '#limits', label: 'Limits' },
          { href: '#cli', label: 'Command line' },
          { href: '#parity', label: 'Browser and CLI parity' },
          { href: '#not-done', label: 'What it does not do' },
        ].map((item) => (
          <a key={item.href} href={item.href} className="chip hover:border-ink/30 hover:text-ink">
            {item.label}
          </a>
        ))}
      </nav>

      <section id="checks" className="scroll-mt-24">
        <div className="mt-10 rounded-xl border border-line bg-surface p-4 text-[0.86rem] leading-relaxed text-body">
          <p>
            Each file is decoded as strict UTF-8, rejected if it declares a <span className="mono">DOCTYPE</span> or
            an <span className="mono">ENTITY</span>, then parsed as XML. The root must be{' '}
            <span className="mono">urlset</span> or <span className="mono">sitemapindex</span> in the sitemaps.org
            0.9 namespace. Entries are read in document order, and every finding keeps the file and entry position.
          </p>
        </div>
        <CheckTable />
      </section>

      <section id="limits" className="mt-14 scroll-mt-24">
        <h2 className="h2-section text-[1.6rem]">Limits and bounds</h2>
        <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed text-body">
          The same numbers the sitemap protocol defines, applied before anything is parsed so a huge or hostile file
          cannot exhaust the tab.
        </p>
        <div className="mt-4 overflow-hidden rounded-xl border border-line">
          <table className="w-full border-collapse text-left text-[0.86rem]">
            <caption className="sr-only">Audit limits</caption>
            <tbody className="divide-y divide-line">
              {LIMITS.map((limit) => (
                <tr key={limit.label}>
                  <th scope="row" className="w-1/2 px-4 py-2.5 text-left font-medium text-body">
                    {limit.label}
                  </th>
                  <td className="px-4 py-2.5 font-semibold text-ink">{limit.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="cli" className="mt-14 scroll-mt-24">
        <h2 className="h2-section text-[1.6rem]">Command line</h2>
        <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed text-body">
          The repository's Python CLI has no third-party dependencies, makes no network requests and runs on Python
          3.9 or newer. It is the same tool used by the project's CI.
        </p>

        <div className="mt-4 overflow-hidden rounded-xl border border-line bg-ink">
          <pre className="overflow-x-auto px-4 py-4 text-[0.78rem] leading-relaxed text-white/85">
            <code>{`python3 voxel_sitemap_audit.py sitemap.xml
python3 voxel_sitemap_audit.py sitemap.xml products.xml \\
  --site https://example.com --strict
python3 voxel_sitemap_audit.py sitemap.xml --json

python3 -m unittest discover -s tests -v`}</code>
          </pre>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="text-[0.95rem] font-semibold text-ink">Options</h3>
            <dl className="mt-2 divide-y divide-line rounded-xl border border-line">
              {CLI_OPTIONS.map((option) => (
                <div key={option.flag} className="px-3.5 py-2.5">
                  <dt className="mono text-[0.8rem] text-ink">{option.flag}</dt>
                  <dd className="mt-0.5 text-[0.8rem] leading-snug text-body">{option.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3 className="text-[0.95rem] font-semibold text-ink">Exit codes</h3>
            <dl className="mt-2 divide-y divide-line rounded-xl border border-line">
              {EXIT_CODES.map((exit) => (
                <div key={exit.code} className="flex gap-3 px-3.5 py-2.5">
                  <dt className="mono w-6 shrink-0 text-[0.8rem] font-semibold text-ink">{exit.code}</dt>
                  <dd className="text-[0.8rem] leading-snug text-body">{exit.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="parity" className="mt-14 scroll-mt-24">
        <h2 className="h2-section text-[1.6rem]">Browser and CLI parity</h2>
        <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed text-body">
          Both implementations are tested against the same fixtures. The parity suite runs the Python CLI and the
          TypeScript engine over identical files and compares codes, severities, counts, files and locations.
        </p>
        <div className="mt-4 overflow-hidden rounded-xl border border-line">
          <table className="w-full border-collapse text-left text-[0.85rem]">
            <caption className="sr-only">What matches between the browser and the CLI</caption>
            <thead>
              <tr className="table-head">
                <th scope="col" className="px-4 py-2.5">
                  Behaviour
                </th>
                <th scope="col" className="px-4 py-2.5">
                  Browser
                </th>
                <th scope="col" className="px-4 py-2.5">
                  CLI
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {[
                ['Check codes, severities and order', 'Identical', 'Identical'],
                ['Duplicate detection across files', 'Identical', 'Identical'],
                ['Origin, lastmod and limit rules', 'Identical', 'Identical'],
                ['DOCTYPE and ENTITY rejection', 'Identical', 'Identical'],
                ['Parser error message text', 'Browser XML parser', 'Python ElementTree'],
                ['Extra reports', 'CSV, JSON, printable summary, local history', 'JSON, text output'],
              ].map(([behaviour, browser, cli]) => (
                <tr key={behaviour}>
                  <th scope="row" className="px-4 py-2.5 text-left font-medium text-body">
                    {behaviour}
                  </th>
                  <td className="px-4 py-2.5 text-body">{browser}</td>
                  <td className="px-4 py-2.5 text-body">{cli}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="not-done" className="mt-14 scroll-mt-24">
        <h2 className="h2-section text-[1.6rem]">What this tool does not do</h2>
        <ul className="mt-3 max-w-2xl space-y-2 text-[0.92rem] leading-relaxed text-body">
          {NOT_DONE.map((item) => (
            <li key={item} className="flex gap-2.5">
              <span className="mt-[0.5rem] h-1 w-1 shrink-0 rounded-full bg-line-strong" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-2">
          <PillLink to="/audit" arrow>
            Open the workspace
          </PillLink>
          <PillLink to="/privacy" variant="light">
            Privacy note
          </PillLink>
        </div>
      </section>

      <p className="mt-10 border-t border-line pt-4 text-[0.78rem] text-muted">
        Looking for the source? The CLI, tests and this workspace live in the{' '}
        <a
          className="font-semibold text-violet hover:underline"
          href="https://github.com/itsdchanda/voxel-sitemap-audit"
          target="_blank"
          rel="noreferrer noopener"
        >
          public repository
        </a>{' '}
        under the MIT license. See also{' '}
        <Link to="/about" className="font-semibold text-violet hover:underline">
          about this project
        </Link>
        .
      </p>
    </div>
  );
}
