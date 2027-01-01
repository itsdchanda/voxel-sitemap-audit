import { useCallback, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  audit,
  displayOrigin,
  duplicateGroups,
  MAX_FILES,
  originOf,
  verdictOf,
  type AuditResult,
} from '../lib/audit';
import { newId, readSitemapFile, uniqueName, type QueuedFile } from '../lib/files';
import { buildRun, isHistoryEnabled, saveRun, setHistoryEnabled } from '../lib/history';
import { usePageMeta } from '../lib/meta';
import { formatBytes, formatDateTime } from '../lib/report';
import { SAMPLE_EXPECTED_ORIGIN, SAMPLE_FILES, SAMPLE_NOTE } from '../lib/samples';
import { DuplicatesPanel } from '../components/audit/DuplicatesPanel';
import { ExportBar } from '../components/audit/ExportBar';
import { FilesPanel } from '../components/audit/FilesPanel';
import { IssueExplorer } from '../components/audit/IssueExplorer';
import { PrintSummary } from '../components/audit/PrintSummary';
import { StatusChip } from '../components/audit/StatusChip';
import { SummaryStats } from '../components/audit/SummaryStats';
import { ArrowRight, CheckIcon, Eyebrow, PillButton, Switch } from '../components/ui';

type Status = 'idle' | 'reading' | 'running' | 'done';
type Tab = 'upload' | 'paste';

const SOURCE_LABEL: Record<QueuedFile['source'], string> = {
  file: 'uploaded',
  paste: 'pasted',
  sample: 'sample',
};

export function AuditWorkspace() {
  usePageMeta({
    title: 'Audit workspace — Voxel Sitemap Audit',
    description:
      'Drop multiple XML sitemaps or paste XML, set an expected origin and strict mode, then review, filter and export a full sitemap audit report.',
    path: '/audit',
  });

  const [tab, setTab] = useState<Tab>('upload');
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [pasted, setPasted] = useState('');
  const [pasteName, setPasteName] = useState('pasted-sitemap.xml');
  const [originInput, setOriginInput] = useState('');
  const [strict, setStrict] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<AuditResult | null>(null);
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);
  const [auditedOrigin, setAuditedOrigin] = useState<string | null>(null);
  const [originError, setOriginError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [historyOn, setHistoryOn] = useState(() => isHistoryEnabled());
  const [savedToHistory, setSavedToHistory] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const originRef = useRef<HTMLInputElement>(null);

  const verdict = result ? verdictOf(result, strict) : null;
  const duplicates = useMemo(() => (result ? duplicateGroups(result.issues) : []), [result]);
  const busy = status === 'reading' || status === 'running';
  const totalBytes = queue.reduce((sum, file) => sum + file.size, 0);

  const addFiles = useCallback(
    async (incoming: FileList | File[]) => {
      const list = Array.from(incoming);
      if (list.length === 0) return;
      setStatus('reading');
      setNotice(null);
      const errors: string[] = [];
      const added: QueuedFile[] = [];
      for (const file of list) {
        const { queued, error } = await readSitemapFile(file);
        if (queued) added.push(queued);
        if (error) errors.push(error);
      }
      setQueue((current) => {
        const names = current.map((file) => file.name);
        const next = [...current];
        for (const file of added) {
          const name = uniqueName(names, file.name);
          names.push(name);
          next.push({ ...file, name });
        }
        if (next.length > MAX_FILES) {
          setNotice(
            `Only the first ${MAX_FILES} files are kept. Remove one before adding another.`,
          );
          return next.slice(0, MAX_FILES);
        }
        return next;
      });
      if (errors.length > 0) setNotice(errors.join(' '));
      setStatus('idle');
    },
    [],
  );

  const addPasted = () => {
    const text = pasted.trim();
    if (!text) {
      setNotice('Paste sitemap XML first, then add it to the queue.');
      return;
    }
    const bytes = new TextEncoder().encode(text);
    setQueue((current) => {
      if (current.length >= MAX_FILES) {
        setNotice(`Only ${MAX_FILES} files are audited at once. Remove one first.`);
        return current;
      }
      const name = uniqueName(
        current.map((file) => file.name),
        pasteName.trim() || 'pasted-sitemap.xml',
      );
      return [
        ...current,
        { id: newId(), name, bytes, size: bytes.byteLength, source: 'paste' as const },
      ];
    });
    setPasted('');
    setNotice('Pasted XML added to the queue.');
  };

  const removeFile = (id: string) => {
    setQueue((current) => current.filter((file) => file.id !== id));
  };

  const runAudit = useCallback(
    (inputs: QueuedFile[], originValue: string, strictValue: boolean) => {
      if (inputs.length === 0) return;
      const trimmed = originValue.trim();
      const expected = trimmed ? originOf(trimmed) : null;
      if (trimmed && !expected) {
        setOriginError('Use an absolute origin such as https://example.com — no path, credentials or fragment.');
        originRef.current?.focus();
        return;
      }
      setOriginError(null);
      setStatus('running');
      setNotice(null);
      const payload = inputs.map((file) => ({ name: file.name, bytes: file.bytes }));

      window.setTimeout(() => {
        const next = audit(payload, { expectedOrigin: expected });
        const nextVerdict = verdictOf(next, strictValue);
        const stamp = new Date().toISOString();
        setResult(next);
        setGeneratedAt(stamp);
        setAuditedOrigin(expected);
        setStatus('done');
        setSavedToHistory(false);
        setAnnouncement(
          `Audit complete: ${next.errors} error${next.errors === 1 ? '' : 's'}, ${next.warnings} warning${
            next.warnings === 1 ? '' : 's'
          } across ${next.files.length} file${next.files.length === 1 ? '' : 's'}. ${nextVerdict.label}.`,
        );
        if (historyOn) {
          saveRun(buildRun(next, nextVerdict, { strict: strictValue, expectedOrigin: expected }));
          setSavedToHistory(true);
        }
      }, 40);
    },
    [historyOn],
  );

  const runCurrent = () => runAudit(queue, originInput, strict);

  const loadSamples = () => {
    const samples: QueuedFile[] = SAMPLE_FILES.map((file) => {
      const bytes = new TextEncoder().encode(file.xml);
      return { id: newId(), name: file.name, bytes, size: bytes.byteLength, source: 'sample' as const };
    });
    setQueue(samples);
    const nextOrigin = originInput.trim() ? originInput : SAMPLE_EXPECTED_ORIGIN;
    setOriginInput(nextOrigin);
    setNotice(`Loaded ${samples.length} sample files. ${SAMPLE_NOTE}`);
    runAudit(samples, nextOrigin, strict);
  };

  const clearAll = () => {
    setQueue([]);
    setResult(null);
    setGeneratedAt(null);
    setAuditedOrigin(null);
    setStatus('idle');
    setNotice(null);
    setOriginError(null);
    setAnnouncement('Workspace cleared.');
    setSavedToHistory(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const toggleHistory = (next: boolean) => {
    setHistoryEnabled(next);
    setHistoryOn(next);
    setNotice(
      next
        ? 'Local history is on. Future runs store counts only — no URLs, no messages.'
        : 'Local history is off. Runs already stored stay until you delete them.',
    );
  };

  return (
    <div className="page pt-10 pb-16 sm:pt-12">
      <div className="max-w-2xl">
        <Eyebrow>Workspace</Eyebrow>
        <h1 className="h1-page mt-3">Audit your sitemaps.</h1>
        <p className="mt-4 text-[0.98rem] leading-relaxed text-body">
          Add one or more XML sitemaps, set an expected origin if you want origin checks, then run the audit. Files
          are parsed on this device and never leave it.
        </p>
      </div>

      <div className="no-print mt-8 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <section className="card overflow-hidden" aria-labelledby="input-heading">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <h2 id="input-heading" className="text-[0.85rem] font-semibold text-ink">
              Sitemap input
            </h2>
            <div role="tablist" aria-label="Input method" className="flex rounded-full border border-line bg-surface p-0.5">
              {(
                [
                  { key: 'upload' as const, label: 'Files' },
                  { key: 'paste' as const, label: 'Paste XML' },
                ]
              ).map((option) => (
                <button
                  key={option.key}
                  role="tab"
                  type="button"
                  id={`tab-${option.key}`}
                  aria-selected={tab === option.key}
                  aria-controls={`panel-${option.key}`}
                  tabIndex={tab === option.key ? 0 : -1}
                  onClick={() => setTab(option.key)}
                  className={`rounded-full px-3 py-1.5 text-[0.78rem] font-semibold transition-colors ${
                    tab === option.key ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4">
            {tab === 'upload' ? (
              <div
                role="tabpanel"
                id="panel-upload"
                aria-labelledby="tab-upload"
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragging(false);
                  void addFiles(event.dataTransfer.files);
                }}
                className={`rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
                  dragging ? 'border-violet bg-violet-soft/60' : 'border-line-strong bg-surface'
                }`}
              >
                <p className="text-[0.92rem] font-semibold text-ink">Drop XML sitemaps here</p>
                <p className="hint mx-auto mt-1 max-w-sm">
                  Several files at once, up to {MAX_FILES} per run. Sitemaps stay in memory and are never uploaded.
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <PillButton size="sm" onClick={() => fileInputRef.current?.click()}>
                    Choose files
                  </PillButton>
                  <PillButton size="sm" variant="quiet" onClick={loadSamples}>
                    Load sample files
                  </PillButton>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".xml,text/xml,application/xml"
                  className="sr-only"
                  aria-label="Select XML sitemap files"
                  onChange={(event) => {
                    if (event.target.files) void addFiles(event.target.files);
                  }}
                />
                <p className="mt-4 text-[0.72rem] text-muted">
                  Uncompressed UTF-8 XML · 50 MB and 50,000 entries per file
                </p>
              </div>
            ) : (
              <div role="tabpanel" id="panel-paste" aria-labelledby="tab-paste">
                <label htmlFor="paste-xml" className="label">
                  Sitemap XML
                </label>
                <textarea
                  id="paste-xml"
                  value={pasted}
                  onChange={(event) => setPasted(event.target.value)}
                  spellCheck={false}
                  rows={9}
                  placeholder={'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://example.com/</loc></url>\n</urlset>'}
                  className="field mono resize-y leading-relaxed"
                />
                <div className="mt-3 flex flex-wrap items-end gap-2">
                  <div className="min-w-[12rem] flex-1">
                    <label htmlFor="paste-name" className="label">
                      Label for this input
                    </label>
                    <input
                      id="paste-name"
                      value={pasteName}
                      onChange={(event) => setPasteName(event.target.value)}
                      className="field"
                    />
                  </div>
                  <PillButton size="sm" onClick={addPasted}>
                    Add to queue
                  </PillButton>
                </div>
              </div>
            )}

            {queue.length > 0 ? (
              <div className="mt-4">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-[0.8rem] font-semibold text-ink">
                    Queue · {queue.length} file{queue.length === 1 ? '' : 's'} · {formatBytes(totalBytes)}
                  </h3>
                  <button
                    type="button"
                    onClick={clearAll}
                    className="text-[0.75rem] font-semibold text-muted hover:text-ink"
                  >
                    Clear all
                  </button>
                </div>
                <ul className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line">
                  {queue.map((file) => (
                    <li key={file.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                      <div className="min-w-0">
                        <p className="mono truncate text-[0.8rem] text-ink" title={file.name}>
                          {file.name}
                        </p>
                        <p className="text-[0.7rem] text-muted">
                          {SOURCE_LABEL[file.source]} · {formatBytes(file.size)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(file.id)}
                        className="shrink-0 rounded-full border border-line px-2.5 py-1 text-[0.72rem] font-semibold text-muted hover:border-ink/30 hover:text-ink"
                        aria-label={`Remove ${file.name} from the queue`}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>

        <section className="card h-fit p-4 lg:sticky lg:top-20" aria-labelledby="settings-heading">
          <h2 id="settings-heading" className="text-[0.85rem] font-semibold text-ink">
            Run settings
          </h2>

          <div className="mt-4">
            <label htmlFor="expected-origin" className="label">
              Expected site origin <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="expected-origin"
              ref={originRef}
              value={originInput}
              onChange={(event) => {
                setOriginInput(event.target.value);
                if (originError) setOriginError(null);
              }}
              placeholder="https://example.com"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={originError ? true : undefined}
              aria-describedby={originError ? 'origin-error' : 'origin-hint'}
              className={`field ${originError ? 'border-danger' : ''}`}
            />
            {originError ? (
              <p id="origin-error" role="alert" className="mt-1.5 text-[0.76rem] font-medium text-danger">
                {originError}
              </p>
            ) : (
              <p id="origin-hint" className="hint mt-1.5">
                URLs on another origin are reported as warnings. Scheme and port count.
              </p>
            )}
          </div>

          <div className="mt-5 border-t border-line pt-4">
            <Switch
              id="strict-mode"
              checked={strict}
              onChange={setStrict}
              label="Strict mode"
              description="Treat warnings as blocking, like --strict in the CLI."
            />
          </div>

          <div className="mt-5 border-t border-line pt-4">
            <Switch
              id="local-history"
              checked={historyOn}
              onChange={toggleHistory}
              label="Save runs to local history"
              description="Counts only, stored in this browser. No URLs, no messages."
            />
          </div>

          <div className="mt-5 space-y-2 border-t border-line pt-4">
            <PillButton
              onClick={runCurrent}
              disabled={queue.length === 0 || busy}
              variant="dark"
              className="w-full"
              arrow
            >
              {status === 'running' ? 'Auditing…' : status === 'reading' ? 'Reading files…' : 'Run audit'}
            </PillButton>
            <PillButton variant="light" onClick={clearAll} disabled={busy} className="w-full">
              Clear workspace
            </PillButton>
          </div>

          <p className="hint mt-4 border-t border-line pt-3">
            {queue.length === 0
              ? 'Add at least one sitemap to run the checks.'
              : `${queue.length} file${queue.length === 1 ? '' : 's'} ready.`}{' '}
            Nothing is transmitted.
          </p>
        </section>
      </div>

      <div className="no-print mt-4 min-h-[1.5rem]">
        {notice ? (
          <p role="status" className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[0.8rem] text-body">
            {notice}
          </p>
        ) : null}
        <p className="sr-only" role="status" aria-live="polite">
          {announcement}
        </p>
      </div>

      <div className="no-print mt-6">
        {busy ? (
          <div className="card flex items-center gap-3 px-5 py-8">
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-violet border-t-transparent"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-ink">
                {status === 'reading' ? 'Reading files on this device…' : 'Running fifteen checks…'}
              </p>
              <p className="hint mt-0.5">Large sitemaps can take a moment. Nothing leaves the page.</p>
            </div>
          </div>
        ) : result && verdict && generatedAt ? (
          <>
            <section aria-labelledby="report-heading" className="card font-workspace overflow-hidden">
              <div className="flex flex-wrap items-start justify-between gap-4 p-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 id="report-heading" className="sr-only">
                      Audit report
                    </h2>
                    <StatusChip verdict={verdict} />
                    {strict ? <span className="chip">strict mode</span> : null}
                    {result.truncated ? <span className="chip">truncated list</span> : null}
                  </div>
                  <p className="mt-2 text-[0.9rem] text-ink">{verdict.detail}</p>
                  <p className="hint mt-1">
                    {formatDateTime(generatedAt)} · origin{' '}
                    {auditedOrigin ? <span className="mono">{displayOrigin(auditedOrigin)}</span> : 'not set'}
                    {savedToHistory ? (
                      <>
                        {' · '}
                        <Link to="/reports" className="font-semibold text-violet hover:underline">
                          saved to local history
                        </Link>
                      </>
                    ) : null}
                  </p>
                </div>
                <ExportBar
                  result={result}
                  meta={{ generatedAt, strict, expectedOrigin: auditedOrigin }}
                />
              </div>
              <SummaryStats result={result} />
            </section>

            <IssueExplorer result={result} />
            <FilesPanel files={result.files} skipped={result.skipped} />
            <DuplicatesPanel groups={duplicates} />

            <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-4 text-[0.75rem] text-muted">
              <span className="inline-flex items-center gap-1">
                <CheckIcon className="h-3 w-3 text-ok" />
                Static checks only
              </span>
              <span>No crawling, no live HTTP status, no indexing guarantee.</span>
              <Link to="/docs" className="font-semibold text-violet hover:underline">
                What each check means
              </Link>
            </p>
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-line-strong bg-surface px-5 py-10 text-center">
            <p className="text-[0.95rem] font-semibold text-ink">Your report will appear here</p>
            <p className="hint mx-auto mt-1.5 max-w-md">
              Totals, severity, per-entry detail, duplicate locations and a fix for every finding — all computed in
              this browser tab.
            </p>
            <button
              type="button"
              onClick={loadSamples}
              className="mt-4 inline-flex items-center gap-1 text-[0.82rem] font-semibold text-violet hover:underline"
            >
              Try it with the sample files
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {result && verdict && generatedAt ? (
        <PrintSummary
          result={result}
          verdict={verdict}
          meta={{ generatedAt, strict, expectedOrigin: auditedOrigin }}
        />
      ) : null}
    </div>
  );
}
