import { displayOrigin, type AuditResult, type Verdict } from '../../lib/audit';
import { remediationFor } from '../../lib/checks';
import { formatDateTime } from '../../lib/report';
import type { ExportMeta } from './ExportBar';

/**
 * Print-only summary. The interactive workspace is marked no-print, so
 * "Print summary" produces this clean document.
 */
export function PrintSummary({
  result,
  verdict,
  meta,
}: {
  result: AuditResult;
  verdict: Verdict;
  meta: ExportMeta;
}) {
  return (
    <div className="print-only">
      <header style={{ borderBottom: '1px solid #000', paddingBottom: '8px', marginBottom: '12px' }}>
        <h1 style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '-0.02em' }}>
          Voxel Sitemap Audit — report
        </h1>
        <p style={{ margin: '4px 0 0', fontSize: '11px' }}>
          Generated locally on {formatDateTime(meta.generatedAt)} · strict mode{' '}
          {meta.strict ? 'on' : 'off'} · expected origin{' '}
          {meta.expectedOrigin ? displayOrigin(meta.expectedOrigin) : 'not set'}
        </p>
      </header>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '10px' }}>
        <tbody>
          <tr>
            <th style={{ textAlign: 'left', padding: '2px 8px 2px 0' }}>Verdict</th>
            <td style={{ padding: '2px 0' }}>{verdict.label}</td>
            <th style={{ textAlign: 'left', padding: '2px 8px 2px 24px' }}>Files</th>
            <td style={{ padding: '2px 0' }}>{result.files.length}</td>
            <th style={{ textAlign: 'left', padding: '2px 8px 2px 24px' }}>Entries</th>
            <td style={{ padding: '2px 0' }}>{result.entries}</td>
          </tr>
          <tr>
            <th style={{ textAlign: 'left', padding: '2px 8px 2px 0' }}>Errors</th>
            <td style={{ padding: '2px 0' }}>{result.errors}</td>
            <th style={{ textAlign: 'left', padding: '2px 8px 2px 24px' }}>Warnings</th>
            <td style={{ padding: '2px 0' }}>{result.warnings}</td>
            <th style={{ textAlign: 'left', padding: '2px 8px 2px 24px' }}>Findings</th>
            <td style={{ padding: '2px 0' }}>{result.issues.length}</td>
          </tr>
        </tbody>
      </table>

      {result.files.length > 0 ? (
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '10px' }}>
          <caption style={{ textAlign: 'left', fontWeight: 700, paddingBottom: '4px' }}>Files audited</caption>
          <thead>
            <tr style={{ borderBottom: '1px solid #000', textAlign: 'left' }}>
              <th style={{ padding: '2px 8px 2px 0' }}>File</th>
              <th style={{ padding: '2px 8px 2px 0' }}>Kind</th>
              <th style={{ padding: '2px 0' }}>Entries</th>
            </tr>
          </thead>
          <tbody>
            {result.files.map((file) => (
              <tr key={file.file}>
                <td style={{ padding: '2px 8px 2px 0', wordBreak: 'break-all' }}>{file.file}</td>
                <td style={{ padding: '2px 8px 2px 0' }}>{file.kind}</td>
                <td style={{ padding: '2px 0' }}>{file.entries}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}

      {result.issues.length > 0 ? (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <caption style={{ textAlign: 'left', fontWeight: 700, paddingBottom: '4px' }}>Findings</caption>
          <thead>
            <tr style={{ borderBottom: '1px solid #000', textAlign: 'left' }}>
              <th style={{ padding: '2px 8px 2px 0' }}>Severity</th>
              <th style={{ padding: '2px 8px 2px 0' }}>Code</th>
              <th style={{ padding: '2px 8px 2px 0' }}>Finding</th>
              <th style={{ padding: '2px 8px 2px 0' }}>File</th>
              <th style={{ padding: '2px 0' }}>Location</th>
            </tr>
          </thead>
          <tbody>
            {result.issues.map((issue, index) => (
              <tr key={`${issue.file}-${issue.code}-${index}`} style={{ borderBottom: '1px solid #ddd' }}>
                <td style={{ padding: '2px 8px 2px 0', verticalAlign: 'top' }}>{issue.severity}</td>
                <td style={{ padding: '2px 8px 2px 0', verticalAlign: 'top' }}>{issue.code}</td>
                <td style={{ padding: '2px 8px 2px 0', verticalAlign: 'top' }}>
                  {issue.message}
                  <br />
                  <em>Fix: {remediationFor(issue.code)}</em>
                </td>
                <td style={{ padding: '2px 8px 2px 0', verticalAlign: 'top' }}>{issue.file}</td>
                <td style={{ padding: '2px 0', verticalAlign: 'top', wordBreak: 'break-all' }}>{issue.url ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p style={{ fontSize: '11px' }}>No findings: every check passed for the supplied files.</p>
      )}

      <footer style={{ marginTop: '12px', borderTop: '1px solid #000', paddingTop: '6px', fontSize: '10px' }}>
        Static QA only. Voxel Sitemap Audit does not crawl sites, fetch sitemaps or guarantee indexing. Generated on
        this device; nothing was transmitted.
      </footer>
    </div>
  );
}
