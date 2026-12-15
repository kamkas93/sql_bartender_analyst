import { tr, type Lang } from '../i18n';
import type { Level } from './types';

/**
 * Znacznik w `starterSql`, w miejsce którego wstawiamy zapytanie z innego zadania, np. {{query:cocktail-cost}}.
 * Wcięcie przed znacznikiem dostaje każda linia wstawionego zapytania.
 */
const QUERY_TAG = /^([ \t]*)\{\{query:([\w-]+)\}\}/gm;

/** Zapytanie bez średnika na końcu (żeby dało się je wstawić w nawias jako podzapytanie). */
const withoutSemicolon = (sql: string) => sql.trim().replace(/;+\s*$/, '').trimEnd();

/**
 * Tekst startowy edytora. Znacznik {{query:<id>}} zamienia na zaliczone zapytanie gracza z tamtego zadania,
 * a gdy go nie ma (albo psułoby komentarz blokowy), na rozwiązanie wzorcowe.
 */
export function starterText(level: Level, all: Level[], queries: Record<string, string> | undefined, lang: Lang): string {
  return tr(level.starterSql ?? '', lang).replace(QUERY_TAG, (_, indent: string, id: string) => {
    const own = queries?.[id]?.trim();
    const source = all.find((l) => l.id === id);
    const sql = own && !own.includes('*/') ? own : source ? tr(source.solution, lang) : '';
    return withoutSemicolon(sql)
      .split('\n')
      .map((line) => indent + line)
      .join('\n');
  });
}
