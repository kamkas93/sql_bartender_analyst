import { describe, expect, it } from 'vitest';
import { levels } from './levels';
import { starterText } from './starter';
import { tr } from '../i18n';

const margins = levels.find((l) => l.id === 'margins')!;
const cost = levels.find((l) => l.id === 'cocktail-cost')!;

describe('tekst startowy z zapytaniem z poprzedniego zadania', () => {
  it('wstawia zaliczone zapytanie gracza w nawias, z wcięciem i bez średnika', () => {
    const text = starterText(margins, levels, { 'cocktail-cost': 'SELECT name,\n  1 AS cost\nFROM x;\n' }, 'pl');
    expect(text).toContain('FROM (\n  SELECT name,\n    1 AS cost\n  FROM x\n) AS k');
    expect(text).not.toContain('{{');
  });

  it('bez zapisanego zapytania wstawia rozwiązanie wzorcowe', () => {
    expect(starterText(margins, levels, undefined, 'en')).toContain(tr(cost.solution, 'en').trim().replace(/;$/, '').split('\n')[0]);
  });

  it('zapytanie z */ psułoby komentarz, więc bierze rozwiązanie wzorcowe', () => {
    const text = starterText(margins, levels, { 'cocktail-cost': 'SELECT 1 /* x */' }, 'pl');
    expect(text).toContain('ROUND(SUM(r.amount * i.price_per_unit), 2) AS cost');
  });
});
