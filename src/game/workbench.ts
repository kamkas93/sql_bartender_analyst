/**
 * Stół roboczy serii „Awaria robota”: tabele shaker, prep i glass
 * oraz opis różnic między tym, co gracz nalał, a tym, co powinno być.
 */
import type { QueryResult } from '../db/database';
import type { Lang } from '../i18n';

/** Tabele robocze tworzone na starcie zadań z serii. */
export const WORKBENCH_TABLES = `
CREATE TABLE shaker (
  ingredient_id INTEGER NOT NULL REFERENCES ingredients(id), -- id składnika z tabeli ingredients
  amount REAL NOT NULL              -- ilość w jednostce składnika
);
CREATE TABLE prep (
  method TEXT COLLATE NOCASE,       -- metoda przygotowania (jak w cocktails.method)
  glass TEXT COLLATE NOCASE         -- rodzaj szkła (jak w cocktails.glass)
);
CREATE TABLE glass (
  ingredient_id INTEGER NOT NULL REFERENCES ingredients(id), -- id składnika
  amount REAL NOT NULL              -- ilość w kieliszku
);
`;

/** Zawartość shakera lub kieliszka z nazwami składników (zsumowana po składniku). */
export const contentsQuery = (table: 'shaker' | 'glass') => `
SELECT COALESCE(i.name, '#' || t.ingredient_id) AS name, SUM(t.amount) AS amount, COALESCE(i.unit, '') AS unit,
       COALESCE(i.category, '') AS category
FROM ${table} t LEFT JOIN ingredients i ON i.id = t.ingredient_id
GROUP BY t.ingredient_id ORDER BY MIN(t.rowid)`;

const M = {
  pl: {
    intro: { shaker: 'Czujniki shakera meldują:', glass: 'Czujniki kieliszka meldują:' },
    missing: (n: string, a: string) => `brakuje: ${n} (${a})`,
    extra: (n: string) => `${n} w ogóle nie pasuje do tego drinka`,
    tooMuch: (n: string, got: string, exp: string) => `za dużo: ${n} (${got} zamiast ${exp})`,
    tooLittle: (n: string, got: string, exp: string) => `za mało: ${n} (${got} zamiast ${exp})`,
  },
  en: {
    intro: { shaker: 'Shaker sensors report:', glass: 'Glass sensors report:' },
    missing: (n: string, a: string) => `missing: ${n} (${a})`,
    extra: (n: string) => `${n} does not belong in this drink at all`,
    tooMuch: (n: string, got: string, exp: string) => `too much ${n} (${got} instead of ${exp})`,
    tooLittle: (n: string, got: string, exp: string) => `too little ${n} (${got} instead of ${exp})`,
  },
};

const fmt = (amount: number, unit: string) => `${Math.round(amount * 100) / 100}${unit ? ' ' + unit : ''}`;

/** Lista różnic składnik po składniku; pusta, gdy zawartość się zgadza. */
export function describeDiff(table: 'shaker' | 'glass', player: QueryResult, expected: QueryResult, lang: Lang): string | null {
  const t = M[lang];
  const toMap = (r: QueryResult) => new Map(r.rows.map((row) => [String(row[0]), { amount: Number(row[1]), unit: String(row[2]) }]));
  const got = toMap(player);
  const want = toMap(expected);
  const notes: string[] = [];
  for (const [name, w] of want) {
    const g = got.get(name);
    if (!g) notes.push(t.missing(name, fmt(w.amount, w.unit)));
    else if (g.amount > w.amount + 0.001) notes.push(t.tooMuch(name, fmt(g.amount, g.unit), fmt(w.amount, w.unit)));
    else if (g.amount < w.amount - 0.001) notes.push(t.tooLittle(name, fmt(g.amount, g.unit), fmt(w.amount, w.unit)));
  }
  for (const name of got.keys()) if (!want.has(name)) notes.push(t.extra(name));
  return notes.length ? `${t.intro[table]} ${notes.join('; ')}.` : null;
}

/** Emoji dla kategorii składnika (PL i EN), żeby shaker wyglądał jak shaker. */
export const categoryEmoji: Record<string, string> = {
  alkohol: '🥃', spirit: '🥃', likier: '🍶', liqueur: '🍶', wino: '🍾', wine: '🍾',
  sok: '🍋', juice: '🍋', syrop: '🍯', syrup: '🍯', 'napój': '🫧', mixer: '🫧',
  dodatek: '🌿', garnish: '🌿', inne: '🥥', other: '🥥',
};
