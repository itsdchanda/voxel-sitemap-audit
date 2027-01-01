import { describe, expect, it } from 'vitest';
import { deltaClass, deltaText } from './delta';

describe('comparison deltas', () => {
  it('marks more issues as bad and fewer as good', () => {
    expect(deltaClass(3)).toBe('text-danger');
    expect(deltaClass(-2)).toBe('text-ok');
    expect(deltaClass(0)).toBe('text-muted');
  });

  it('keeps entry and file changes neutral', () => {
    expect(deltaClass(-11, 'neutral')).toBe('text-muted');
    expect(deltaClass(4, 'neutral')).toBe('text-muted');
  });

  it('formats the change with a sign', () => {
    expect(deltaText(3)).toBe('+3');
    expect(deltaText(-2)).toBe('-2');
    expect(deltaText(0)).toBe('0');
  });
});
