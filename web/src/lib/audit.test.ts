import { describe, expect, it } from 'vitest';
import {
  audit,
  countByCode,
  duplicateGroups,
  MAX_BYTES,
  MAX_ENTRIES,
  originOf,
  SITEMAP_NS,
  validDate,
  verdictOf,
  type AuditInput,
  type AuditResult,
} from './audit';

const encoder = new TextEncoder();

function file(name: string, text: string): AuditInput {
  return { name, bytes: encoder.encode(text) };
}

function sitemap(body: string, kind: 'urlset' | 'sitemapindex' = 'urlset'): string {
  return `<${kind} xmlns="${SITEMAP_NS}">${body}</${kind}>`;
}

function codes(result: AuditResult): string[] {
  return result.issues.map((issue) => issue.code);
}

function url(loc: string, lastmod?: string): string {
  return `<url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
}

describe('audit: clean input', () => {
  it('reports no findings for a valid sitemap', () => {
    const result = audit([file('sitemap.xml', sitemap(url('https://example.com/a', '2027-01-01')))]);
    expect(result.errors).toBe(0);
    expect(result.warnings).toBe(0);
    expect(result.files).toHaveLength(1);
    expect(result.files[0].kind).toBe('urlset');
    expect(result.files[0].entries).toBe(1);
    expect(result.entries).toBe(1);
  });

  it('keeps the protocol limits in step with the CLI', () => {
    expect(MAX_BYTES).toBe(52_428_800);
    expect(MAX_ENTRIES).toBe(50_000);
    expect(SITEMAP_NS).toBe('http://www.sitemaps.org/schemas/sitemap/0.9');
  });

  it('accepts a sitemap index and counts its child sitemaps', () => {
    const result = audit([
      file(
        'index.xml',
        sitemap(
          '<sitemap><loc>https://example.com/a.xml</loc></sitemap><sitemap><loc>https://example.com/b.xml</loc></sitemap>',
          'sitemapindex',
        ),
      ),
    ]);
    expect(result.errors).toBe(0);
    expect(result.files[0].kind).toBe('sitemapindex');
    expect(result.files[0].entries).toBe(2);
  });

  it('strips a UTF-8 byte-order mark before parsing', () => {
    const result = audit([file('bom.xml', `\ufeff${sitemap(url('https://example.com/bom'))}`)]);
    expect(result.errors).toBe(0);
    expect(result.files).toHaveLength(1);
  });
});

describe('audit: locations and duplicates', () => {
  it('reports invalid lastmod, duplicate locations and relative URLs', () => {
    const entry = url('https://example.com/a', '2027-02-30');
    const result = audit([
      file('a.xml', sitemap(entry)),
      file('b.xml', sitemap(`${entry}${url('/relative')}`)),
    ]);
    expect(result.errors).toBe(1);
    expect(codes(result)).toContain('duplicate-loc');
    expect(codes(result)).toContain('invalid-lastmod');
    expect(codes(result)).toContain('invalid-url');
    const duplicate = result.issues.find((issue) => issue.code === 'duplicate-loc');
    expect(duplicate?.file).toBe('b.xml');
    expect(duplicate?.url).toBe('https://example.com/a');
  });

  it('flags credentials, fragments, bad ports, whitespace and long URLs', () => {
    const long = `https://example.com/${'a'.repeat(2048)}`;
    const result = audit([
      file(
        'bad.xml',
        sitemap(
          [
            url(`https://demo:${'demo-pass'}@example.com/private`),
            url('https://example.com/legal#terms'),
            url('https://example.com:99999/port'),
            url('https://example.com/space in path'),
            url(long),
          ].join(''),
        ),
      ),
    ]);
    const invalid = result.issues.filter((issue) => issue.code === 'invalid-url');
    expect(invalid).toHaveLength(4);
    expect(codes(result)).toContain('url-length');
  });

  it('accepts a 2047 character location', () => {
    const loc = `https://example.com/${'a'.repeat(2027)}`;
    expect(loc).toHaveLength(2047);
    const result = audit([file('ok.xml', sitemap(url(loc)))]);
    expect(codes(result)).not.toContain('url-length');
  });

  it('requires exactly one nonempty loc', () => {
    const result = audit([
      file(
        'loc.xml',
        sitemap(
          '<url><lastmod>2026-01-01</lastmod></url><url><loc>   </loc></url><url><loc>https://example.com/a</loc><loc>https://example.com/b</loc></url>',
        ),
      ),
    ]);
    expect(result.issues.filter((issue) => issue.code === 'missing-loc')).toHaveLength(3);
    expect(result.errors).toBe(3);
  });

  it('warns about an unexpected origin without treating it as an error', () => {
    const result = audit([file('other.xml', sitemap(url('https://other.example/a')))], {
      expectedOrigin: originOf('https://example.com'),
    });
    expect(result.errors).toBe(0);
    expect(result.warnings).toBe(1);
    expect(codes(result)).toEqual(['origin-mismatch']);
  });

  it('normalises host case and default ports when comparing origins', () => {
    const result = audit([file('case.xml', sitemap(url('https://EXAMPLE.com/a')))], {
      expectedOrigin: originOf('https://example.com:443'),
    });
    expect(result.issues).toHaveLength(0);
    expect(originOf('https://EXAMPLE.com')).toBe(originOf('https://example.com:443'));
  });

  it('warns when one file mixes origins', () => {
    const result = audit([
      file('mixed.xml', sitemap(url('https://example.com/a') + url('https://shop.example.net/b'))),
    ]);
    expect(codes(result)).toEqual(['mixed-origins']);
    expect(result.warnings).toBe(1);
  });

  it('groups repeated locations for the duplicates panel', () => {
    const entry = url('https://example.com/dup');
    const result = audit([file('a.xml', sitemap(entry)), file('b.xml', sitemap(entry + entry))]);
    const groups = duplicateGroups(result.issues);
    expect(groups).toHaveLength(1);
    expect(groups[0].loc).toBe('https://example.com/dup');
    expect(groups[0].count).toBe(3);
    expect(groups[0].files).toEqual(['b.xml']);
  });
});

describe('audit: unsafe and malformed XML', () => {
  it('rejects DOCTYPE declarations before parsing', () => {
    const result = audit([file('doctype.xml', `<!DOCTYPE urlset [<!ENTITY x "y">]>${sitemap('')}`)]);
    expect(codes(result)).toEqual(['unsafe-xml']);
    expect(result.errors).toBe(1);
  });

  it('rejects ENTITY declarations', () => {
    const result = audit([file('entity.xml', `<!ENTITY probe "value">${sitemap('')}`)]);
    expect(codes(result)).toEqual(['unsafe-xml']);
  });

  it('reports malformed XML without throwing', () => {
    const result = audit([file('broken.xml', `<urlset xmlns="${SITEMAP_NS}"><url></urlset>`)]);
    expect(codes(result)).toEqual(['xml-parse']);
    expect(result.issues[0].message.length).toBeGreaterThan(0);
  });

  it('rejects a missing sitemap namespace', () => {
    const result = audit([file('bare.xml', '<urlset><url><loc>https://example.com/</loc></url></urlset>')]);
    expect(codes(result)).toEqual(['root']);
  });

  it('rejects bytes that are not strict UTF-8', () => {
    const bytes = new Uint8Array([
      ...encoder.encode(`<urlset xmlns="${SITEMAP_NS}"><url><loc>https://example.com/caf`),
      0xe9,
      ...encoder.encode('</loc></url></urlset>'),
    ]);
    const result = audit([{ name: 'latin1.xml', bytes }]);
    expect(codes(result)).toEqual(['encoding']);
  });
});

describe('audit: bounded resources', () => {
  it('refuses files above the byte ceiling without reading entries', () => {
    const result = audit([file('big.xml', sitemap(url('https://example.com/a')))], { maxBytes: 10 });
    expect(codes(result)).toEqual(['file-size']);
    expect(result.files).toHaveLength(0);
  });

  it('flags too many entries using the configurable ceiling', () => {
    const entries = Array.from({ length: 3 }, (_, index) => url(`https://example.com/${index}`)).join('');
    const result = audit([file('many.xml', sitemap(entries))], { maxEntries: 2 });
    expect(codes(result)).toEqual(['entry-count']);
  });

  it('caps the number of audited files and reports the rest as skipped', () => {
    const result = audit([file('a.xml', sitemap('')), file('b.xml', sitemap(''))], { maxFiles: 1 });
    expect(result.files).toHaveLength(1);
    expect(result.skipped).toEqual([{ name: 'b.xml', reason: 'Only the first 1 files are audited at once.' }]);
  });

  it('truncates the stored issue list but keeps complete counts', () => {
    const entries = Array.from({ length: 5 }, (_, index) => url(`https://other.example/${index}`)).join('');
    const result = audit([file('many.xml', sitemap(entries))], {
      expectedOrigin: originOf('https://example.com'),
      maxIssues: 2,
    });
    expect(result.issues).toHaveLength(2);
    expect(result.truncated).toBe(true);
    expect(result.warnings).toBe(5);
  });
});

describe('audit: verdicts and summaries', () => {
  it('treats warnings as blocking only in strict mode', () => {
    const result = audit([file('warn.xml', sitemap(url('https://example.com/a', '2027-02-30')))]);
    expect(result.errors).toBe(0);
    expect(verdictOf(result, false).status).toBe('warnings');
    expect(verdictOf(result, true).status).toBe('blocked');
    expect(verdictOf(result, true).label).toBe('Blocked by strict mode');
  });

  it('reports an error verdict even with strict mode off', () => {
    const result = audit([file('err.xml', sitemap(url('/relative')))]);
    expect(verdictOf(result, false).status).toBe('blocked');
  });

  it('reports a clear verdict for a clean file', () => {
    const result = audit([file('ok.xml', sitemap(url('https://example.com/a')))]);
    expect(verdictOf(result, false).status).toBe('clear');
  });

  it('counts findings by code', () => {
    const result = audit([
      file('a.xml', sitemap(url('/one') + url('/two'))),
    ]);
    expect(countByCode(result.issues)).toEqual({ 'invalid-url': 2 });
  });
});

describe('originOf', () => {
  it('rejects fragments, credentials, invalid ports and non-HTTP schemes', () => {
    expect(originOf('https://example.com/a#section')).toBeNull();
    expect(originOf(`https://demo:${'demo-pass'}@example.com/a`)).toBeNull();
    expect(originOf('https://example.com:99999/a')).toBeNull();
    expect(originOf('ftp://example.com/a')).toBeNull();
    expect(originOf('/relative')).toBeNull();
    expect(originOf('https://example.com/a b')).toBeNull();
  });

  it('canonicalises scheme, host case and port', () => {
    expect(originOf('https://EXAMPLE.com')).toBe('https://example.com:443');
    expect(originOf('http://example.com')).toBe('http://example.com:80');
    expect(originOf('https://example.com:8443/x')).toBe('https://example.com:8443');
  });
});

describe('validDate', () => {
  it.each([
    '2027-01-01',
    '2028-02-29',
    '2027-01-01T10:00:00Z',
    '2027-01-01T10:00Z',
    '2027-01-01T10:00+02:00',
    '2026-12-31T23:59:59.123Z',
    '2027-01-01 10:00:00+00:00',
  ])('accepts %s', (value) => {
    expect(validDate(value)).toBe(true);
  });

  it.each([
    '2027-02-30',
    '2027-13-01',
    '2027-01-01T10:00:00',
    '2027-01-01T25:00:00Z',
    '2027-01-01T10:00:00+24:00',
    '2027-1-1',
    'not-a-date',
    '',
  ])('rejects %s', (value) => {
    expect(validDate(value)).toBe(false);
  });
});
