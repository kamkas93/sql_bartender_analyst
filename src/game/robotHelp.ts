/**
 * Ogólne podpowiedzi robota, niezależne od konkretnego zadania:
 * 1. tłumaczenie błędów SQLite na język gry (z propozycją „chodziło Ci o…?”),
 * 2. wykrywanie podejrzanych fragmentów w treści zapytania,
 * 3. ostrzeżenia, gdy wynik wygląda podejrzanie (np. iloczyn kartezjański).
 */

export interface SchemaInfo {
  tables: { name: string; columns: string[]; rowCount: number }[];
}

const SQL_KEYWORDS = [
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'INNER', 'ON', 'AND', 'OR', 'NOT', 'GROUP', 'BY', 'ORDER',
  'HAVING', 'LIMIT', 'AS', 'DISTINCT', 'ASC', 'DESC', 'LIKE', 'IN', 'BETWEEN', 'IS', 'NULL', 'COUNT', 'SUM',
  'AVG', 'MIN', 'MAX', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'UNION', 'OFFSET',
];

const SQL_FUNCTIONS = ['count', 'sum', 'avg', 'min', 'max', 'date', 'time', 'strftime', 'round', 'lower', 'upper', 'length', 'substr', 'coalesce', 'ifnull', 'abs', 'replace', 'trim', 'datetime', 'julianday'];

/** Odległość edycyjna (Damerau-Levenshtein): zamiana dwóch sąsiednich liter liczy się jako 1 błąd. */
export function distance(a: string, b: string): number {
  a = a.toLowerCase();
  b = b.toLowerCase();
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/** Najbliższa nazwa z listy, o ile jest wystarczająco podobna. */
export function closest(word: string, candidates: string[]): string | null {
  let best: string | null = null;
  let bestD = Infinity;
  for (const c of new Set(candidates)) {
    const d = distance(word, c);
    if (d < bestD) {
      best = c;
      bestD = d;
    }
  }
  const limit = Math.max(1, Math.floor(word.length / 3));
  return best && bestD <= limit && bestD > 0 ? best : null;
}

/** Zamienia komunikat błędu SQLite na wypowiedź robota. */
export function explainError(error: string, schema: SchemaInfo): string {
  const tableNames = schema.tables.map((t) => t.name);
  const columnNames = schema.tables.flatMap((t) => t.columns);
  let m: RegExpMatchArray | null;

  if ((m = error.match(/no such column: (?:(\w+)\.)?(\w+)/i))) {
    const [, prefix, col] = m;
    if (prefix && columnNames.some((c) => c.toLowerCase() === col.toLowerCase())) {
      return `Kolumna ${col} istnieje, ale nie znam tabeli ani aliasu „${prefix}”. Sprawdź, czy ${prefix} jest zdefiniowany w FROM lub JOIN i czy ta tabela ma kolumnę ${col}.`;
    }
    const s = closest(col, columnNames);
    return `Nie znam kolumny „${prefix ? prefix + '.' : ''}${col}”.${s ? ` Chodziło Ci o „${s}”?` : ' Zajrzyj do panelu „Zaplecze”, żeby zobaczyć dostępne kolumny.'}`;
  }
  if ((m = error.match(/no such table: (\w+)/i))) {
    const s = closest(m[1], tableNames);
    return `Nie mam na zapleczu tabeli „${m[1]}”.${s ? ` Chodziło Ci o „${s}”?` : ` Dostępne tabele: ${tableNames.join(', ')}.`}`;
  }
  if ((m = error.match(/no such function: (\w+)/i))) {
    const s = closest(m[1], SQL_FUNCTIONS);
    return `Nie znam funkcji „${m[1]}”.${s ? ` Chodziło Ci o „${s.toUpperCase()}”?` : ''}`;
  }
  if ((m = error.match(/ambiguous column name: (\S+)/i))) {
    const owners = schema.tables.filter((t) => t.columns.some((c) => c.toLowerCase() === m![1].toLowerCase()));
    return `Kolumna „${m[1]}” jest w kilku tabelach${owners.length ? ` (${owners.map((t) => t.name).join(', ')})` : ''} i nie wiem, o którą chodzi. Dopisz przed nią nazwę tabeli albo alias, np. c.${m[1]}.`;
  }
  if ((m = error.match(/near "([^"]+)": syntax error/i))) {
    const word = m[1];
    const s = /^\w+$/.test(word) ? closest(word, SQL_KEYWORDS) : null;
    if (s) return `Coś mi się nie zgadza przy „${word}”. Chodziło Ci o ${s}?`;
    if (word === ',') return 'Coś mi się nie zgadza przy przecinku. Może jest o jeden przecinek za dużo, np. przed FROM?';
    return `Nie rozumiem polecenia w okolicy „${word}”. Sprawdź kolejność: SELECT … FROM … JOIN … WHERE … GROUP BY … ORDER BY …`;
  }
  if (/incomplete input/i.test(error)) {
    return 'Polecenie urywa się w połowie. Może brakuje zamykającego nawiasu, apostrofu albo końca warunku?';
  }
  if (/unrecognized token: "'/i.test(error)) {
    return 'Tekst w apostrofach nie został zamknięty. Każdy tekst musi mieć apostrof na początku i na końcu, np. \'Mojito\'.';
  }
  if (/misuse of aggregate/i.test(error)) {
    return 'Funkcji takich jak SUM czy COUNT nie można używać w WHERE. Do warunków na sumach służy HAVING (po GROUP BY).';
  }
  return `Robot nie zrozumiał polecenia: ${error}`;
}

/** Wycina warunki z klauzul ON (do następnego JOIN/WHERE/GROUP/ORDER/LIMIT/końca). */
function onClauses(sql: string): string[] {
  const re = /\bON\b([\s\S]*?)(?=\b(?:LEFT|RIGHT|INNER|CROSS|FULL|JOIN|WHERE|GROUP|ORDER|LIMIT|HAVING|UNION)\b|;|$)/gi;
  return Array.from(sql.matchAll(re), (m) => m[1].trim());
}

/** Wykrywa podejrzane fragmenty w treści zapytania. */
export function lintQuery(sql: string): string[] {
  const notes: string[] = [];
  const clean = sql.replace(/--.*$/gm, '').replace(/'(?:[^']|'')*'/g, "''");

  for (const on of onClauses(clean)) {
    if (/[\w.]\s*[-+*/]\s*[\w.]/.test(on) && !/[=<>]/.test(on)) {
      notes.push(
        `W warunku „ON ${on}” jest znak działania zamiast „=”. Dla SQLite to rachunek: każda różnica inna niż 0 to „prawda”, więc łączy prawie wszystko ze wszystkim. Użyj „=”.`,
      );
    } else if (on && !/(=|<|>|\bLIKE\b|\bIN\b|\bBETWEEN\b|\bIS\b)/i.test(on)) {
      notes.push(`Warunek „ON ${on}” niczego nie porównuje. JOIN potrzebuje warunku typu tabela1.kolumna = tabela2.kolumna.`);
    }
  }

  // Kolumny z datą i godziną (konwencja nazw: *_at) porównywane bez date().
  const dateCmp = /(?<!date\(\s*(?:\w+\.)?)\b(?:\w+\.)?(\w+_at)\s*(=|<=|>=|<>|!=|<|>)\s*(date\(|'\d{4}-\d{2}-\d{2}')/gi;
  const original = sql.replace(/--.*$/gm, '');
  for (const m of original.matchAll(dateCmp)) {
    notes.push(
      `Kolumna ${m[1]} zawiera datę razem z godziną (np. 2026-12-12 18:45), więc nie będzie równa samej dacie. Nałóż date() na kolumnę: date(${m[1]}) ${m[2]} '…'.`,
    );
  }

  if (/(=|!=|<>)\s*NULL\b/i.test(clean)) {
    notes.push('Porównanie z NULL przez = lub != nigdy nie jest prawdziwe. Użyj IS NULL albo IS NOT NULL.');
  }
  return notes;
}

/** Ostrzega, gdy wynik jest podejrzanie duży (zwykle brakujący lub zły warunek JOIN). */
export function sanityCheck(sql: string, rowCount: number, schema: SchemaInfo): string[] {
  const biggest = Math.max(0, ...schema.tables.map((t) => t.rowCount));
  const combinesTables = /\bJOIN\b/i.test(sql) || /\bFROM\s+\w+(?:\s+(?:AS\s+)?\w+)?\s*,/i.test(sql);
  if (biggest > 0 && rowCount > biggest && combinesTables) {
    return [
      `Wynik ma ${rowCount} wierszy, a największa tabela ma ich tylko ${biggest}. Wygląda na to, że połączyłeś wszystko ze wszystkim. Sprawdź warunki ON w JOIN-ach.`,
    ];
  }
  return [];
}
