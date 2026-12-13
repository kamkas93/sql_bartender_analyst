/**
 * Ogólne podpowiedzi robota, niezależne od konkretnego zadania:
 * 1. tłumaczenie błędów SQLite na język gry (z propozycją „chodziło Ci o…?”),
 * 2. wykrywanie podejrzanych fragmentów w treści zapytania,
 * 3. ostrzeżenia, gdy wynik wygląda podejrzanie (np. iloczyn kartezjański).
 */

import type { Lang } from '../i18n';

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

const M = {
  pl: {
    aliasUnknown: (col: string, prefix: string) =>
      `Kolumna ${col} istnieje, ale nie znam tabeli ani aliasu „${prefix}”. Sprawdź, czy ${prefix} jest zdefiniowany w FROM lub JOIN i czy ta tabela ma kolumnę ${col}.`,
    noColumn: (col: string) => `Nie znam kolumny „${col}”.`,
    didYouMean: (s: string) => ` Chodziło Ci o „${s}”?`,
    seeBackroom: ' Zajrzyj do panelu „Zaplecze”, żeby zobaczyć dostępne kolumny.',
    noTable: (t: string) => `Nie mam na zapleczu tabeli „${t}”.`,
    aliasBeforeTable: (alias: string, table: string, kw: string) =>
      `„${alias}.${table}” wygląda jak alias wpisany przed nazwą tabeli. W ${kw} najpierw podajesz tabelę, a dopiero po niej alias: ${kw} ${table} ${alias}. Przedrostka ${alias}. używasz potem tylko przy kolumnach, np. ${alias}.name.`,
    tablesAre: (list: string) => ` Dostępne tabele: ${list}.`,
    noFunction: (f: string) => `Nie znam funkcji „${f}”.`,
    ambiguous: (col: string, owners: string) =>
      `Kolumna „${col}” jest w kilku tabelach${owners ? ` (${owners})` : ''} i nie wiem, o którą chodzi. Dopisz przed nią nazwę tabeli albo alias, np. c.${col}.`,
    nearKeyword: (w: string, s: string) => `Coś mi się nie zgadza przy „${w}”. Chodziło Ci o ${s}?`,
    nearComma: 'Coś mi się nie zgadza przy przecinku. Może jest o jeden przecinek za dużo, np. przed FROM?',
    near: (w: string) =>
      `Nie rozumiem polecenia w okolicy „${w}”. Sprawdź kolejność: SELECT … FROM … JOIN … WHERE … GROUP BY … ORDER BY …`,
    incomplete: 'Polecenie urywa się w połowie. Może brakuje zamykającego nawiasu, apostrofu albo końca warunku?',
    quote: "Tekst w apostrofach nie został zamknięty. Każdy tekst musi mieć apostrof na początku i na końcu, np. 'Mojito'.",
    rowValue: 'Znak = porównuje z jedną wartością, a w nawiasie jest ich kilka. Do sprawdzania listy wartości służy IN: kolumna IN (\'A\', \'B\').',
    aggregate: 'Funkcji takich jak SUM czy COUNT nie można używać w WHERE. Do warunków na sumach służy HAVING (po GROUP BY).',
    generic: (e: string) => `Robot nie zrozumiał polecenia: ${e}`,
    onArithmetic: (on: string) =>
      `W warunku „ON ${on}” jest znak działania zamiast „=”. Dla SQLite to rachunek: każda różnica inna niż 0 to „prawda”, więc łączy prawie wszystko ze wszystkim. Użyj „=”.`,
    onNoCompare: (on: string) =>
      `Warunek „ON ${on}” niczego nie porównuje. JOIN potrzebuje warunku typu tabela1.kolumna = tabela2.kolumna.`,
    dateCompare: (col: string, op: string) =>
      `Kolumna ${col} zawiera datę razem z godziną (np. 2026-12-12 18:45), więc nie będzie równa samej dacie. Nałóż date() na kolumnę: date(${col}) ${op} '…'.`,
    idToId: (a: string, b: string) =>
      `Warunek ${a}.id = ${b}.id łączy dwie różne numeracje: numer w jednej tabeli nie ma nic wspólnego z numerem w drugiej. Połącz tabele przez kolumnę, która wskazuje na drugą tabelę, np. recipes.cocktail_id = cocktails.id.`,
    eqNull: 'Porównanie z NULL przez = lub != nigdy nie jest prawdziwe. Użyj IS NULL albo IS NOT NULL.',
    cartesian: (rows: number, biggest: number) =>
      `Wynik ma ${rows} wierszy, a największa tabela ma ich tylko ${biggest}. Wygląda na to, że połączyłeś wszystko ze wszystkim. Sprawdź warunki ON w JOIN-ach.`,
  },
  en: {
    aliasUnknown: (col: string, prefix: string) =>
      `Column ${col} exists, but I don't know a table or alias called "${prefix}". Check that ${prefix} is defined in FROM or JOIN and that this table has a ${col} column.`,
    noColumn: (col: string) => `I don't know a column called "${col}".`,
    didYouMean: (s: string) => ` Did you mean "${s}"?`,
    seeBackroom: ' Check the "Backroom" panel to see the available columns.',
    noTable: (t: string) => `There is no table "${t}" in the backroom.`,
    aliasBeforeTable: (alias: string, table: string, kw: string) =>
      `"${alias}.${table}" looks like an alias typed before the table name. In ${kw} you write the table first and the alias after it: ${kw} ${table} ${alias}. The ${alias}. prefix is then used only with columns, e.g. ${alias}.name.`,
    tablesAre: (list: string) => ` Available tables: ${list}.`,
    noFunction: (f: string) => `I don't know a function called "${f}".`,
    ambiguous: (col: string, owners: string) =>
      `Column "${col}" exists in several tables${owners ? ` (${owners})` : ''} and I don't know which one you mean. Prefix it with a table name or alias, e.g. c.${col}.`,
    nearKeyword: (w: string, s: string) => `Something is off near "${w}". Did you mean ${s}?`,
    nearComma: 'Something is off near a comma. Maybe there is one comma too many, e.g. before FROM?',
    near: (w: string) =>
      `I can't understand the order near "${w}". Check the clause order: SELECT … FROM … JOIN … WHERE … GROUP BY … ORDER BY …`,
    incomplete: 'The order stops halfway. Maybe a closing bracket, quote or the end of a condition is missing?',
    quote: "A text value in quotes was not closed. Every text needs a quote at the start and the end, e.g. 'Mojito'.",
    rowValue: "The = sign compares with one value, but the brackets hold several. To check a list of values use IN: column IN ('A', 'B').",
    aggregate: 'Functions like SUM or COUNT cannot be used in WHERE. Use HAVING (after GROUP BY) for conditions on totals.',
    generic: (e: string) => `The robot did not understand the order: ${e}`,
    onArithmetic: (on: string) =>
      `The condition "ON ${on}" has an arithmetic sign instead of "=". SQLite just calculates it: any difference other than 0 counts as "true", so it joins almost everything with everything. Use "=".`,
    onNoCompare: (on: string) =>
      `The condition "ON ${on}" doesn't compare anything. A JOIN needs a condition like table1.column = table2.column.`,
    dateCompare: (col: string, op: string) =>
      `Column ${col} holds a date together with a time (e.g. 2026-12-12 18:45), so it will never equal a bare date. Wrap the column in date(): date(${col}) ${op} '…'.`,
    idToId: (a: string, b: string) =>
      `The condition ${a}.id = ${b}.id joins two unrelated numberings: an id in one table has nothing to do with an id in the other. Join through the column that points to the other table, e.g. recipes.cocktail_id = cocktails.id.`,
    eqNull: 'Comparing with NULL using = or != is never true. Use IS NULL or IS NOT NULL.',
    cartesian: (rows: number, biggest: number) =>
      `The result has ${rows} rows, but the biggest table has only ${biggest}. It looks like you joined everything with everything. Check the ON conditions in your JOINs.`,
  },
};

/** Zamienia komunikat błędu SQLite na wypowiedź robota. */
export function explainError(error: string, schema: SchemaInfo, lang: Lang = 'pl', sql = ''): string {
  const t = M[lang];
  const tableNames = schema.tables.map((x) => x.name);
  const columnNames = schema.tables.flatMap((x) => x.columns);
  let m: RegExpMatchArray | null;

  if ((m = error.match(/no such column: (?:(\w+)\.)?(\w+)/i))) {
    const [, prefix, col] = m;
    if (prefix && columnNames.some((c) => c.toLowerCase() === col.toLowerCase())) return t.aliasUnknown(col, prefix);
    const s = closest(col, columnNames);
    return t.noColumn(`${prefix ? prefix + '.' : ''}${col}`) + (s ? t.didYouMean(s) : t.seeBackroom);
  }
  if ((m = error.match(/no such table: (\w+)\.(\w+)/i)) && tableNames.some((n) => n.toLowerCase() === m![2].toLowerCase())) {
    const [, alias, table] = m;
    const kw = sql.match(new RegExp(`\\b(FROM|JOIN)\\s+${alias}\\.${table}\\b`, 'i'))?.[1].toUpperCase() ?? 'FROM';
    return t.aliasBeforeTable(alias, table, kw);
  }
  if ((m = error.match(/no such table: (\w+)/i))) {
    const s = closest(m[1], tableNames);
    return t.noTable(m[1]) + (s ? t.didYouMean(s) : t.tablesAre(tableNames.join(', ')));
  }
  if ((m = error.match(/no such function: (\w+)/i))) {
    const s = closest(m[1], SQL_FUNCTIONS);
    return t.noFunction(m[1]) + (s ? t.didYouMean(s.toUpperCase()) : '');
  }
  if ((m = error.match(/ambiguous column name: (\S+)/i))) {
    const col = m[1];
    const owners = schema.tables.filter((x) => x.columns.some((c) => c.toLowerCase() === col.toLowerCase()));
    return t.ambiguous(col, owners.map((x) => x.name).join(', '));
  }
  if ((m = error.match(/near "([^"]+)": syntax error/i))) {
    const word = m[1];
    const s = /^\w+$/.test(word) ? closest(word, SQL_KEYWORDS) : null;
    if (s) return t.nearKeyword(word, s);
    if (word === ',') return t.nearComma;
    return t.near(word);
  }
  if (/incomplete input/i.test(error)) return t.incomplete;
  if (/unrecognized token: "'/i.test(error)) return t.quote;
  if (/misuse of aggregate/i.test(error)) return t.aggregate;
  if (/row value misused/i.test(error)) return t.rowValue;
  return t.generic(error);
}

/** Wycina warunki z klauzul ON (do następnego JOIN/WHERE/GROUP/ORDER/LIMIT/końca). */
function onClauses(sql: string): string[] {
  const re = /\bON\b([\s\S]*?)(?=\b(?:LEFT|RIGHT|INNER|CROSS|FULL|JOIN|WHERE|GROUP|ORDER|LIMIT|HAVING|UNION)\b|;|$)/gi;
  return Array.from(sql.matchAll(re), (m) => m[1].trim());
}

/** Wykrywa podejrzane fragmenty w treści zapytania. */
export function lintQuery(sql: string, lang: Lang = 'pl'): string[] {
  const t = M[lang];
  const notes: string[] = [];
  const noComments = sql.replace(/--.*$/gm, '');
  const clean = noComments.replace(/'(?:[^']|'')*'/g, "''");

  for (const on of onClauses(clean)) {
    if (/[\w.]\s*[-+*/]\s*[\w.]/.test(on) && !/[=<>]/.test(on)) notes.push(t.onArithmetic(on));
    else if (on && !/(=|<|>|\bLIKE\b|\bIN\b|\bBETWEEN\b|\bIS\b)/i.test(on)) notes.push(t.onNoCompare(on));
  }

  // Kolumny z datą i godziną (konwencja nazw: *_at) porównywane bez date().
  const dateCmp = /(?<!date\(\s*(?:\w+\.)?)\b(?:\w+\.)?(\w+_at)\s*(=|<=|>=|<>|!=|<|>)\s*(date\(|'\d{4}-\d{2}-\d{2}')/gi;
  for (const m of noComments.matchAll(dateCmp)) notes.push(t.dateCompare(m[1], m[2]));

  for (const on of onClauses(clean)) {
    const m = on.match(/^\(?\s*(\w+)\.id\s*=\s*(\w+)\.id\s*\)?$/i);
    if (m && m[1].toLowerCase() !== m[2].toLowerCase()) notes.push(t.idToId(m[1], m[2]));
  }

  if (/(=|!=|<>)\s*NULL\b/i.test(clean)) notes.push(t.eqNull);
  return notes;
}

/** Ostrzega, gdy wynik jest podejrzanie duży (zwykle brakujący lub zły warunek JOIN). */
export function sanityCheck(sql: string, rowCount: number, schema: SchemaInfo, lang: Lang = 'pl'): string[] {
  const biggest = Math.max(0, ...schema.tables.map((x) => x.rowCount));
  const combinesTables = /\bJOIN\b/i.test(sql) || /\bFROM\s+\w+(?:\s+(?:AS\s+)?\w+)?\s*,/i.test(sql);
  if (biggest > 0 && rowCount > biggest && combinesTables) return [M[lang].cartesian(rowCount, biggest)];
  return [];
}
