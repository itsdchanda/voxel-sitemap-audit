import { Link } from 'react-router-dom';
import { Eyebrow, PillLink } from '../components/ui';
import { usePageMeta } from '../lib/meta';

const REPO_URL = 'https://github.com/itsdchanda/voxel-sitemap-audit';

export function Privacy() {
  usePageMeta({
    title: 'Privacy — Voxel Sitemap Audit',
    description:
      'How Voxel Sitemap Audit keeps sitemap contents on your device: no uploads, no cookies, no analytics, no accounts and no outbound requests.',
    path: '/privacy',
  });

  return (
    <div className="page pt-10 pb-16 sm:pt-12">
      <div className="max-w-2xl">
        <Eyebrow>Privacy</Eyebrow>
        <h1 className="h1-page mt-3">Your sitemaps never leave the tab.</h1>
        <p className="mt-4 text-[1.02rem] leading-relaxed text-body">
          This is a static page and a Python script. There is no account, no database, no upload endpoint and no
          server component that receives a sitemap. The audit runs where the file already is.
        </p>
      </div>

      <div className="prose-voxel mt-10 max-w-3xl">
        <h2>What stays on your device</h2>
        <ul>
          <li>
            Files you select, paste or load as samples are read into memory in this tab. They are decoded, parsed and
            checked without a single network request.
          </li>
          <li>
            CSV, JSON and printable reports are generated in the browser and handed to your normal download flow.
          </li>
          <li>Closing the tab discards the sitemaps. Nothing is written to disk unless you export a report.</li>
          <li>
            The page loads no third-party scripts, fonts, images or analytics. The interface uses system fonts, so
            even typography does not call out to a CDN.
          </li>
        </ul>

        <h2>Local history is opt-in</h2>
        <p>
          History is off by default. When you turn it on, a completed audit stores a summary in this browser's local
          storage under the key <span className="mono">voxel-sitemap-audit.runs.v1</span>; the switch itself is
          remembered under <span className="mono">voxel-sitemap-audit.history-opt-in.v1</span>.
        </p>
        <ul>
          <li>Stored: timestamp, file names, file kinds, entry counts, error and warning counts, issue codes, the expected origin and the verdict.</li>
          <li>Not stored: locations, messages, XML contents, credentials or anything from the sitemap body.</li>
          <li>
            Delete a run individually, or clear all history, from{' '}
            <Link to="/reports">Reports</Link>. Clearing your browser's site data removes it as well.
          </li>
          <li>Turning history off stops new records; existing runs stay until you delete them.</li>
        </ul>

        <h2>No tracking, no cookies, no accounts</h2>
        <p>
          There are no cookies, no analytics, no advertising identifiers, no fingerprinting and no sign-in. The only
          client-side storage used is the opt-in history described above. The static host that serves this page may
          keep standard request logs for the app itself; those logs contain the page URL you opened, never the
          contents of a sitemap you audited.
        </p>

        <h2>What the tool does with XML</h2>
        <ul>
          <li>Bytes must decode as strict UTF-8; anything else is reported as an encoding error instead of being guessed at.</li>
          <li>
            A document that declares a <span className="mono">DOCTYPE</span> or an{' '}
            <span className="mono">ENTITY</span> is rejected before parsing, which rules out entity-expansion tricks.
          </li>
          <li>Files above 50 MB are refused before they are read into memory; the workspace also caps how many files one run accepts.</li>
          <li>
            Values from your file are always rendered as text. The interface never injects sitemap content as HTML,
            and locations are shown as text rather than clickable links, so a crafted URL cannot become navigation.
          </li>
          <li>The auditor never fetches a URL from your sitemap: there is no crawling and no outbound request at all.</li>
        </ul>

        <h2>The command line</h2>
        <p>
          The Python CLI is offline by design: it reads local files, writes to stdout and makes no network calls. It
          has no telemetry and no update check. See the{' '}
          <Link to="/docs#cli">CLI reference</Link> for usage.
        </p>

        <h2>Reporting a problem</h2>
        <p>
          Security issues should be reported privately. Use GitHub's private vulnerability reporting on the{' '}
          <a href={`${REPO_URL}/blob/main/SECURITY.md`} target="_blank" rel="noreferrer noopener">
            security policy
          </a>
          , and never attach a private sitemap or a URL containing credentials.
        </p>

        <h2>Changes</h2>
        <p>
          This note is versioned with the code. If it changes, the repository history shows exactly what changed and
          when.
        </p>
      </div>

      <div className="mt-10 flex flex-wrap gap-2">
        <PillLink to="/audit" arrow>
          Open the workspace
        </PillLink>
        <PillLink to="/docs" variant="light">
          Check reference
        </PillLink>
      </div>
    </div>
  );
}
