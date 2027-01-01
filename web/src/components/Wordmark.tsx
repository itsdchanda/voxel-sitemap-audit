import { Link } from 'react-router-dom';

/**
 * Voxel wordmark: the approved multicolour cube from the shared brand assets
 * (public/brand/voxel-logo.png, sampled at #FF0068 / #FFCA00 / #0BB2FF) next to
 * the Voxel name and the Sitemap Audit product label.
 */
export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5" aria-label="Voxel Sitemap Audit home">
      <img
        src="/brand/voxel-logo.png"
        alt=""
        width={28}
        height={28}
        className="h-7 w-7 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5"
      />
      <span className="flex items-baseline gap-2">
        <span className="font-display text-[1.08rem] font-extrabold tracking-[-0.03em] text-ink">Voxel</span>
        {compact ? null : (
          <span className="text-[0.86rem] font-medium tracking-[-0.01em] text-muted">Sitemap Audit</span>
        )}
        <span className="mb-0.5 h-1.5 w-1.5 rounded-full bg-pink" aria-hidden="true" />
      </span>
    </Link>
  );
}
