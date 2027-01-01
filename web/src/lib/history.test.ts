import { beforeEach, describe, expect, it } from 'vitest';
import { audit, verdictOf, SITEMAP_NS } from './audit';
import {
  buildRun,
  clearRuns,
  compareRuns,
  deleteRun,
  HISTORY_LIMIT,
  isHistoryEnabled,
  loadRuns,
  saveRun,
  setHistoryEnabled,
} from './history';

const RUNS_KEY = 'voxel-sitemap-audit.runs.v1';

function sampleRun(errors: number) {
  const loc = errors > 0 ? '/relative' : 'https://example.com/a';
  const result = audit([
    {
      name: 'sitemap.xml',
      bytes: new TextEncoder().encode(
        `<urlset xmlns="${SITEMAP_NS}"><url><loc>${loc}</loc></url></urlset>`,
      ),
    },
  ]);
  return buildRun(result, verdictOf(result, false), {
    strict: false,
    expectedOrigin: 'https://example.com:443',
  });
}

describe('local history opt-in', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('is off by default and remembers the choice', () => {
    expect(isHistoryEnabled()).toBe(false);
    setHistoryEnabled(true);
    expect(isHistoryEnabled()).toBe(true);
    setHistoryEnabled(false);
    expect(isHistoryEnabled()).toBe(false);
  });

  it('starts empty', () => {
    expect(loadRuns()).toEqual([]);
  });
});

describe('storing runs', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('stores newest first', () => {
    const first = sampleRun(1);
    const second = sampleRun(0);
    saveRun(first);
    const runs = saveRun(second);
    expect(runs.map((run) => run.id)).toEqual([second.id, first.id]);
  });

  it('deletes one run and clears all of them', () => {
    const first = sampleRun(1);
    const second = sampleRun(0);
    saveRun(first);
    saveRun(second);

    const afterDelete = deleteRun(first.id);
    expect(afterDelete.map((run) => run.id)).toEqual([second.id]);

    expect(clearRuns()).toEqual([]);
    expect(loadRuns()).toEqual([]);
    expect(window.localStorage.getItem(RUNS_KEY)).toBeNull();
  });

  it('never stores locations, messages or sitemap contents', () => {
    const result = audit([
      {
        name: 'sitemap.xml',
        bytes: new TextEncoder().encode(
          `<urlset xmlns="${SITEMAP_NS}"><url><loc>https://example.com/secret-page</loc></url><url><loc>/relative</loc></url></urlset>`,
        ),
      },
    ]);
    const run = buildRun(result, verdictOf(result, false), {
      strict: false,
      expectedOrigin: 'https://example.com:443',
    });
    saveRun(run);

    const stored = window.localStorage.getItem(RUNS_KEY) ?? '';
    expect(stored).not.toContain('secret-page');
    expect(stored).not.toContain('/relative');
    expect(stored).not.toContain('<urlset');
    expect(stored).not.toContain('Expected an absolute');
    expect(stored).toContain('invalid-url');
    expect(stored).toContain('https://example.com:443');

    const parsed = JSON.parse(stored) as { files: { name: string }[]; counts: Record<string, number> }[];
    expect(parsed[0].files).toEqual([{ name: 'sitemap.xml', kind: 'urlset', entries: 2 }]);
    expect(parsed[0].counts).toEqual({ 'invalid-url': 1 });
    expect(run.totals.errors).toBe(1);
    expect(HISTORY_LIMIT).toBe(50);
  });
});

describe('comparing runs', () => {
  it('reports per-code and total differences', () => {
    const before = sampleRun(1);
    const after = sampleRun(0);
    const comparison = compareRuns(before, after);

    const errors = comparison.totals.find((row) => row.label === 'Errors');
    expect(errors).toEqual({ label: 'Errors', a: 1, b: 0, delta: -1 });

    const invalidUrl = comparison.rows.find((row) => row.code === 'invalid-url');
    expect(invalidUrl).toEqual({ code: 'invalid-url', a: 1, b: 0, delta: -1 });
  });
});
