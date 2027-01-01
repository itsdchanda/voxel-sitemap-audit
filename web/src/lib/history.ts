import { countByCode, type AuditResult, type Verdict } from './audit';

/** Compact verdict object for a stored run, which keeps only the status. */
export function verdictForStatus(status: Verdict['status']): Verdict {
  const labels: Record<Verdict['status'], string> = {
    clear: 'Clear',
    warnings: 'Warnings',
    blocked: 'Blocked',
  };
  return { status, label: labels[status], detail: '' };
}

const RUNS_KEY = 'voxel-sitemap-audit.runs.v1';
const OPT_IN_KEY = 'voxel-sitemap-audit.history-opt-in.v1';

export const HISTORY_LIMIT = 50;

/**
 * A stored run keeps counts only: no locations, no messages and no sitemap
 * contents. It lives in this browser's localStorage and is never transmitted.
 */
export interface HistoryRun {
  id: string;
  createdAt: string;
  strict: boolean;
  expectedOrigin: string | null;
  files: { name: string; kind: string; entries: number }[];
  totals: {
    files: number;
    entries: number;
    errors: number;
    warnings: number;
    issues: number;
  };
  counts: Record<string, number>;
  verdict: Verdict['status'];
}

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* Private mode or a full quota: history silently stays unavailable. */
  }
}

function remove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

export function isHistoryEnabled(): boolean {
  return read(OPT_IN_KEY) === 'true';
}

export function setHistoryEnabled(enabled: boolean): void {
  if (enabled) write(OPT_IN_KEY, 'true');
  else remove(OPT_IN_KEY);
}

function isRun(value: unknown): value is HistoryRun {
  if (!value || typeof value !== 'object') return false;
  const run = value as Partial<HistoryRun>;
  return (
    typeof run.id === 'string' &&
    typeof run.createdAt === 'string' &&
    typeof run.totals === 'object' &&
    run.totals !== null &&
    typeof run.counts === 'object' &&
    run.counts !== null &&
    Array.isArray(run.files)
  );
}

export function loadRuns(): HistoryRun[] {
  const raw = read(RUNS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isRun).slice(0, HISTORY_LIMIT);
  } catch {
    return [];
  }
}

export function buildRun(
  result: AuditResult,
  verdict: Verdict,
  options: { strict: boolean; expectedOrigin: string | null },
): HistoryRun {
  return {
    id:
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `run-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    createdAt: new Date().toISOString(),
    strict: options.strict,
    expectedOrigin: options.expectedOrigin,
    files: result.files.map((file) => ({ name: file.file, kind: file.kind, entries: file.entries })),
    totals: {
      files: result.files.length,
      entries: result.entries,
      errors: result.errors,
      warnings: result.warnings,
      issues: result.issues.length,
    },
    counts: countByCode(result.issues),
    verdict: verdict.status,
  };
}

export function saveRun(run: HistoryRun): HistoryRun[] {
  const next = [run, ...loadRuns()].slice(0, HISTORY_LIMIT);
  write(RUNS_KEY, JSON.stringify(next));
  return next;
}

export function deleteRun(id: string): HistoryRun[] {
  const next = loadRuns().filter((run) => run.id !== id);
  write(RUNS_KEY, JSON.stringify(next));
  return next;
}

export function clearRuns(): HistoryRun[] {
  remove(RUNS_KEY);
  return [];
}

export interface CompareRow {
  code: string;
  a: number;
  b: number;
  delta: number;
}

export interface Comparison {
  rows: CompareRow[];
  totals: {
    label: string;
    a: number;
    b: number;
    delta: number;
  }[];
}

/** Difference between two stored runs, by issue code plus headline totals. */
export function compareRuns(a: HistoryRun, b: HistoryRun): Comparison {
  const codes = Array.from(new Set([...Object.keys(a.counts), ...Object.keys(b.counts)])).sort((x, y) =>
    x.localeCompare(y),
  );
  const rows: CompareRow[] = codes.map((code) => {
    const left = a.counts[code] ?? 0;
    const right = b.counts[code] ?? 0;
    return { code, a: left, b: right, delta: right - left };
  });
  const totals = [
    { label: 'Errors', a: a.totals.errors, b: b.totals.errors },
    { label: 'Warnings', a: a.totals.warnings, b: b.totals.warnings },
    { label: 'Entries', a: a.totals.entries, b: b.totals.entries },
    { label: 'Files', a: a.totals.files, b: b.totals.files },
  ].map((row) => ({ ...row, delta: row.b - row.a }));
  return { rows, totals };
}
