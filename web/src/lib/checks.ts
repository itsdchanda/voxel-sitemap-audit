import type { Severity } from './audit';

export type CheckGroup = 'File and format' | 'Structure and limits' | 'URLs and freshness';

export interface CheckDefinition {
  code: string;
  severity: Severity;
  title: string;
  group: CheckGroup;
  summary: string;
  remediation: string;
}

/**
 * Every check the CLI and the browser workspace run. The docs page and the
 * workspace remediation column are both generated from this list, so a code can
 * never drift between the two.
 */
export const CHECKS: CheckDefinition[] = [
  {
    code: 'file-size',
    severity: 'error',
    title: 'File larger than 50 MB',
    group: 'File and format',
    summary: 'The uncompressed file is above the 50 MB limit search engines accept for a single sitemap.',
    remediation: 'Split the sitemap into several files of at most 50,000 URLs and list them in a sitemap index.',
  },
  {
    code: 'encoding',
    severity: 'error',
    title: 'Not valid UTF-8',
    group: 'File and format',
    summary: 'The bytes are not strict UTF-8, so the XML declaration cannot be trusted or decoded safely.',
    remediation: 'Re-export the sitemap as UTF-8 without a legacy encoding such as UTF-16 or Latin-1.',
  },
  {
    code: 'unsafe-xml',
    severity: 'error',
    title: 'DOCTYPE or ENTITY declaration',
    group: 'File and format',
    summary: 'The document declares a DTD or entities. Both are rejected because they can expand into unsafe XML.',
    remediation: 'Remove the DOCTYPE and any ENTITY declarations; a sitemap needs neither.',
  },
  {
    code: 'xml-parse',
    severity: 'error',
    title: 'Malformed XML',
    group: 'File and format',
    summary: 'The XML parser could not read the document: unclosed tags, bad attributes or stray characters.',
    remediation: 'Validate the file in the generator that produced it and re-serialise the XML before shipping.',
  },
  {
    code: 'root',
    severity: 'error',
    title: 'Wrong root element or namespace',
    group: 'Structure and limits',
    summary: 'The root must be urlset or sitemapindex in the sitemaps.org 0.9 namespace.',
    remediation: 'Use <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"> for URLs, or sitemapindex for child sitemaps.',
  },
  {
    code: 'empty',
    severity: 'warning',
    title: 'No entries',
    group: 'Structure and limits',
    summary: 'The file parses but contains no url or sitemap entries.',
    remediation: 'Remove the empty file from robots.txt and your sitemap index, or populate it.',
  },
  {
    code: 'entry-count',
    severity: 'error',
    title: 'More than 50,000 entries',
    group: 'Structure and limits',
    summary: 'A single sitemap may list at most 50,000 URLs or child sitemaps.',
    remediation: 'Split the entries across several sitemaps and publish a sitemap index that lists them.',
  },
  {
    code: 'missing-loc',
    severity: 'error',
    title: 'Missing or repeated loc',
    group: 'Structure and limits',
    summary: 'Each entry must contain exactly one nonempty <loc> element.',
    remediation: 'Emit one <loc> per entry and drop entries whose URL is empty.',
  },
  {
    code: 'url-length',
    severity: 'error',
    title: 'Location longer than 2047 characters',
    group: 'Structure and limits',
    summary: 'The location is at or beyond the 2,048 character URL ceiling.',
    remediation: 'Shorten the path or move long query parameters into a canonical short URL.',
  },
  {
    code: 'invalid-url',
    severity: 'error',
    title: 'Invalid location',
    group: 'URLs and freshness',
    summary: 'The location is not an absolute HTTP(S) URL, or it contains credentials, a fragment or whitespace.',
    remediation: 'Emit a full absolute URL: https://example.com/path, with no user:password, no #fragment and no spaces.',
  },
  {
    code: 'origin-mismatch',
    severity: 'warning',
    title: 'Unexpected site origin',
    group: 'URLs and freshness',
    summary: 'The URL origin differs from the expected site origin you supplied.',
    remediation: 'Confirm the URL belongs in this property, or correct the host and scheme in the generator.',
  },
  {
    code: 'duplicate-loc',
    severity: 'warning',
    title: 'Repeated location',
    group: 'URLs and freshness',
    summary: 'The same location appears more than once across the supplied files.',
    remediation: 'Keep one canonical entry per URL and remove the duplicate from the other file.',
  },
  {
    code: 'invalid-lastmod',
    severity: 'warning',
    title: 'Invalid lastmod',
    group: 'URLs and freshness',
    summary: 'lastmod is not an ISO 8601 date or a timezone-aware date-time.',
    remediation: 'Use 2027-01-01 or 2027-01-01T09:30:00+00:00. Dates must exist and date-times need a timezone.',
  },
  {
    code: 'mixed-origins',
    severity: 'warning',
    title: 'Several origins in one file',
    group: 'URLs and freshness',
    summary: 'One file mixes hosts, schemes or ports.',
    remediation: 'Verify you are authorised to submit every host, and prefer one origin per sitemap.',
  },
  {
    code: 'file-read',
    severity: 'error',
    title: 'File could not be read',
    group: 'File and format',
    summary: 'The browser could not read the selected file.',
    remediation: 'Re-select the file, confirm it is not locked by another application, and try again.',
  },
];

export const CHECKS_BY_CODE: Record<string, CheckDefinition> = Object.fromEntries(
  CHECKS.map((check) => [check.code, check]),
);

export const CHECK_GROUPS: CheckGroup[] = ['File and format', 'Structure and limits', 'URLs and freshness'];

export function remediationFor(code: string): string {
  return CHECKS_BY_CODE[code]?.remediation ?? 'Review the entry and correct the XML before shipping.';
}

export function titleFor(code: string): string {
  return CHECKS_BY_CODE[code]?.title ?? code;
}
