import type { Verdict } from '../../lib/audit';

const STYLES: Record<Verdict['status'], { chip: string; dot: string; label: string }> = {
  clear: { chip: 'bg-ok-soft text-ok border-ok/20', dot: 'bg-ok', label: 'Clear' },
  warnings: { chip: 'bg-warn-soft text-warn border-warn/20', dot: 'bg-warn', label: 'Warnings' },
  blocked: { chip: 'bg-danger-soft text-danger border-danger/20', dot: 'bg-danger', label: 'Blocked' },
};

export function StatusChip({ verdict, size = 'md' }: { verdict: Verdict; size?: 'md' | 'sm' }) {
  const style = STYLES[verdict.status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${style.chip} ${
        size === 'sm' ? 'px-2 py-0.5 text-[0.7rem]' : 'px-2.5 py-1 text-[0.76rem]'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {verdict.label}
    </span>
  );
}

export function SeverityTag({ severity }: { severity: 'error' | 'warning' }) {
  const isError = severity === 'error';
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[0.74rem] font-semibold ${
        isError ? 'text-danger' : 'text-warn'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${isError ? 'bg-danger' : 'bg-warn'}`} aria-hidden="true" />
      {isError ? 'Error' : 'Warning'}
    </span>
  );
}
