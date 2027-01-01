import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Wordmark } from './Wordmark';
import { VOXEL_APPS, VOXEL_STUDIO_URL } from '../lib/voxelApps';
import { VoxelAppsFooterLinks, VoxelAppsMenu } from './VoxelApps';
import { ArrowUpRight, PillLink } from './ui';

const NAV = [
  { to: '/audit', label: 'Audit' },
  { to: '/reports', label: 'Reports' },
  { to: '/docs', label: 'Checks' },
  { to: '/privacy', label: 'Privacy' },
  { to: '/about', label: 'About' },
];

const REPO_URL = 'https://github.com/itsdchanda/voxel-sitemap-audit';

function navClass({ isActive }: { isActive: boolean }): string {
  return [
    'rounded-full px-3 py-2 text-[0.86rem] font-medium transition-colors',
    isActive ? 'bg-surface-2 text-ink' : 'text-body hover:bg-surface-2 hover:text-ink',
  ].join(' ');
}

function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line/90 bg-white/85 backdrop-blur-md">
      <div className="page flex h-16 items-center justify-between gap-4">
        <Wordmark />

        <nav aria-label="Primary" className="hidden items-center gap-0.5 md:flex">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} className={navClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-1 md:flex">
          <VoxelAppsMenu />
          <PillLink to="/audit" size="sm" arrow>
            Open audit
          </PillLink>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-ink md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((value) => !value)}
        >
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true">
            {open ? (
              <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            ) : (
              <path d="M3.5 6h13M3.5 10h13M3.5 14h13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      {open ? (
        <div id="mobile-nav" className="border-t border-line bg-white md:hidden">
          <nav aria-label="Primary mobile" className="page flex flex-col py-2">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `border-b border-line/70 py-3 text-[0.95rem] font-medium last:border-0 ${
                    isActive ? 'text-ink' : 'text-body'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="py-3">
              <PillLink to="/audit" arrow className="w-full">
                Open audit
              </PillLink>
            </div>
            <p className="eyebrow pt-1 pb-2 text-muted">More Voxel apps</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 pb-4 text-[0.86rem]">
              {VOXEL_APPS.map((app) => (
                <a
                  key={app.href}
                  href={app.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="py-1 text-body hover:text-ink"
                >
                  {app.name}
                </a>
              ))}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="no-print mt-24 border-t border-line bg-surface">
      <div className="page py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-xs text-[0.86rem] leading-relaxed text-muted">
              Local-first XML sitemap QA for developers, agencies and site owners. Same checks in the browser and
              the command line.
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[0.72rem] font-semibold text-body">
              <span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden="true" />
              No cookies, no analytics, no accounts
            </p>
          </div>

          <div>
            <p className="eyebrow mb-3 text-muted">Product</p>
            <ul className="space-y-2 text-[0.86rem]">
              <li>
                <Link className="text-body hover:text-ink" to="/audit">
                  Audit workspace
                </Link>
              </li>
              <li>
                <Link className="text-body hover:text-ink" to="/reports">
                  Local history
                </Link>
              </li>
              <li>
                <Link className="text-body hover:text-ink" to="/docs">
                  Check reference
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-3 text-muted">Project</p>
            <ul className="space-y-2 text-[0.86rem]">
              <li>
                <Link className="text-body hover:text-ink" to="/about">
                  About
                </Link>
              </li>
              <li>
                <Link className="text-body hover:text-ink" to="/privacy">
                  Privacy
                </Link>
              </li>
              <li>
                <Link className="text-body hover:text-ink" to="/docs#cli">
                  Command line
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-3 text-muted">Source</p>
            <ul className="space-y-2 text-[0.86rem]">
              <li>
                <a
                  className="inline-flex items-center gap-1 text-body hover:text-ink"
                  href={REPO_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  GitHub repository
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <a
                  className="text-body hover:text-ink"
                  href={`${REPO_URL}/blob/main/LICENSE`}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  MIT license
                </a>
              </li>
              <li>
                <a
                  className="text-body hover:text-ink"
                  href={`${REPO_URL}/blob/main/SECURITY.md`}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  Security policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-line pt-6">
          <p className="eyebrow text-muted">More Voxel apps</p>
          <div className="mt-3">
            <VoxelAppsFooterLinks />
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-line pt-6 text-[0.78rem] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year}{' '}
            <a className="hover:text-ink" href={VOXEL_STUDIO_URL} target="_blank" rel="noreferrer noopener">
              Voxel Networks
            </a>{' '}
            · MIT licensed · Not affiliated with Google or Bing.
          </p>
          <p>Static QA only. No crawling, indexing or ranking guarantees.</p>
        </div>
      </div>
    </footer>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only-focusable no-print absolute top-3 left-3 z-50 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
