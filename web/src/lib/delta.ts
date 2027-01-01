export type DeltaMode = 'issues' | 'neutral';

/**
 * Colour for a change between two runs. Issue counts are good or bad; entry and
 * file counts are neutral facts, so their change stays muted.
 */
export function deltaClass(delta: number, mode: DeltaMode = 'issues'): string {
  if (delta === 0 || mode === 'neutral') return 'text-muted';
  return delta > 0 ? 'text-danger' : 'text-ok';
}

export function deltaText(delta: number): string {
  if (delta === 0) return '0';
  return delta > 0 ? `+${delta}` : `${delta}`;
}
