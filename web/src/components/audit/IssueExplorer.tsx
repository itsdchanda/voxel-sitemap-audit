import { useMemo, useState } from 'react';
import type { AuditIssue, AuditResult, Severity } from '../../lib/audit';
import { remediationFor, titleFor } from '../../lib/checks';
import { SeverityTag } from './StatusChip';

type SortKey = 'severity' | 'file' | 'code' | 'location';
type SeverityFilter = 'all' | Severity;

function sortIssues(issues: AuditIssue[], sort: SortKey): AuditIssue[] {
  const rank = (issue: AuditIssue) => (issue.severity === 'error' ? 0 : 1);
  const copy = [...issues];
  copy.sort((a, b) => {
    if (sort === 'file') {
      return a.file.localeCompare(b.file) || (a.entry ?? 0) - (b.entry ?? 0) || rank(a) - rank(b);
    }
    if (sort === 'code') {
      return a.code.localeCompare(b.code) || a.file.localeCompare(b.file);
    }
    if (sort === 'location') {
      return (a.url ?? '').localeCompare(b.url ?? '') || a.file.localeCompare(b.file);
    }
    return rank(a) - rank(b) || a.file.localeCompare(b.file) || (a.entry ?? 0) - (b.entry ?? 0);
  });
  return copy;
}

export function IssueExplorer({ result }: { result: AuditResult }) {
  const [severity, setSeverity] = useState<SeverityFilter>('all');
  const [query, setQuery] = useState('');
  const [file, setFile] = useState('all');
  const [sort, setSort] = useState<SortKey>('severity');

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matches = result.issues.filter((issue) => {
      if (severity !== 'all' && issue.severity !== severity) return false;
      if (file !== 'all' && issue.file !== file) return false;
      if (!needle) return true;
      return (
        issue.code.toLowerCase().includes(needle) ||
        issue.message.toLowerCase().includes(needle) ||
        issue.file.toLowerCase().includes(needle) ||
        (issue.url ?? '').toLowerCase().includes(needle) ||
        remediationFor(issue.code).toLowerCase().includes(needle)
      );
    });
    return sortIssues(matches, sort);
  }, [result.issues, severity, file, query, sort]);

  const errors = result.issues.filter((issue) => issue.severity === 'error').length;
  const warnings = result.issues.length - errors;
  const filtersActive = severity !== 'all' || file !== 'all' || query.trim() !== '';

  const reset = () => {
    setSeverity('all');
    setFile('all');
    setQuery('');
  };

  return (
    <section aria-labelledby="findings-heading" className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="findings-heading" className="h3-card">
            Findings
          </h2>
          <p className="hint mt-1">
            {result.issues.length === 0
              ? 'Nothing reported by the checks.'
              : result.files.length === 0
                ? `${result.issues.length} finding${result.issues.length === 1 ? '' : 's'} in the supplied input; no file could be parsed.`
                : `${result.issues.length} finding${result.issues.length === 1 ? '' : 's'} across ${
                    result.files.length
                  } file${result.files.length === 1 ? '' : 's'}.`}
          </p>
        </div>
        {result.truncated ? (
          <p className="rounded-lg border border-warn/30 bg-warn-soft px-3 py-1.5 text-[0.75rem] font-medium text-warn">
            Showing the first {result.issues.length.toLocaleString()} findings; counts are complete.
          </p>
        ) : null}
      </div>

      <div className="mt-4 flex flex-col gap-2 rounded-xl border border-line bg-surface p-2.5 sm:flex-row sm:items-center">
        <div
          role="group"
          aria-label="Filter by severity"
          className="flex shrink-0 rounded-full border border-line bg-white p-0.5"
        >
          {(
            [
              { key: 'all' as const, label: `All ${result.issues.length}` },
              { key: 'error' as const, label: `Errors ${errors}` },
              { key: 'warning' as const, label: `Warnings ${warnings}` },
            ] as const
          ).map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setSeverity(option.key)}
              aria-pressed={severity === option.key}
              className={`rounded-full px-3 py-1.5 text-[0.78rem] font-semibold transition-colors ${
                severity === option.key ? 'bg-ink text-white' : 'text-body hover:text-ink'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <label className="relative flex-1 sm:min-w-[10rem]">
          <span className="sr-only">Search findings</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search code, message, URL or file"
            className="field py-2 pl-8 text-[0.82rem]"
          />
          <svg
            viewBox="0 0 16 16"
            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </label>

        <label className="sm:w-[11rem]">
          <span className="sr-only">Filter by file</span>
          <select
            value={file}
            onChange={(event) => setFile(event.target.value)}
            className="field py-2 text-[0.82rem]"
          >
            <option value="all">All files</option>
            {result.files.map((entry) => (
              <option key={entry.file} value={entry.file}>
                {entry.file}
              </option>
            ))}
          </select>
        </label>

        <label className="sm:w-[10rem]">
          <span className="sr-only">Sort findings</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            className="field py-2 text-[0.82rem]"
          >
            <option value="severity">Sort: severity</option>
            <option value="file">Sort: file order</option>
            <option value="code">Sort: check code</option>
            <option value="location">Sort: location</option>
          </select>
        </label>
      </div>

      <p className="mt-3 text-[0.78rem] text-muted" role="status" aria-live="polite">
        Showing {filtered.length.toLocaleString()} of {result.issues.length.toLocaleString()} findings
        {filtersActive ? (
          <button type="button" onClick={reset} className="ml-2 font-semibold text-violet hover:underline">
            Reset filters
          </button>
        ) : null}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-3 rounded-xl border border-dashed border-line-strong bg-surface px-5 py-8 text-center">
          <p className="text-sm font-semibold text-ink">No findings match these filters</p>
          <p className="hint mx-auto mt-1 max-w-sm">
            {result.issues.length === 0
              ? 'Every check passed for the supplied files.'
              : 'Clear the search or pick another severity to see the rest of the report.'}
          </p>
        </div>
      ) : (
        <>
          <div className="mt-3 hidden overflow-x-auto rounded-xl border border-line md:block">
            <table className="w-full min-w-[860px] border-collapse text-left">
              <caption className="sr-only">Sitemap audit findings</caption>
              <thead>
                <tr className="table-head">
                  <th scope="col" className="px-3 py-2.5 font-semibold">
                    Severity
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">
                    Check
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">
                    Finding and remediation
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">
                    File
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">
                    Location
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((issue, index) => (
                  <tr key={`${issue.file}-${issue.code}-${issue.entry ?? 0}-${index}`} className="align-top">
                    <td className="px-3 py-3 whitespace-nowrap">
                      <SeverityTag severity={issue.severity} />
                    </td>
                    <td className="px-3 py-3">
                      <span className="mono text-ink">{issue.code}</span>
                      <p className="mt-0.5 text-[0.72rem] text-muted">{titleFor(issue.code)}</p>
                    </td>
                    <td className="max-w-[26rem] px-3 py-3">
                      <p className="text-[0.84rem] leading-snug text-ink">{issue.message}</p>
                      <p className="mt-1 text-[0.78rem] leading-snug text-muted">
                        <span className="font-semibold text-violet">Fix:</span> {remediationFor(issue.code)}
                      </p>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="mono text-body">{issue.file}</span>
                      {issue.entry ? <p className="text-[0.72rem] text-muted">entry {issue.entry}</p> : null}
                    </td>
                    <td className="max-w-[18rem] px-3 py-3">
                      {issue.url ? (
                        <span className="mono block truncate text-body" title={issue.url}>
                          {issue.url}
                        </span>
                      ) : (
                        <span className="text-[0.78rem] text-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="mt-3 space-y-2 md:hidden">
            {filtered.map((issue, index) => (
              <li key={`${issue.file}-${issue.code}-${issue.entry ?? 0}-${index}`} className="card p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <SeverityTag severity={issue.severity} />
                  <span className="mono text-[0.72rem] text-muted">{issue.code}</span>
                </div>
                <p className="mt-2 text-[0.86rem] leading-snug text-ink">{issue.message}</p>
                <p className="mt-1.5 text-[0.78rem] leading-snug text-muted">
                  <span className="font-semibold text-violet">Fix:</span> {remediationFor(issue.code)}
                </p>
                {issue.url ? (
                  <p className="mono mt-2 text-[0.74rem] break-all text-body">{issue.url}</p>
                ) : null}
                <p className="mono mt-2 text-[0.72rem] text-muted">
                  {issue.file}
                  {issue.entry ? ` · entry ${issue.entry}` : ''}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
