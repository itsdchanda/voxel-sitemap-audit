import type { AuditFileSummary, SkippedInput } from '../../lib/audit';
import { formatBytes } from '../../lib/report';

export function FilesPanel({
  files,
  skipped,
}: {
  files: AuditFileSummary[];
  skipped: SkippedInput[];
}) {
  if (files.length === 0) return null;
  const hasIndex = files.some((file) => file.kind === 'sitemapindex');

  return (
    <section aria-labelledby="files-heading" className="mt-8">
      <h2 id="files-heading" className="h3-card">
        Files
      </h2>
      <p className="hint mt-1">
        Parsed on this device. Nothing was uploaded, fetched or cached.
      </p>

      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {files.map((file) => (
          <li key={file.file} className="card flex items-start justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="mono truncate text-ink" title={file.file}>
                {file.file}
              </p>
              <p className="mt-1 text-[0.75rem] text-muted">
                {file.entries.toLocaleString()} {file.kind === 'urlset' ? 'URLs' : 'child sitemaps'} ·{' '}
                {formatBytes(file.bytes)}
              </p>
            </div>
            <span className="chip shrink-0">
              {file.kind === 'urlset' ? 'urlset' : 'sitemap index'}
            </span>
          </li>
        ))}
      </ul>

      {hasIndex ? (
        <p className="mt-2 rounded-lg border border-line bg-surface px-3 py-2 text-[0.78rem] text-body">
          Sitemap indexes are validated as an index. Child sitemaps are not downloaded — add them as separate files
          to check their entries.
        </p>
      ) : null}

      {skipped.length > 0 ? (
        <p className="mt-2 rounded-lg border border-warn/30 bg-warn-soft px-3 py-2 text-[0.78rem] text-warn">
          {skipped.length} file{skipped.length === 1 ? ' was' : 's were'} not audited: {skipped[0].reason}
        </p>
      ) : null}
    </section>
  );
}
