import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { displayOrigin } from '../lib/audit';
import { deltaClass, deltaText } from '../lib/delta';
import { Eyebrow, PillButton, PillLink, Switch } from '../components/ui';
import { StatusChip } from '../components/audit/StatusChip';
import { titleFor } from '../lib/checks';
import {
  clearRuns,
  compareRuns,
  deleteRun,
  HISTORY_LIMIT,
  isHistoryEnabled,
  loadRuns,
  setHistoryEnabled,
  verdictForStatus,
  type HistoryRun,
} from '../lib/history';
import { usePageMeta } from '../lib/meta';
import { formatDateTime } from '../lib/report';

function RunCard({ run, onDelete }: { run: HistoryRun; onDelete: (id: string) => void }) {
  return (
    <li className="card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusChip verdict={verdictForStatus(run.verdict)} size="sm" />
            {run.strict ? <span className="chip">strict</span> : null}
            <span className="text-[0.8rem] font-semibold text-ink">{formatDateTime(run.createdAt)}</span>
          </div>
          <p className="hint mt-1.5">
            {run.totals.files} file{run.totals.files === 1 ? '' : 's'} · {run.totals.entries.toLocaleString()}{' '}
            entries · origin {run.expectedOrigin ? displayOrigin(run.expectedOrigin) : 'not set'}
          </p>
          <p className="mono mt-1 text-[0.72rem] break-all text-muted">
            {run.files.map((file) => file.name).join(', ') || 'no parsed files'}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-4 text-right">
            <div>
              <p className="text-[0.62rem] font-semibold tracking-[0.1em] text-muted uppercase">Errors</p>
              <p className={`text-[1.1rem] leading-tight font-extrabold ${run.totals.errors > 0 ? 'text-danger' : 'text-ink'}`}>
                {run.totals.errors}
              </p>
            </div>
            <div>
              <p className="text-[0.62rem] font-semibold tracking-[0.1em] text-muted uppercase">Warnings</p>
              <p className={`text-[1.1rem] leading-tight font-extrabold ${run.totals.warnings > 0 ? 'text-warn' : 'text-ink'}`}>
                {run.totals.warnings}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onDelete(run.id)}
            className="rounded-full border border-line px-2.5 py-1 text-[0.72rem] font-semibold text-muted hover:border-danger/40 hover:text-danger"
            aria-label={`Delete run from ${formatDateTime(run.createdAt)}`}
          >
            Delete
          </button>
        </div>
      </div>
    </li>
  );
}

export function Reports() {
  usePageMeta({
    title: 'Local audit history and comparison — Voxel Sitemap Audit',
    description:
      'Opt in to browser-local audit history, compare two runs by issue code and delete individual runs or all stored history at any time.',
    path: '/reports',
  });

  const [runs, setRuns] = useState<HistoryRun[]>(() => loadRuns());
  const [enabled, setEnabled] = useState(() => isHistoryEnabled());
  const [confirmClear, setConfirmClear] = useState(false);
  const [leftId, setLeftId] = useState<string>('');
  const [rightId, setRightId] = useState<string>('');

  const left = runs.find((run) => run.id === leftId) ?? runs[1];
  const right = runs.find((run) => run.id === rightId) ?? runs[0];
  const comparison = useMemo(() => (left && right ? compareRuns(left, right) : null), [left, right]);

  const toggle = (next: boolean) => {
    setHistoryEnabled(next);
    setEnabled(next);
  };

  const remove = (id: string) => {
    setRuns(deleteRun(id));
    if (leftId === id) setLeftId('');
    if (rightId === id) setRightId('');
  };

  const clear = () => {
    setRuns(clearRuns());
    setLeftId('');
    setRightId('');
    setConfirmClear(false);
  };

  return (
    <div className="page pt-10 pb-16 sm:pt-12">
      <div className="max-w-2xl">
        <Eyebrow>Reports</Eyebrow>
        <h1 className="h1-page mt-3">History you opt into.</h1>
        <p className="mt-4 text-[0.98rem] leading-relaxed text-body">
          Local history keeps a record of each audit you run so you can compare two runs after a fix. It stores
          counts only — never URLs, messages or sitemap contents — in this browser.
        </p>
      </div>

      <section className="card mt-8 p-5" aria-labelledby="history-toggle-heading">
        <h2 id="history-toggle-heading" className="sr-only">
          Local history settings
        </h2>
        <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr] sm:items-center">
          <Switch
            id="history-enabled"
            checked={enabled}
            onChange={toggle}
            label="Save audit summaries in this browser"
            description="Off by default. Counts, file names, timestamps and the expected origin only."
          />
          <div className="text-[0.78rem] text-muted sm:text-right">
            <p>
              <span className="font-semibold text-ink">{runs.length}</span> of {HISTORY_LIMIT} stored runs
            </p>
            <p className="mt-0.5">Stored locally · never transmitted</p>
          </div>
        </div>
        {!enabled ? (
          <p className="mt-4 rounded-lg border border-line bg-surface px-3 py-2 text-[0.78rem] text-body">
            History is off, so new audits are not recorded. Runs already stored remain until you delete them.
          </p>
        ) : null}
      </section>

      {runs.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line-strong bg-surface px-5 py-12 text-center">
          <p className="text-[0.95rem] font-semibold text-ink">No stored runs yet</p>
          <p className="hint mx-auto mt-1.5 max-w-md">
            {enabled
              ? 'Run an audit in the workspace and its summary will appear here for comparison.'
              : 'Turn history on above, then run an audit to keep a summary of it.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <PillLink to="/audit" arrow>
              Open the workspace
            </PillLink>
            <PillLink to="/docs" variant="light">
              What gets checked
            </PillLink>
          </div>
        </div>
      ) : (
        <>
          <section className="mt-8" aria-labelledby="compare-heading">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="compare-heading" className="h3-card">
                  Compare two runs
                </h2>
                <p className="hint mt-1">Differences are second run minus first run.</p>
              </div>
              {confirmClear ? (
                <div className="flex items-center gap-2">
                  <span className="text-[0.78rem] font-medium text-danger">Delete every stored run?</span>
                  <PillButton size="sm" onClick={clear} className="border-danger bg-danger text-white hover:bg-danger/90">
                    Yes, clear all
                  </PillButton>
                  <PillButton size="sm" variant="quiet" onClick={() => setConfirmClear(false)}>
                    Cancel
                  </PillButton>
                </div>
              ) : (
                <PillButton size="sm" variant="quiet" onClick={() => setConfirmClear(true)}>
                  Clear all history
                </PillButton>
              )}
            </div>

            {runs.length < 2 || !comparison || !left || !right ? (
              <p className="mt-3 rounded-xl border border-line bg-surface px-4 py-3 text-[0.82rem] text-body">
                Store at least two runs to compare them. One more audit and this panel fills in.
              </p>
            ) : (
              <div className="card mt-3 overflow-hidden">
                <div className="grid gap-3 border-b border-line p-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="label">First run</span>
                    <select value={left.id} onChange={(event) => setLeftId(event.target.value)} className="field">
                      {runs.map((run) => (
                        <option key={run.id} value={run.id}>
                          {formatDateTime(run.createdAt)} · {run.totals.errors}e / {run.totals.warnings}w
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="label">Second run</span>
                    <select value={right.id} onChange={(event) => setRightId(event.target.value)} className="field">
                      {runs.map((run) => (
                        <option key={run.id} value={run.id}>
                          {formatDateTime(run.createdAt)} · {run.totals.errors}e / {run.totals.warnings}w
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[28rem] border-collapse text-left text-[0.84rem]">
                    <caption className="sr-only">Difference between the two selected runs</caption>
                    <thead>
                      <tr className="table-head">
                        <th scope="col" className="px-4 py-2.5">
                          Metric
                        </th>
                        <th scope="col" className="px-4 py-2.5">
                          First
                        </th>
                        <th scope="col" className="px-4 py-2.5">
                          Second
                        </th>
                        <th scope="col" className="px-4 py-2.5">
                          Change
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {comparison.totals.map((row) => (
                        <tr key={row.label}>
                          <th scope="row" className="px-4 py-2.5 text-left font-semibold text-ink">
                            {row.label}
                          </th>
                          <td className="px-4 py-2.5 text-body">{row.a.toLocaleString()}</td>
                          <td className="px-4 py-2.5 text-body">{row.b.toLocaleString()}</td>
                          <td
                            className={`px-4 py-2.5 font-semibold ${deltaClass(
                              row.delta,
                              row.label === 'Errors' || row.label === 'Warnings' ? 'issues' : 'neutral',
                            )}`}
                          >
                            {deltaText(row.delta)}
                          </td>
                        </tr>
                      ))}
                      {comparison.rows.length > 0 ? (
                        <tr>
                          <th
                            scope="rowgroup"
                            colSpan={4}
                            className="bg-surface px-4 py-2 text-left text-[0.7rem] font-semibold tracking-[0.1em] text-muted uppercase"
                          >
                            By check
                          </th>
                        </tr>
                      ) : null}
                      {comparison.rows.map((row) => (
                        <tr key={row.code}>
                          <th scope="row" className="px-4 py-2.5 text-left">
                            <span className="mono text-[0.78rem] text-ink">{row.code}</span>
                            <span className="ml-2 text-[0.72rem] text-muted">{titleFor(row.code)}</span>
                          </th>
                          <td className="px-4 py-2.5 text-body">{row.a}</td>
                          <td className="px-4 py-2.5 text-body">{row.b}</td>
                          <td className={`px-4 py-2.5 font-semibold ${deltaClass(row.delta)}`}>
                            {deltaText(row.delta)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>

          <section className="mt-8" aria-labelledby="stored-heading">
            <h2 id="stored-heading" className="h3-card">
              Stored runs
            </h2>
            <p className="hint mt-1">Newest first. Delete a run at any time; it cannot be recovered.</p>
            <ul className="mt-3 space-y-2">
              {runs.map((run) => (
                <RunCard key={run.id} run={run} onDelete={remove} />
              ))}
            </ul>
          </section>
        </>
      )}

      <p className="mt-8 border-t border-line pt-4 text-[0.78rem] text-muted">
        History lives in this browser's local storage under{' '}
        <span className="mono">voxel-sitemap-audit.runs.v1</span>. Clearing site data removes it too. Read the{' '}
        <Link to="/privacy" className="font-semibold text-violet hover:underline">
          privacy note
        </Link>
        .
      </p>
    </div>
  );
}
