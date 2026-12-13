import type { SqlValue } from 'sql.js';
import type { QueryResult } from '../db/database';

export interface CheckOptions {
  /**
   * Indeksy kolumn (od 0) wyznaczających wymaganą kolejność wierszy.
   * Brak = kolejność wierszy nie ma znaczenia.
   * Wiersze z równymi wartościami w tych kolumnach mogą być w dowolnej kolejności.
   */
  orderBy?: number[];
  /** Czy nazwy kolumn muszą się zgadzać (np. wymagany alias). Domyślnie nie. */
  checkColumnNames?: boolean;
}

export type CheckVerdict = { correct: true } | { correct: false; reason: string; mistake?: boolean };

/** Normalizacja wartości: liczby zaokrąglamy, żeby 12.5 i 12.50000001 były równe. */
function norm(v: SqlValue): string {
  if (v === null) return 'NULL';
  if (typeof v === 'number') return String(Math.round(v * 100) / 100);
  if (v instanceof Uint8Array) return `blob:${Array.from(v).join(',')}`;
  return `s:${v}`;
}

const rowKey = (row: SqlValue[]) => row.map(norm).join('\u0001');

function sameMultiset(a: SqlValue[][], b: SqlValue[][]): boolean {
  if (a.length !== b.length) return false;
  const counts = new Map<string, number>();
  for (const r of a) counts.set(rowKey(r), (counts.get(rowKey(r)) ?? 0) + 1);
  for (const r of b) {
    const k = rowKey(r);
    const c = counts.get(k);
    if (!c) return false;
    counts.set(k, c - 1);
  }
  return true;
}

export function checkResult(player: QueryResult, expected: QueryResult, opts: CheckOptions = {}): CheckVerdict {
  if (player.rows.length === 0 && expected.rows.length > 0) {
    return { correct: false, reason: 'Zapytanie nie zwróciło żadnego wiersza. Sprawdź warunki w WHERE.' };
  }
  if (player.columns.length !== expected.columns.length) {
    return {
      correct: false,
      reason: `Oczekiwano ${expected.columns.length} kolumn, a Twoje zapytanie zwraca ${player.columns.length}.`,
    };
  }
  if (opts.checkColumnNames) {
    const want = expected.columns.map((c) => c.toLowerCase());
    const got = player.columns.map((c) => c.toLowerCase());
    if (want.some((c, i) => c !== got[i])) {
      return { correct: false, reason: `Kolumny powinny nazywać się: ${expected.columns.join(', ')}.` };
    }
  }
  if (player.rows.length !== expected.rows.length) {
    return {
      correct: false,
      reason: `Oczekiwano ${expected.rows.length} wierszy, a Twoje zapytanie zwraca ${player.rows.length}.`,
    };
  }
  if (!sameMultiset(player.rows, expected.rows)) {
    return { correct: false, reason: 'Liczba wierszy się zgadza, ale ich zawartość jest inna niż oczekiwana.' };
  }
  if (opts.orderBy?.length) {
    // Dzielimy oczekiwany wynik na bloki o tym samym kluczu sortowania
    // i sprawdzamy, czy gracz ma te same bloki w tej samej kolejności.
    const key = (row: SqlValue[]) => opts.orderBy!.map((i) => norm(row[i])).join('\u0001');
    let start = 0;
    while (start < expected.rows.length) {
      let end = start + 1;
      while (end < expected.rows.length && key(expected.rows[end]) === key(expected.rows[start])) end++;
      if (!sameMultiset(player.rows.slice(start, end), expected.rows.slice(start, end))) {
        return { correct: false, reason: 'Dane się zgadzają, ale kolejność wierszy jest inna niż oczekiwana.' };
      }
      start = end;
    }
  }
  return { correct: true };
}

/** Zwraca podpowiedź dla pierwszego rozpoznanego typowego błędu albo null. */
export function findMistake(
  playerSql: string,
  player: QueryResult,
  mistakes: { query?: string; pattern?: RegExp; message: string }[] | undefined,
  runQuery: (sql: string) => { ok: true; result: QueryResult } | { ok: false; error: string },
  opts: CheckOptions = {},
): string | null {
  for (const m of mistakes ?? []) {
    if (m.pattern?.test(playerSql)) {
      return m.message;
    }
    if (m.query) {
      const wrong = runQuery(m.query);
      if (wrong.ok && checkResult(player, wrong.result, opts).correct) return m.message;
    }
  }
  return null;
}
