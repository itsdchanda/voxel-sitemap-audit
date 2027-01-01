import { audit, originOf, type AuditResult, type AuditIssue } from './audit';
import { SAMPLE_EXPECTED_ORIGIN, SAMPLE_FILES } from './samples';

const encoder = new TextEncoder();
let cached: AuditResult | null = null;

/** The bundled example.com fixtures, audited by the same engine the workspace uses. */
export function sampleAuditResult(): AuditResult {
  if (!cached) {
    cached = audit(
      SAMPLE_FILES.map((file) => ({ name: file.name, bytes: encoder.encode(file.xml) })),
      { expectedOrigin: originOf(SAMPLE_EXPECTED_ORIGIN) },
    );
  }
  return cached;
}

export function topIssues(issues: AuditIssue[], count: number): AuditIssue[] {
  return [...issues]
    .sort((a, b) => {
      const rank = (issue: AuditIssue) => (issue.severity === 'error' ? 0 : 1);
      return rank(a) - rank(b) || a.file.localeCompare(b.file) || (a.entry ?? 0) - (b.entry ?? 0);
    })
    .slice(0, count);
}
