import { MAX_BYTES } from './audit';

export interface QueuedFile {
  id: string;
  name: string;
  bytes: Uint8Array;
  size: number;
  source: 'file' | 'paste' | 'sample';
}

export function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `file-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/** Keeps queued file names unique so a report never shows two identical files. */
export function uniqueName(existing: string[], name: string): string {
  if (!existing.includes(name)) return name;
  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name;
  const extension = dot > 0 ? name.slice(dot) : '';
  let counter = 2;
  let candidate = `${base}-${counter}${extension}`;
  while (existing.includes(candidate)) {
    counter += 1;
    candidate = `${base}-${counter}${extension}`;
  }
  return candidate;
}

/**
 * Reads one selected file, refusing anything above the 50 MB ceiling before it
 * is loaded into memory. Nothing is sent anywhere.
 */
export async function readSitemapFile(file: File): Promise<{ queued?: QueuedFile; error?: string }> {
  if (file.size > MAX_BYTES) {
    return { error: `${file.name} is larger than 50 MB and was not read.` };
  }
  try {
    const buffer = await file.arrayBuffer();
    return {
      queued: {
        id: newId(),
        name: file.name || 'sitemap.xml',
        bytes: new Uint8Array(buffer),
        size: file.size,
        source: 'file',
      },
    };
  } catch {
    return { error: `${file.name} could not be read. Try selecting it again.` };
  }
}
