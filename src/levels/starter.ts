import { tr, type Lang } from '../i18n';
import type { Level } from './types';

/** Znacznik w `starterSql`, w miejsce którego wstawiamy zapytanie z innego zadania, np. {{query:cocktail-cost}}. */
const QUERY_TAG = /\{\{query:([\w-]+)\}\}/g;

/**
 * Tekst startowy edytora. Znacznik {{query:<id>}} zamienia na zaliczone zapytanie gracza z tamtego zadania,
 * a gdy go nie ma (albo psułoby komentarz blokowy), na rozwiązanie wzorcowe.
 */
export function starterText(level: Level, all: Level[], queries: Record<string, string> | undefined, lang: Lang): string {
  return tr(level.starterSql ?? '', lang).replace(QUERY_TAG, (_, id: string) => {
    const own = queries?.[id]?.trim();
    if (own && !own.includes('*/')) return own;
    const source = all.find((l) => l.id === id);
    return source ? tr(source.solution, lang).trim() : '';
  });
}
