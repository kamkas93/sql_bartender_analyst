import { describe, expect, it, beforeAll } from 'vitest';
import initSqlJs from 'sql.js';
import { GameDatabase } from '../db/database';
import { checkResult } from '../game/checker';
import { levels } from './levels';

let db: GameDatabase;
beforeAll(async () => {
  db = new GameDatabase(await initSqlJs());
});

describe('poziomy', () => {
  it('mają unikalne id', () => {
    expect(new Set(levels.map((l) => l.id)).size).toBe(levels.length);
  });

  for (const level of levels) {
    it(`${level.id}: rozwiązanie wzorcowe działa i zwraca dane`, () => {
      const res = db.run(level.solution);
      expect(res.ok).toBe(true);
      if (res.ok) expect(res.result.rows.length).toBeGreaterThan(0);
    });

    it(`${level.id}: ostatnia podpowiedź jest poprawnym rozwiązaniem`, () => {
      const hint = db.run(level.hints[level.hints.length - 1]);
      const expected = db.run(level.solution);
      expect(hint.ok && expected.ok && checkResult(hint.result, expected.result, level.check).correct).toBe(true);
    });
  }
});

describe('sprawdzanie wyników', () => {
  it('akceptuje inną kolejność kolumn aliasów i wierszy, gdy kolejność nie ma znaczenia', () => {
    const a = db.run('SELECT name AS n, price FROM cocktails ORDER BY price DESC');
    const b = db.run('SELECT name, price FROM cocktails');
    expect(a.ok && b.ok && checkResult(a.result, b.result).correct).toBe(true);
  });

  it('odrzuca złe filtrowanie', () => {
    const a = db.run('SELECT name, price FROM cocktails WHERE price < 25 ORDER BY price');
    const b = db.run('SELECT name, price FROM cocktails WHERE price <= 25 ORDER BY price');
    expect(a.ok && b.ok && checkResult(a.result, b.result, { orderBy: [1] }).correct).toBe(false);
  });

  it('odrzuca złą kolejność, ale toleruje remisy', () => {
    const exp = db.run('SELECT name, price FROM cocktails ORDER BY price, name');
    const tie = db.run('SELECT name, price FROM cocktails ORDER BY price, name DESC');
    const wrong = db.run('SELECT name, price FROM cocktails ORDER BY price DESC');
    if (!exp.ok || !tie.ok || !wrong.ok) throw new Error('query failed');
    expect(checkResult(tie.result, exp.result, { orderBy: [1] }).correct).toBe(true);
    expect(checkResult(wrong.result, exp.result, { orderBy: [1] }).correct).toBe(false);
  });

  it('zapytanie gracza nie psuje bazy', () => {
    db.run('DELETE FROM cocktails');
    const res = db.run('SELECT COUNT(*) FROM cocktails');
    expect(res.ok && res.result.rows[0][0]).toBe(18);
  });
});

describe('porównywanie tekstu', () => {
  it('ignoruje wielkość liter w WHERE', () => {
    const res = db.run("SELECT COUNT(*) FROM cocktails WHERE name = 'mojito'");
    expect(res.ok && res.result.rows[0][0]).toBe(1);
  });
});
