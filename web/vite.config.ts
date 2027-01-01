/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

interface SeoRoute {
  path: string;
  priority: string;
  changefreq: string;
}

const routes = JSON.parse(
  readFileSync(fileURLToPath(new URL('./seo-routes.json', import.meta.url)), 'utf8'),
) as SeoRoute[];

/**
 * Absolute origin used for canonical URLs, robots.txt and sitemap.xml.
 *
 * Order: explicit VITE_PUBLIC_SITE_URL, then Vercel's production URL, then
 * localhost. Nothing is hardcoded to a domain this project does not own.
 */
function productionOrigin(): string {
  const explicit = process.env.VITE_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  return 'http://localhost:3000';
}

function xmlEscape(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function sitemapXml(origin: string): string {
  const urls = routes
    .map(
      (route) =>
        `  <url>\n    <loc>${xmlEscape(origin + route.path)}</loc>\n    <changefreq>${route.changefreq}</changefreq>\n    <priority>${route.priority}</priority>\n  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function robotsTxt(origin: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;
}

/**
 * Serves robots.txt and sitemap.xml from the route list in development and
 * writes them into the build output. In the sandbox dev server the request host
 * is used so the preview origin stays correct without a hardcoded domain.
 */
function seoFiles(): Plugin {
  const built = productionOrigin();
  return {
    name: 'voxel-seo-files',
    transformIndexHtml(html) {
      return html.replaceAll('__SITE_ORIGIN__', built);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? '').split('?')[0];
        const host = req.headers.host;
        const origin = host ? `http://${host}` : built;
        if (path === '/robots.txt') {
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end(robotsTxt(origin));
          return;
        }
        if (path === '/sitemap.xml') {
          res.setHeader('Content-Type', 'application/xml; charset=utf-8');
          res.end(sitemapXml(origin));
          return;
        }
        next();
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(built) });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(built) });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), seoFiles()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
    restoreMocks: true,
  },
  server: {
    port: 3000,
    strictPort: true,
  },
  preview: {
    port: 3000,
    strictPort: true,
  },
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
