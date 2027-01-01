import indexXml from '../samples/sitemap-index.xml?raw';
import productsXml from '../samples/products.xml?raw';
import sitemapXml from '../samples/sitemap.xml?raw';

export interface SampleFile {
  name: string;
  xml: string;
}

/**
 * Synthetic fixtures shipped with the app. They use the reserved example.com
 * and example.net domains, contain deliberate defects, and are labelled as
 * samples everywhere they appear in the interface.
 */
export const SAMPLE_FILES: SampleFile[] = [
  { name: 'sitemap.xml', xml: sitemapXml },
  { name: 'products.xml', xml: productsXml },
  { name: 'sitemap-index.xml', xml: indexXml },
];

export const SAMPLE_EXPECTED_ORIGIN = 'https://example.com';

export const SAMPLE_NOTE =
  'Sample data: synthetic example.com files with deliberate defects. Nothing here comes from a real site.';
