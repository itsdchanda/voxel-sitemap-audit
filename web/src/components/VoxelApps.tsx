import { useEffect, useId, useRef, useState } from 'react';
import { VOXEL_APPS, VOXEL_APPS_URL } from '../lib/voxelApps';
import { ArrowUpRight } from './ui';

/** Header popover listing the other Voxel apps. Keyboard and Escape friendly. */
export function VoxelAppsMenu() {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  return (
    <div ref={wrapper} className="relative">
      <button
        type="button"
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[0.86rem] font-medium text-body transition-colors hover:bg-surface-2 hover:text-ink"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        Voxel apps
        <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" aria-hidden="true">
          <path
            d="m2.5 4.5 3.5 3.5 3.5-3.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open ? (
        <div
          id={panelId}
          className="absolute top-full right-0 z-50 mt-2 w-[19rem] rounded-2xl border border-line bg-white p-2 shadow-[0_18px_48px_-24px_rgba(10,10,12,0.35)]"
        >
          <p className="eyebrow px-2.5 pt-2 pb-1.5 text-muted">More Voxel apps</p>
          <ul>
            {VOXEL_APPS.map((app) => (
              <li key={app.href}>
                <a
                  href={app.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-baseline justify-between gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-surface-2"
                >
                  <span className="text-[0.86rem] font-semibold text-ink">{app.name}</span>
                  <span className="text-[0.72rem] text-muted">{app.group}</span>
                </a>
              </li>
            ))}
          </ul>
          <a
            href={VOXEL_APPS_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-1 flex items-center justify-between rounded-xl border-t border-line px-2.5 py-2.5 text-[0.82rem] font-semibold text-ink hover:text-violet"
          >
            All Voxel apps
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      ) : null}
    </div>
  );
}

/** Compact suite links for the footer. */
export function VoxelAppsFooterLinks() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[0.82rem]">
      {VOXEL_APPS.map((app) => (
        <li key={app.href}>
          <a className="text-body hover:text-ink" href={app.href} target="_blank" rel="noreferrer noopener">
            {app.name}
          </a>
        </li>
      ))}
      <li>
        <a
          className="inline-flex items-center gap-1 font-semibold text-ink hover:text-violet"
          href={VOXEL_APPS_URL}
          target="_blank"
          rel="noreferrer noopener"
        >
          All Voxel apps
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </li>
    </ul>
  );
}
