import type { AuditResult } from '../../lib/audit';

function Stat({
  label,
  value,
  tone = 'default',
}: {
  label: string;
  value: number | string;
  tone?: 'default' | 'danger' | 'warn';
}) {
  const color =
    tone === 'danger' ? 'text-danger' : tone === 'warn' ? 'text-warn' : 'text-ink';
  return (
    <div className="px-4 py-4 sm:px-5">
      <p className="text-[0.68rem] font-semibold tracking-[0.12em] text-muted uppercase">{label}</p>
      <p className={`mt-1 text-[1.6rem] leading-none font-extrabold tracking-[-0.03em] ${color}`}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </p>
    </div>
  );
}

/** Headline counts for a completed audit. */
export function SummaryStats({ result }: { result: AuditResult }) {
  return (
    <div className="grid grid-cols-2 divide-x divide-y divide-line border-t border-line sm:grid-cols-4 sm:divide-y-0">
      <Stat label="Files" value={result.files.length} />
      <Stat label="Entries" value={result.entries} />
      <Stat label="Errors" value={result.errors} tone={result.errors > 0 ? 'danger' : 'default'} />
      <Stat label="Warnings" value={result.warnings} tone={result.warnings > 0 ? 'warn' : 'default'} />
    </div>
  );
}
