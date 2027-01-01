import { useEffect } from 'react';

export interface PageMeta {
  title: string;
  description: string;
  path: string;
}

/** Absolute site origin, without a hardcoded domain this project does not own. */
export function siteOrigin(): string {
  const configured = import.meta.env.VITE_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  if (typeof window !== 'undefined') return window.location.origin;
  return '';
}

function upsertMeta(selector: string, create: () => HTMLElement, content: string): void {
  let element = document.head.querySelector<HTMLElement>(selector);
  if (!element) {
    element = create();
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

/**
 * Sets the document title, description, canonical URL and Open Graph tags for
 * the current route. Runs in the browser only; the static index.html carries
 * the same defaults for crawlers that do not execute scripts.
 */
export function usePageMeta({ title, description, path }: PageMeta): void {
  useEffect(() => {
    document.title = title;

    upsertMeta(
      'meta[name="description"]',
      () => {
        const tag = document.createElement('meta');
        tag.setAttribute('name', 'description');
        return tag;
      },
      description,
    );

    const canonicalUrl = `${siteOrigin()}${path}`;
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    upsertMeta(
      'meta[property="og:title"]',
      () => {
        const tag = document.createElement('meta');
        tag.setAttribute('property', 'og:title');
        return tag;
      },
      title,
    );
    upsertMeta(
      'meta[property="og:description"]',
      () => {
        const tag = document.createElement('meta');
        tag.setAttribute('property', 'og:description');
        return tag;
      },
      description,
    );
    upsertMeta(
      'meta[property="og:url"]',
      () => {
        const tag = document.createElement('meta');
        tag.setAttribute('property', 'og:url');
        return tag;
      },
      canonicalUrl,
    );
  }, [title, description, path]);
}
