import { describe, expect, it } from 'vitest';
import { baseTip, tipAmount, tipPercent } from './tips';
import { levels } from '../levels/levels';

const level = (difficulty: 1 | 2 | 3 | 4 | 5, pack: 1 | 2 | 3, hints = 3) => ({ difficulty, pack, hints: Array<string>(hints).fill('x') });

describe('napiwki', () => {
  it('napiwek bazowy zależy od trudności i paczki', () => {
    expect([1, 2, 3, 4, 5].map((d) => baseTip({ difficulty: d as 1, pack: 1 }))).toEqual([5, 10, 20, 35, 50]);
    expect(baseTip({ difficulty: 4, pack: 2 })).toBe(52.5);
    expect(baseTip({ difficulty: 5, pack: 3 })).toBe(100);
  });

  it('procent spada z każdą podpowiedzią, a gotowe rozwiązanie daje 0%', () => {
    const p = (hints: number, columns = false, count = 4) => tipPercent(count, { hints, columns });
    expect([0, 1, 2, 3, 4].map((h) => p(h))).toEqual([100, 70, 40, 20, 0]);
    expect(p(2, false, 3)).toBe(40);
    expect(p(3, false, 3)).toBe(0); // ostatnia z 3 podpowiedzi to rozwiązanie
    expect(p(0, true)).toBe(90);
    expect(p(1, true)).toBe(60);
  });

  it('kwota jest zaokrąglona do pełnych złotych', () => {
    expect(tipAmount(level(3, 1), { hints: 0, columns: false })).toBe(20);
    expect(tipAmount(level(1, 2), { hints: 1, columns: false })).toBe(5); // 7.5 * 0.7 = 5.25
    expect(tipAmount(level(5, 1), { hints: 3, columns: false })).toBe(0);
  });

  it('za całą grę bez pomocy da się zebrać sensowną sumę', () => {
    const total = levels.reduce((sum, l) => sum + tipAmount(l, { hints: 0, columns: false }), 0);
    expect(total).toBeGreaterThan(0);
  });
});
