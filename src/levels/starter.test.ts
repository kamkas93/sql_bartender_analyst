import { describe, expect, it } from 'vitest';
import { levels } from './levels';
import { starterText } from './starter';
import { tr } from '../i18n';

const margins = levels.find((l) => l.id === 'margins')!;
const cost = levels.find((l) => l.id === 'cocktail-cost')!;

describe('tekst startowy z zapytaniem z poprzedniego zadania', () => {
  it('wstawia zaliczone zapytanie gracza w komentarzu blokowym', () => {
    const text = starterText(margins, levels, { 'cocktail-cost': 'SELECT moje_zapytanie;\n' }, 'pl');
    expect(text).toContain('/*\nSELECT moje_zapytanie;\n*/');
    expect(text).not.toContain('{{');
  });

  it('bez zapisanego zapytania wstawia rozwiązanie wzorcowe', () => {
    expect(starterText(margins, levels, undefined, 'en')).toContain(tr(cost.solution, 'en').trim());
  });

  it('zapytanie z */ psułoby komentarz, więc bierze rozwiązanie wzorcowe', () => {
    const text = starterText(margins, levels, { 'cocktail-cost': 'SELECT 1 /* x */' }, 'pl');
    expect(text).toContain(tr(cost.solution, 'pl').trim());
  });
});
