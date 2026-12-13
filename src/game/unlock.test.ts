import { describe, expect, it } from 'vitest';
import { isUnlocked } from './unlock';

const levels = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

describe('odblokowywanie zadań', () => {
  it('pierwsze zadanie jest zawsze otwarte, kolejne po rozwiązaniu poprzedniego', () => {
    const solved = new Set(['a']);
    expect(isUnlocked(levels, 0, solved, false)).toBe(true);
    expect(isUnlocked(levels, 1, solved, false)).toBe(true);
    expect(isUnlocked(levels, 2, solved, false)).toBe(false);
  });
  it('rozwiązane zadanie zostaje otwarte', () => {
    expect(isUnlocked(levels, 2, new Set(['c']), false)).toBe(true);
  });
  it('tryb DEV odblokowuje wszystko', () => {
    expect(isUnlocked(levels, 2, new Set(), true)).toBe(true);
  });
});
