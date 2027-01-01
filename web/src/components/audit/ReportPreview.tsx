import { verdictOf } from '../../lib/audit';
import { sampleAuditResult, topIssues } from '../../lib/sampleAudit';
import { SAMPLE_EXPECTED_ORIGIN } from '../../lib/samples';
import { SeverityTag, StatusChip } from './StatusChip';

/**
 * Product preview for the landing page. It renders the real output of the audit
 * engine over the bundled example.com fixtures — no invented numbers — and is
 * labelled as sample data.
 */
export function ReportPreview() {
  const result = sampleAuditResult();
  const verdict = verdictOf(result, false);
  const issues = topIssues(result.issues, 4);

  return (
    <div className="glow rounded-[26px] border border-line/80 p-2.5 sm:p-5">
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_30px_70px_-45px_rgba(24,10,60,0.45)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
          <div className="flex items-center gap-2">
            <svg viewBox="0 0 32 32" className="h-4 w-4" aria-hidden="true">
              <path d="M16 2 29 9.5 16 17 3 9.5z" fill="#5B3DF5" />
              <path d="M3 9.5 16 17v13L3 22.5z" fill="#FF4D97" />
              <path d="M29 9.5v13L16 30V17z" fill="#0A0A0C" />
            </svg>
            <span className="text-[0.8rem] font-semibold text-ink">Audit report</span>
            <span className="hidden text-[0.75rem] text-muted sm:inline">/ {SAMPLE_EXPECTED_ORIGIN}</span>
          </div>
          <div className="flex items-center gap-2">
            <StatusChip verdict={verdict} size="sm" />
            <span className="chip">Sample data</span>
          </div>
        </div>

        <div className="grid grid-cols-2 divide-x divide-line border-b border-line sm:grid-cols-4">
          {[
            { label: 'Files', value: result.files.length },
            { label: 'Entries', value: result.entries },
            { label: 'Errors', value: result.errors, tone: 'text-danger' },
            { label: 'Warnings', value: result.warnings, tone: 'text-warn' },
          ].map((stat) => (
            <div key={stat.label} className="px-4 py-3">
              <p className="text-[0.64rem] font-semibold tracking-[0.12em] text-muted uppercase">{stat.label}</p>
              <p className={`mt-0.5 text-[1.3rem] leading-none font-extrabold tracking-[-0.03em] ${stat.tone ?? 'text-ink'}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <ul className="divide-y divide-line">
          {issues.map((issue, index) => (
            <li
              key={`${issue.file}-${issue.code}-${index}`}
              className="flex flex-col gap-1 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <SeverityTag severity={issue.severity} />
                <span className="mono shrink-0 text-[0.74rem] text-ink">{issue.code}</span>
                <span className="truncate text-[0.78rem] text-muted">{issue.message}</span>
              </span>
              <span className="mono shrink-0 text-[0.72rem] text-muted">{issue.file}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface px-4 py-2.5 text-[0.7rem] text-muted">
          <span>Parsed on this device · nothing uploaded</span>
          <span className="mono">{result.issues.length} findings shown in full in the workspace</span>
        </div>
      </div>
      <p className="mt-3 px-1 text-center text-[0.72rem] text-muted">
        Real output from the bundled example.com sample files — deliberately broken, and labelled as samples.
      </p>
    </div>
  );
}
