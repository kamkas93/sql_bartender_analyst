import { beforeAll, describe, expect, it } from 'vitest';
import initSqlJs from 'sql.js';
import { GameDatabase } from '../db/database';
import { seeds } from '../db/seeds';
import { closest, explainError, lintQuery, sanityCheck, type SchemaInfo } from './robotHelp';

let db: GameDatabase;
let schema: SchemaInfo;
beforeAll(async () => {
  db = new GameDatabase(await initSqlJs(), seeds.pl);
  schema = { tables: db.schema().map((t) => ({ name: t.table, columns: t.columns.map((c) => c.name), rowCount: t.rowCount })) };
});

const errorOf = (sql: string) => {
  const r = db.run(sql);
  if (r.ok) throw new Error('expected error');
  return explainError(r.error, schema);
};

describe('tłumaczenie błędów', () => {
  it('literówka w kolumnie', () => expect(errorOf('SELECT nmae FROM cocktails')).toMatch(/Chodziło Ci o „name”/));
  it('literówka w kolumnie z aliasem', () => expect(errorOf('SELECT c.pirce FROM cocktails c')).toMatch(/„price”/));
  it('nieznany alias', () => expect(errorOf('SELECT x.name FROM cocktails c')).toMatch(/aliasu „x”/));
  it('literówka w tabeli', () => expect(errorOf('SELECT * FROM coctails')).toMatch(/„cocktails”/));
  it('alias przed nazwą tabeli', () => {
    const sql = "SELECT c.name, c.price FROM c.cocktails JOIN ingredients i ON c.id = i.id";
    const r = db.run(sql);
    if (r.ok) throw new Error('expected error');
    expect(explainError(r.error, schema, 'pl', sql)).toMatch(/FROM cocktails c/);
    const sql2 = 'SELECT * FROM cocktails c JOIN r.recipes ON r.cocktail_id = c.id';
    const r2 = db.run(sql2);
    if (r2.ok) throw new Error('expected error');
    expect(explainError(r2.error, schema, 'en', sql2)).toMatch(/JOIN recipes r/);
  });
  it('literówka w słowie kluczowym', () => expect(errorOf('SELECT name FORM cocktails')).toMatch(/FROM/));
  it('niejednoznaczna kolumna', () =>
    expect(errorOf('SELECT name FROM cocktails c JOIN recipes r ON r.cocktail_id = c.id JOIN ingredients i ON i.id = r.ingredient_id')).toMatch(/kilku tabelach/));
  it('= z listą zamiast IN', () => expect(errorOf("SELECT * FROM ingredients WHERE name = ('Gin', 'Wódka')")).toMatch(/IN/));
  it('niezamknięty tekst', () => expect(errorOf("SELECT * FROM cocktails WHERE name = 'Mojito")).toMatch(/apostrof/));
  it('nie podpowiada przy zupełnie innym słowie', () => expect(closest('xyzxyz', ['name', 'price'])).toBeNull());
});

describe('podejrzane zapytania', () => {
  const kamil = `select c.name, sum(oi.quantity) as sold
  from cocktails c
  join order_items oi on c.id = oi.cocktail_id
  join orders o on o.id - oi.order_id
where o.ordered_at = date('2026-12-12')
group by c.name`;

  it('wykrywa minus w ON i datę bez date()', () => {
    const notes = lintQuery(kamil);
    expect(notes.some((n) => n.includes('znak działania'))).toBe(true);
    expect(notes.some((n) => n.includes('date(ordered_at)'))).toBe(true);
  });

  it('nie zgłasza uwag dla poprawnego zapytania', () => {
    expect(
      lintQuery(`SELECT c.name, SUM(oi.quantity) FROM order_items oi
JOIN orders o ON o.id = oi.order_id JOIN cocktails c ON c.id = oi.cocktail_id
WHERE date(o.ordered_at) = '2026-12-12' GROUP BY c.name`),
    ).toEqual([]);
  });

  it('wykrywa łączenie id z id', () => {
    expect(lintQuery("SELECT c.name FROM cocktails c JOIN ingredients i ON c.id = i.id")[0]).toMatch(/c\.id = i\.id/);
    expect(lintQuery('SELECT * FROM orders o JOIN order_items oi ON oi.order_id = o.id')).toEqual([]);
  });

  it('wykrywa = NULL', () => expect(lintQuery('SELECT * FROM cocktails WHERE glass = NULL')).toHaveLength(1));
  it('nie myli tekstu w apostrofach z warunkiem', () => expect(lintQuery("SELECT * FROM cocktails WHERE name = 'a = NULL'")).toEqual([]));

  it('ostrzega przed iloczynem kartezjańskim', () => {
    const sql = 'SELECT * FROM orders o JOIN order_items oi ON o.id - oi.order_id';
    const r = db.run(sql);
    if (!r.ok) throw new Error(r.error);
    expect(sanityCheck(sql, r.result.rows.length, schema)).toHaveLength(1);
  });

  it('nie ostrzega przy poprawnym JOIN', () => {
    const sql = 'SELECT * FROM orders o JOIN order_items oi ON o.id = oi.order_id';
    const r = db.run(sql);
    if (!r.ok) throw new Error(r.error);
    expect(sanityCheck(sql, r.result.rows.length, schema)).toEqual([]);
  });
});

describe('wersja angielska', () => {
  it('tłumaczy błąd po angielsku', () => {
    const r = db.run('SELECT nmae FROM cocktails');
    if (r.ok) throw new Error('expected error');
    expect(explainError(r.error, schema, 'en')).toMatch(/Did you mean "name"/);
  });
  it('uwagi po angielsku', () => {
    expect(lintQuery('SELECT * FROM orders o JOIN order_items oi ON o.id - oi.order_id', 'en')[0]).toMatch(/arithmetic sign/);
  });
});
