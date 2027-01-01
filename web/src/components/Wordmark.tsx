import { Link } from 'react-router-dom';

/**
 * Compact Voxel wordmark: multicolour isometric cube plus the product name.
 * The pink accent sits on the cube's left face and the trailing dot.
 */
export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5" aria-label="Voxel Sitemap Audit home">
      <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden="true">
        <path d="M16 2 29 9.5 16 17 3 9.5z" fill="#5B3DF5" />
        <path d="M3 9.5 16 17v13L3 22.5z" fill="#FF4D97" />
        <path d="M29 9.5v13L16 30V17z" fill="#0A0A0C" />
      </svg>
      <span className="flex items-baseline gap-2">
        <span className="text-[1.06rem] font-extrabold tracking-[-0.03em] text-ink">Voxel</span>
        {compact ? null : (
          <span className="text-[0.86rem] font-medium tracking-[-0.01em] text-muted">Sitemap Audit</span>
        )}
        <span className="mb-0.5 h-1.5 w-1.5 rounded-full bg-pink" aria-hidden="true" />
      </span>
    </Link>
  );
}
