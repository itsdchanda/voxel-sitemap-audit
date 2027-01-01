import { remediationFor } from './checks';
import type { AuditIssue, AuditResult } from './audit';

export const TOOL_NAME = 'Voxel Sitemap Audit';
export const TOOL_VERSION = '1.0.0';

export interface ReportMeta {
  generatedAt: string;
  strict: boolean;
  expectedOrigin: string | null;
}

export interface JsonReport {
  tool: string;
  version: string;
  generatedAt: string;
  strict: boolean;
  expectedOrigin: string | null;
  totals: {
    files: number;
    entries: number;
    errors: number;
    warnings: number;
    issues: number;
  };
  files: AuditResult['files'];
  issues: AuditIssue[];
  truncated: boolean;
  skipped: AuditResult['skipped'];
}

/** Machine-readable report. Sitemap contents are included because you asked for an export. */
export function buildJsonReport(result: AuditResult, meta: ReportMeta): JsonReport {
  return {
    tool: TOOL_NAME,
    version: TOOL_VERSION,
    generatedAt: meta.generatedAt,
    strict: meta.strict,
    expectedOrigin: meta.expectedOrigin,
    totals: {
      files: result.files.length,
      entries: result.entries,
      errors: result.errors,
      warnings: result.warnings,
      issues: result.issues.length,
    },
    files: result.files,
    issues: result.issues,
    truncated: result.truncated,
    skipped: result.skipped,
  };
}

function csvCell(value: string | number | undefined): string {
  if (value === undefined) return '';
  const text = String(value);
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

const CSV_HEADER = ['severity', 'code', 'file', 'entry', 'location', 'message', 'remediation'];

/** One row per issue, quoting any value that needs it. */
export function buildCsv(result: AuditResult): string {
  const rows = result.issues.map((issue) =>
    [
      issue.severity,
      issue.code,
      issue.file,
      issue.entry,
      issue.url,
      issue.message,
      remediationFor(issue.code),
    ]
      .map(csvCell)
      .join(','),
  );
  return [CSV_HEADER.join(','), ...rows].join('\r\n') + '\r\n';
}

export function reportFileName(result: AuditResult, extension: 'csv' | 'json'): string {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const first = result.files[0]?.file.replace(/[^a-z0-9.-]+/gi, '-').replace(/\.xml$/i, '');
  return `voxel-sitemap-audit-${first ?? 'report'}-${stamp}.${extension}`;
}

/** Triggers a local download. No upload, no server round trip. */
export function downloadFile(name: string, mime: string, contents: string): void {
  const blob = new Blob([contents], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}
