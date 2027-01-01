/**
 * Browser sitemap audit engine.
 *
 * This module mirrors the checks in `voxel_sitemap_audit.py` (same codes, same
 * severities, same issue order) so the workspace and the CLI agree. It never
 * performs a network request: every input is already in memory.
 *
 * Known, documented divergence: parser error *messages* come from the browser
 * XML parser rather than ElementTree, so message text for `xml-parse` differs.
 * Codes, severities, counts, files, order and locations are identical.
 */

export const MAX_BYTES = 52_428_800;
export const MAX_ENTRIES = 50_000;
export const MAX_FILES = 40;
export const MAX_ISSUES = 5_000;
export const SITEMAP_NS = 'http://www.sitemaps.org/schemas/sitemap/0.9';

export type Severity = 'error' | 'warning';
export type SitemapKind = 'urlset' | 'sitemapindex';

export interface AuditInput {
  name: string;
  bytes: Uint8Array;
}

export interface AuditIssue {
  file: string;
  severity: Severity;
  code: string;
  message: string;
  url?: string;
  /** 1-based entry position inside the file, when the issue belongs to an entry. */
  entry?: number;
}

export interface AuditFileSummary {
  file: string;
  kind: SitemapKind;
  entries: number;
  bytes: number;
  issues: number;
}

export interface SkippedInput {
  name: string;
  reason: string;
}

export interface AuditResult {
  files: AuditFileSummary[];
  errors: number;
  warnings: number;
  issues: AuditIssue[];
  /** Total entries across every parsed file. */
  entries: number;
  /** True when the issue list hit MAX_ISSUES; counts are still complete. */
  truncated: boolean;
  /** Inputs beyond MAX_FILES, which were not read. */
  skipped: SkippedInput[];
}

export interface AuditOptions {
  expectedOrigin?: string | null;
  maxBytes?: number;
  maxEntries?: number;
  maxIssues?: number;
  maxFiles?: number;
}

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const DATE_TIME =
  /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:[.,]\d{1,9})?)?(Z|z|[+-]\d{2}:?\d{2})$/;

function isRealDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

/**
 * Accepts an ISO date or a timezone-aware ISO date-time, matching the CLI's
 * `valid_date`: naive date-times and impossible dates are rejected.
 */
export function validDate(value: string): boolean {
  const dateOnly = DATE_ONLY.exec(value);
  if (dateOnly) {
    return isRealDate(Number(dateOnly[1]), Number(dateOnly[2]), Number(dateOnly[3]));
  }
  const match = DATE_TIME.exec(value);
  if (!match) return false;
  const [, year, month, day, hour, minute, second, zone] = match;
  if (!isRealDate(Number(year), Number(month), Number(day))) return false;
  if (Number(hour) > 23 || Number(minute) > 59) return false;
  if (second !== undefined && Number(second) > 59) return false;
  if (zone !== 'Z' && zone !== 'z') {
    const offsetHours = Number(zone.slice(1, 3));
    const offsetMinutes = Number(zone.replace(':', '').slice(3, 5));
    if (offsetHours > 23 || offsetMinutes > 59) return false;
  }
  return true;
}

/**
 * Canonical origin `scheme://host:port` for an absolute HTTP(S) URL without
 * credentials, fragments or whitespace. Returns null when the URL is unusable,
 * exactly like the CLI's `origin_of`.
 */
export function originOf(value: string): string | null {
  if (!value || /\s/.test(value)) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  const scheme = url.protocol.replace(':', '').toLowerCase();
  if (scheme !== 'http' && scheme !== 'https') return null;
  if (url.username || url.password || url.hash) return null;
  if (!url.hostname) return null;
  const port = url.port ? Number(url.port) : scheme === 'https' ? 443 : 80;
  if (!Number.isInteger(port) || port < 1 || port > 65535) return null;
  return `${scheme}://${url.hostname.toLowerCase()}:${port}`;
}

/** Human-readable origin, for display only. */
export function displayOrigin(origin: string | null): string {
  if (!origin) return '';
  const match = /^(https?):\/\/(.+):(\d+)$/.exec(origin);
  if (!match) return origin;
  const [, scheme, host, port] = match;
  const defaultPort = scheme === 'https' ? '443' : '80';
  return port === defaultPort ? `${scheme}://${host}` : `${scheme}://${host}:${port}`;
}

/** Element text before the first child element, like ElementTree's `.text`. */
function textOf(element: Element): string {
  let text = '';
  for (const node of Array.from(element.childNodes)) {
    if (node.nodeType === 3 || node.nodeType === 4) {
      text += node.nodeValue ?? '';
    } else {
      break;
    }
  }
  return text;
}

function childrenNamed(parent: Element, name: string): Element[] {
  return Array.from(parent.children).filter(
    (child) => child.namespaceURI === SITEMAP_NS && child.localName === name,
  );
}

function parseXml(text: string): Document | null {
  try {
    const doc = new DOMParser().parseFromString(text, 'application/xml');
    if (doc.getElementsByTagName('parsererror').length > 0) return null;
    if (!doc.documentElement) return null;
    return doc;
  } catch {
    return null;
  }
}

/**
 * Runs every check over the supplied inputs. Pure and synchronous: no DOM
 * outside the XML parser, no storage, no network.
 */
export function audit(inputs: AuditInput[], options: AuditOptions = {}): AuditResult {
  const expectedOrigin = options.expectedOrigin ?? null;
  const maxBytes = options.maxBytes ?? MAX_BYTES;
  const maxEntries = options.maxEntries ?? MAX_ENTRIES;
  const maxIssues = options.maxIssues ?? MAX_ISSUES;
  const maxFiles = options.maxFiles ?? MAX_FILES;

  const issues: AuditIssue[] = [];
  const files: AuditFileSummary[] = [];
  const skipped: SkippedInput[] = [];
  const seen = new Map<string, number>();
  let errors = 0;
  let warnings = 0;
  let totalEntries = 0;
  let truncated = false;

  const record = (issue: AuditIssue) => {
    if (issue.severity === 'error') errors += 1;
    else warnings += 1;
    if (issues.length < maxIssues) issues.push(issue);
    else truncated = true;
  };

  const add = (
    file: string,
    severity: Severity,
    code: string,
    message: string,
    url?: string,
    entry?: number,
  ) => {
    const issue: AuditIssue = { file, severity, code, message };
    if (url !== undefined) issue.url = url;
    if (entry !== undefined) issue.entry = entry;
    record(issue);
  };

  inputs.forEach((input, index) => {
    if (index >= maxFiles) {
      skipped.push({ name: input.name, reason: `Only the first ${maxFiles} files are audited at once.` });
      return;
    }

    const file = input.name;
    const byteLength = input.bytes.byteLength;

    if (byteLength > maxBytes) {
      add(file, 'error', 'file-size', 'Sitemap exceeds 50 MB uncompressed.');
      return;
    }

    let xml: string;
    try {
      xml = new TextDecoder('utf-8', { fatal: true }).decode(input.bytes);
    } catch {
      add(file, 'error', 'encoding', 'Sitemap must be UTF-8 XML.');
      return;
    }

    if (/<!DOCTYPE|<!ENTITY/i.test(xml)) {
      add(file, 'error', 'unsafe-xml', 'DOCTYPE and ENTITY declarations are not supported.');
      return;
    }

    const doc = parseXml(xml);
    if (!doc) {
      add(file, 'error', 'xml-parse', 'Sitemap XML could not be parsed.');
      return;
    }

    const root = doc.documentElement;
    const rootName = root.namespaceURI === SITEMAP_NS ? root.localName : null;
    if (rootName !== 'urlset' && rootName !== 'sitemapindex') {
      add(file, 'error', 'root', 'Expected sitemap namespace and urlset or sitemapindex.');
      return;
    }

    const kind: SitemapKind = rootName;
    const entries = childrenNamed(root, kind === 'urlset' ? 'url' : 'sitemap');
    const fileSummary: AuditFileSummary = {
      file,
      kind,
      entries: entries.length,
      bytes: byteLength,
      issues: 0,
    };
    files.push(fileSummary);
    totalEntries += entries.length;

    const fileIssueStart = issues.length;

    if (entries.length === 0) {
      add(file, 'warning', 'empty', 'No sitemap entries.');
    }
    if (entries.length > maxEntries) {
      add(file, 'error', 'entry-count', 'Sitemap exceeds 50,000 entries.');
    }

    const origins = new Set<string>();

    entries.forEach((entry, entryIndex) => {
      const position = entryIndex + 1;
      const locations = childrenNamed(entry, 'loc');
      const first = locations[0];
      const loc = first ? textOf(first).trim() : '';

      if (locations.length !== 1 || loc === '') {
        add(file, 'error', 'missing-loc', 'Each entry needs exactly one nonempty loc.', undefined, position);
        return;
      }

      if (loc.length >= 2048) {
        add(file, 'error', 'url-length', 'Location must be shorter than 2048 characters.', loc, position);
      }

      const origin = originOf(loc);
      if (origin === null) {
        add(
          file,
          'error',
          'invalid-url',
          'Expected an absolute HTTP(S) URL without credentials or fragments.',
          loc,
          position,
        );
      } else {
        origins.add(origin);
        if (expectedOrigin && origin !== expectedOrigin) {
          add(file, 'warning', 'origin-mismatch', 'URL origin differs from the supplied site origin.', loc, position);
        }
      }

      const seenKey = `${kind}\u0000${loc}`;
      const occurrences = (seen.get(seenKey) ?? 0) + 1;
      seen.set(seenKey, occurrences);
      if (occurrences > 1) {
        add(file, 'warning', 'duplicate-loc', 'Location occurs more than once in supplied files.', loc, position);
      }

      for (const lastmod of childrenNamed(entry, 'lastmod')) {
        if (!validDate(textOf(lastmod).trim())) {
          add(
            file,
            'warning',
            'invalid-lastmod',
            'Use an ISO date or timezone-aware date-time.',
            loc,
            position,
          );
        }
      }
    });

    if (origins.size > 1) {
      add(file, 'warning', 'mixed-origins', 'Multiple origins in this file; verify cross-site submission authorization.');
    }

    fileSummary.issues = issues.length - fileIssueStart;
  });

  return {
    files,
    errors,
    warnings,
    issues,
    entries: totalEntries,
    truncated,
    skipped,
  };
}

export interface Verdict {
  status: 'clear' | 'warnings' | 'blocked';
  label: string;
  detail: string;
}

/** Verdict shown in the workspace; strict mode promotes warnings to blocking. */
export function verdictOf(result: AuditResult, strict: boolean): Verdict {
  if (result.errors > 0) {
    return {
      status: 'blocked',
      label: 'Blocked',
      detail: `${result.errors} error${result.errors === 1 ? '' : 's'} must be fixed before this sitemap ships.`,
    };
  }
  if (strict && result.warnings > 0) {
    return {
      status: 'blocked',
      label: 'Blocked by strict mode',
      detail: `${result.warnings} warning${result.warnings === 1 ? '' : 's'} treated as ${
        result.warnings === 1 ? 'an error' : 'errors'
      } because strict mode is on.`,
    };
  }
  if (result.warnings > 0) {
    return {
      status: 'warnings',
      label: 'Passes with warnings',
      detail: `${result.warnings} advisory warning${result.warnings === 1 ? '' : 's'} to review.`,
    };
  }
  return { status: 'clear', label: 'Clear', detail: 'No errors or warnings in the supplied files.' };
}

export function countByCode(issues: AuditIssue[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const issue of issues) counts[issue.code] = (counts[issue.code] ?? 0) + 1;
  return counts;
}

export interface DuplicateGroup {
  loc: string;
  count: number;
  files: string[];
}

/** Locations that appear more than once, across every supplied file. */
export function duplicateGroups(issues: AuditIssue[]): DuplicateGroup[] {
  const groups = new Map<string, DuplicateGroup>();
  for (const issue of issues) {
    if (issue.code !== 'duplicate-loc' || !issue.url) continue;
    const existing = groups.get(issue.url);
    if (existing) {
      existing.count += 1;
      if (!existing.files.includes(issue.file)) existing.files.push(issue.file);
    } else {
      groups.set(issue.url, { loc: issue.url, count: 2, files: [issue.file] });
    }
  }
  return Array.from(groups.values()).sort((a, b) => b.count - a.count || a.loc.localeCompare(b.loc));
}
