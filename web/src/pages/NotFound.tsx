import { Link } from 'react-router-dom';
import { Eyebrow, PillLink } from '../components/ui';
import { usePageMeta } from '../lib/meta';

export function NotFound() {
  usePageMeta({
    title: 'Page not found — Voxel Sitemap Audit',
    description: 'This address is not part of Voxel Sitemap Audit. Return to the workspace, the check reference or the landing page.',
    path: '/404',
  });

  return (
    <div className="page flex min-h-[60vh] flex-col justify-center py-16">
      <div className="max-w-xl">
        <Eyebrow>404</Eyebrow>
        <h1 className="h1-page mt-3">This address is not in the sitemap.</h1>
        <p className="mt-4 text-[0.98rem] leading-relaxed text-body">
          The page you asked for does not exist. The workspace, the check reference and the privacy note are all one
          click away.
        </p>
        <div className="mt-7 flex flex-wrap gap-2">
          <PillLink to="/audit" arrow>
            Open the workspace
          </PillLink>
          <PillLink to="/" variant="light">
            Back to the landing page
          </PillLink>
        </div>
        <p className="mt-6 text-[0.82rem] text-muted">
          Looking for a specific check?{' '}
          <Link to="/docs" className="font-semibold text-violet hover:underline">
            Browse the reference
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
