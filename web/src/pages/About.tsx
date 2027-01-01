import { Eyebrow, PillLink, Rule } from '../components/ui';
import { usePageMeta } from '../lib/meta';

const REPO_URL = 'https://github.com/itsdchanda/voxel-sitemap-audit';

const PRINCIPLES = [
  {
    title: 'Two implementations, one rule set',
    body: 'The browser engine and the dependency-free Python CLI run the same fifteen checks with the same codes and severities. A parity suite compares their reports over identical fixtures.',
  },
  {
    title: 'Static QA, stated plainly',
    body: 'The tool validates a file you already have. It does not crawl, does not fetch sitemaps and cannot promise indexing or ranking outcomes — and it never implies otherwise.',
  },
  {
    title: 'Local by default',
    body: 'No account, no backend, no telemetry. History is opt-in, stores counts only, and can be deleted one run at a time.',
  },
  {
    title: 'Open source',
    body: 'Released under the MIT license with tests, fixtures and CI. Bug reports with reproducible example.com fixtures are welcome.',
  },
];

export function About() {
  usePageMeta({
    title: 'About — Voxel Sitemap Audit',
    description:
      'A privacy-first sitemap QA tool from Voxel Networks, published under the MIT license with a dependency-free Python CLI and a browser workspace.',
    path: '/about',
  });

  return (
    <div className="page pt-10 pb-16 sm:pt-12">
      <div className="max-w-2xl">
        <Eyebrow>About</Eyebrow>
        <h1 className="h1-page mt-3">A small tool with a narrow job.</h1>
        <p className="mt-4 text-[1.02rem] leading-relaxed text-body">
          Voxel Sitemap Audit checks XML sitemaps for the mistakes that quietly cost a site its coverage: entries
          over the protocol limits, URLs on the wrong origin, impossible <span className="mono">lastmod</span> values,
          duplicated locations and XML that should never be parsed at all.
        </p>
        <p className="mt-4 text-[0.98rem] leading-relaxed text-body">
          It started as a single-file Python CLI for CI, and the browser workspace runs the same checks so a file
          someone sends you can be inspected without uploading it anywhere. Both are maintained independently by
          Voxel Networks / Debarghya Chanda and released under the MIT license.
        </p>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {PRINCIPLES.map((principle) => (
          <section key={principle.title} className="card p-5">
            <h2 className="h3-card">{principle.title}</h2>
            <Rule className="my-3" />
            <p className="text-[0.88rem] leading-relaxed text-body">{principle.body}</p>
          </section>
        ))}
      </div>

      <div className="mt-12 grid gap-10 md:grid-cols-2">
        <section>
          <h2 className="h2-section text-[1.4rem]">Who it is for</h2>
          <ul className="mt-4 space-y-3 text-[0.92rem] leading-relaxed text-body">
            <li>
              <span className="font-semibold text-ink">Agencies</span> checking a client's sitemap before handover or
              a migration.
            </li>
            <li>
              <span className="font-semibold text-ink">Developers</span> adding a blocking step to CI with{' '}
              <span className="mono">--strict</span> and a nonzero exit code.
            </li>
            <li>
              <span className="font-semibold text-ink">Site owners</span> sanity-checking an export from a CMS before
              it is submitted.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="h2-section text-[1.4rem]">Project details</h2>
          <dl className="mt-4 divide-y divide-line border-y border-line text-[0.88rem]">
            {[
              ['Maintainer', 'Voxel Networks · Debarghya Chanda'],
              ['License', 'MIT'],
              ['CLI runtime', 'Python 3.9+, standard library only'],
              ['Workspace stack', 'React, TypeScript and Vite, static build'],
              ['Network requests', 'None — no crawling, no telemetry, no third-party assets'],
              ['Affiliation', 'Independent; not affiliated with Google or Bing'],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-wrap justify-between gap-2 py-2.5">
                <dt className="font-medium text-muted">{label}</dt>
                <dd className="text-right font-semibold text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section className="mt-12 rounded-2xl border border-line bg-surface p-6">
        <h2 className="text-[1.05rem] font-semibold text-ink">Related tooling</h2>
        <p className="mt-2 max-w-2xl text-[0.9rem] leading-relaxed text-body">
          After the sitemap is clean, run{' '}
          <a
            className="font-semibold text-violet hover:underline"
            href="https://github.com/itsdchanda/voxel-release-check"
            target="_blank"
            rel="noreferrer noopener"
          >
            Voxel Release Check
          </a>{' '}
          against a static build directory to catch missing page metadata, broken local links and basic image
          accessibility issues. It also runs locally, without network calls.
        </p>
      </section>

      <div className="mt-10 flex flex-wrap gap-2">
        <PillLink to="/audit" arrow>
          Audit a sitemap
        </PillLink>
        <PillLink to="/docs" variant="light">
          Check reference
        </PillLink>
        <a
          className="pill pill-light"
          href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}
          target="_blank"
          rel="noreferrer noopener"
        >
          Contributing guide
        </a>
      </div>
    </div>
  );
}
