import type { SqlValue } from 'sql.js';
import type { QueryResult } from '../db/database';
import { tr, type Lang, type Text } from '../i18n';

const msg = {
  pl: {
    noRows: 'Zapytanie nie zwróciło żadnego wiersza. Sprawdź warunki w WHERE.',
    columns: (want: number, got: number) => `Oczekiwano ${want} kolumn, a Twoje zapytanie zwraca ${got}.`,
    names: (cols: string) => `Kolumny powinny nazywać się: ${cols}.`,
    rows: (want: number, got: number) => `Oczekiwano ${want} wierszy, a Twoje zapytanie zwraca ${got}.`,
    content: 'Liczba wierszy się zgadza, ale ich zawartość jest inna niż oczekiwana.',
    duplicates: 'W wyniku są powtórzone wiersze. Bez nich wynik byłby poprawny. Spróbuj SELECT DISTINCT.',
    order: 'Dane się zgadzają, ale kolejność wierszy jest inna niż oczekiwana.',
    columnOrder: (cols: string) => `Prawie dobrze! Dane się zgadzają, tylko kolumny są w innej kolejności. Ustaw je tak: ${cols}.`,
  },
  en: {
    noRows: 'The query returned no rows. Check the conditions in WHERE.',
    columns: (want: number, got: number) => `Expected ${want} columns, but your query returns ${got}.`,
    names: (cols: string) => `The columns should be named: ${cols}.`,
    rows: (want: number, got: number) => `Expected ${want} rows, but your query returns ${got}.`,
    content: 'The row count matches, but the contents differ from what was expected.',
    duplicates: 'The result has duplicate rows. Without them it would be correct. Try SELECT DISTINCT.',
    order: 'The data matches, but the row order differs from what was expected.',
    columnOrder: (cols: string) => `Almost there! The data is right, only the columns are in a different order. Put them like this: ${cols}.`,
  },
};

export interface CheckOptions {
  /**
   * Indeksy kolumn (od 0) wyznaczających wymaganą kolejność wierszy.
   * Brak = kolejność wierszy nie ma znaczenia.
   * Wiersze z równymi wartościami w tych kolumnach mogą być w dowolnej kolejności.
   */
  orderBy?: number[];
  /** Czy nazwy kolumn muszą się zgadzać (np. wymagany alias). Domyślnie nie. */
  checkColumnNames?: boolean;
  /**
   * Czy kolumny mogą być w dowolnej kolejności (np. COUNT(*), glass zamiast glass, COUNT(*)).
   * Domyślnie nie. Indeksy w `orderBy` dotyczą kolumn rozwiązania.
   */
  anyColumnOrder?: boolean;
  /**
   * Czy liczby muszą się zgadzać dokładnie, a nie tylko do groszy (2 miejsca po przecinku).
   * Włącz, gdy zadanie uczy ROUND: wtedy niezaokrąglona średnia, np. 26.9565…, nie przejdzie jako 26.96.
   */
  exactNumbers?: boolean;
}

/** Wszystkie permutacje liczb 0..n-1 (kolumn jest mało, więc to tanie). */
function permutations(n: number): number[][] {
  if (n <= 1) return [[...Array(n).keys()]];
  const out: number[][] = [];
  for (const rest of permutations(n - 1)) {
    for (let i = 0; i <= rest.length; i++) out.push([...rest.slice(0, i), n - 1, ...rest.slice(i)]);
  }
  return out;
}

/**
 * Jeśli wolno zmieniać kolejność kolumn, ustawia kolumny gracza tak, żeby pasowały do rozwiązania.
 * Gdy żadne ustawienie nie pasuje, zwraca wynik gracza bez zmian.
 */
function alignColumns(player: QueryResult, expected: QueryResult, exact = false): QueryResult {
  const n = player.columns.length;
  if (n !== expected.columns.length || n > 6) return player;
  for (const perm of permutations(n)) {
    if (perm.every((p, i) => p === i)) continue;
    const rows = player.rows.map((r) => perm.map((p) => r[p]));
    if (sameMultiset(rows, expected.rows, exact)) return { columns: perm.map((p) => player.columns[p]), rows };
  }
  return player;
}

export type CheckVerdict =
  | { correct: true }
  | { correct: false; reason: string; mistake?: boolean; /** Dobre dane, zła kolejność kolumn. */ columnOrder?: boolean };

/**
 * Normalizacja wartości: liczby zaokrąglamy, żeby 12.5 i 12.50000001 były równe.
 * Zwykle do groszy; przy `exact` do 6 miejsc (tylko szum liczb zmiennoprzecinkowych).
 */
function norm(v: SqlValue, exact = false): string {
  if (v === null) return 'NULL';
  if (typeof v === 'number') {
    const scale = exact ? 1e6 : 100;
    return String(Math.round(v * scale) / scale);
  }
  if (v instanceof Uint8Array) return `blob:${Array.from(v).join(',')}`;
  return `s:${v}`;
}

const rowKey = (row: SqlValue[], exact = false) => row.map((v) => norm(v, exact)).join('\u0001');

function sameMultiset(a: SqlValue[][], b: SqlValue[][], exact = false): boolean {
  if (a.length !== b.length) return false;
  const counts = new Map<string, number>();
  for (const r of a) counts.set(rowKey(r, exact), (counts.get(rowKey(r, exact)) ?? 0) + 1);
  for (const r of b) {
    const k = rowKey(r, exact);
    const c = counts.get(k);
    if (!c) return false;
    counts.set(k, c - 1);
  }
  return true;
}

export function checkResult(
  player: QueryResult,
  expected: QueryResult,
  opts: CheckOptions = {},
  lang: Lang = 'pl',
): CheckVerdict {
  const m = msg[lang];
  const exact = !!opts.exactNumbers;
  if (opts.anyColumnOrder && !sameMultiset(player.rows, expected.rows, exact)) player = alignColumns(player, expected, exact);
  if (player.rows.length === 0 && expected.rows.length > 0) {
    return { correct: false, reason: m.noRows };
  }
  if (player.columns.length !== expected.columns.length) {
    return { correct: false, reason: m.columns(expected.columns.length, player.columns.length) };
  }
  if (opts.checkColumnNames) {
    const want = expected.columns.map((c) => c.toLowerCase());
    const got = player.columns.map((c) => c.toLowerCase());
    if (want.some((c, i) => c !== got[i])) {
      return { correct: false, reason: m.names(expected.columns.join(', ')) };
    }
  }
  if (player.rows.length > expected.rows.length) {
    const unique = [...new Map(player.rows.map((r) => [rowKey(r, exact), r])).values()];
    if (sameMultiset(unique, expected.rows, exact)) return { correct: false, reason: m.duplicates };
  }
  if (player.rows.length !== expected.rows.length) {
    return { correct: false, reason: m.rows(expected.rows.length, player.rows.length) };
  }
  if (!sameMultiset(player.rows, expected.rows, exact)) {
    // Dane mogą być dobre, tylko w innej kolejności kolumn: mówimy o tym wprost.
    if (alignColumns(player, expected, exact) !== player) {
      return { correct: false, reason: m.columnOrder(expected.columns.join(', ')), columnOrder: true };
    }
    return { correct: false, reason: m.content };
  }
  if (opts.orderBy?.length) {
    // Dzielimy oczekiwany wynik na bloki o tym samym kluczu sortowania
    // i sprawdzamy, czy gracz ma te same bloki w tej samej kolejności.
    const key = (row: SqlValue[]) => opts.orderBy!.map((i) => norm(row[i], exact)).join('\u0001');
    let start = 0;
    while (start < expected.rows.length) {
      let end = start + 1;
      while (end < expected.rows.length && key(expected.rows[end]) === key(expected.rows[start])) end++;
      if (!sameMultiset(player.rows.slice(start, end), expected.rows.slice(start, end), exact)) {
        return { correct: false, reason: m.order };
      }
      start = end;
    }
  }
  return { correct: true };
}

/** Zwraca podpowiedź dla pierwszego rozpoznanego typowego błędu albo null. */
export function findMistake<T>(
  playerSql: string,
  player: QueryResult,
  mistakes: { query?: Text; pattern?: RegExp; message: T }[] | undefined,
  runQuery: (sql: string) => { ok: true; result: QueryResult } | { ok: false; error: string },
  opts: CheckOptions = {},
  lang: Lang = 'pl',
): T | null {
  for (const m of mistakes ?? []) {
    if (m.pattern?.test(playerSql)) {
      return m.message;
    }
    if (m.query) {
      const wrong = runQuery(tr(m.query, lang));
      if (wrong.ok && checkResult(player, wrong.result, opts).correct) return m.message;
    }
  }
  return null;
}
