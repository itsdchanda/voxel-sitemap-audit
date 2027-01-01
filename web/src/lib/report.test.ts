import { describe, expect, it } from 'vitest';
import type { AuditResult } from './audit';
import { buildCsv, buildJsonReport, formatBytes, reportFileName } from './report';

const result: AuditResult = {
  files: [{ file: 'sitemap.xml', kind: 'urlset', entries: 1, bytes: 120, issues: 1 }],
  errors: 1,
  warnings: 0,
  entries: 1,
  truncated: false,
  skipped: [],
  issues: [
    {
      file: 'a,b.xml',
      severity: 'error',
      code: 'invalid-url',
      message: 'Bad "quoted", value',
      url: 'https://example.com/a,b',
      entry: 3,
    },
  ],
};

describe('CSV export', () => {
  const csv = buildCsv(result);

  it('starts with the documented header', () => {
    expect(csv.split('\r\n')[0]).toBe('severity,code,file,entry,location,message,remediation');
  });

  it('quotes commas and embedded quotes', () => {
    expect(csv).toContain('"a,b.xml"');
    expect(csv).toContain('"Bad ""quoted"", value"');
    expect(csv).toContain('"https://example.com/a,b"');
  });

  it('includes the remediation for the code', () => {
    expect(csv).toContain('Emit a full absolute URL');
  });

  it('ends with a single trailing newline', () => {
    expect(csv.endsWith('\r\n')).toBe(true);
    expect(csv.endsWith('\r\n\r\n')).toBe(false);
  });
});

describe('JSON export', () => {
  const report = buildJsonReport(result, {
    generatedAt: '2027-01-01T00:00:00.000Z',
    strict: true,
    expectedOrigin: 'https://example.com:443',
  });

  it('records totals and metadata', () => {
    expect(report.tool).toBe('Voxel Sitemap Audit');
    expect(report.strict).toBe(true);
    expect(report.expectedOrigin).toBe('https://example.com:443');
    expect(report.totals).toEqual({ files: 1, entries: 1, errors: 1, warnings: 0, issues: 1 });
  });

  it('keeps the findings and file summaries', () => {
    expect(report.issues).toHaveLength(1);
    expect(report.files[0].file).toBe('sitemap.xml');
  });
});

describe('file naming and formatting', () => {
  it('names exports after the first file and the extension', () => {
    const name = reportFileName(result, 'csv');
    expect(name.startsWith('voxel-sitemap-audit-sitemap-')).toBe(true);
    expect(name.endsWith('.csv')).toBe(true);
  });

  it('formats byte counts', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2.0 KB');
    expect(formatBytes(5 * 1024 * 1024)).toBe('5.0 MB');
  });
});
