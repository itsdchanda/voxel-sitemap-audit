import type { AuditResult } from '../../lib/audit';
import { buildCsv, buildJsonReport, downloadFile, reportFileName } from '../../lib/report';
import { PillButton } from '../ui';

export interface ExportMeta {
  generatedAt: string;
  strict: boolean;
  expectedOrigin: string | null;
}

/** Export actions for a completed audit. Every file is built in the browser. */
export function ExportBar({ result, meta }: { result: AuditResult; meta: ExportMeta }) {
  const disabled = result.files.length === 0;

  const exportJson = () => {
    const report = buildJsonReport(result, {
      generatedAt: meta.generatedAt,
      strict: meta.strict,
      expectedOrigin: meta.expectedOrigin,
    });
    downloadFile(reportFileName(result, 'json'), 'application/json', `${JSON.stringify(report, null, 2)}\n`);
  };

  const exportCsv = () => {
    downloadFile(reportFileName(result, 'csv'), 'text/csv', buildCsv(result));
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <PillButton size="sm" onClick={exportCsv} disabled={disabled}>
        Export CSV
      </PillButton>
      <PillButton size="sm" onClick={exportJson} disabled={disabled}>
        Export JSON
      </PillButton>
      <PillButton size="sm" variant="quiet" onClick={() => window.print()} disabled={disabled}>
        Print summary
      </PillButton>
    </div>
  );
}
