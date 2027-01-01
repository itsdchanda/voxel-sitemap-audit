import type { DuplicateGroup } from '../../lib/audit';

export function DuplicatesPanel({ groups }: { groups: DuplicateGroup[] }) {
  if (groups.length === 0) return null;

  return (
    <section aria-labelledby="duplicates-heading" className="mt-8">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="duplicates-heading" className="h3-card">
          Duplicate locations
        </h2>
        <span className="text-[0.75rem] font-semibold text-muted">
          {groups.length} repeated URL{groups.length === 1 ? '' : 's'}
        </span>
      </div>
      <p className="hint mt-1">
        The same location appears in more than one entry across the supplied files. Keep one canonical entry per
        URL.
      </p>

      <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line">
        {groups.map((group) => (
          <li key={group.loc} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="mono min-w-0 break-all text-ink">{group.loc}</span>
            <span className="flex shrink-0 items-center gap-2">
              <span className="chip">×{group.count}</span>
              <span className="text-[0.72rem] text-muted">{group.files.join(', ')}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
