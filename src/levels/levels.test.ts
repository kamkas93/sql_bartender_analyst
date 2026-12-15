import { describe, expect, it, beforeAll } from 'vitest';
import initSqlJs from 'sql.js';
import { GameDatabase } from '../db/database';
import { checkResult, findMistake } from '../game/checker';
import { levels } from './levels';
import { starterText } from './starter';
import { seeds } from '../db/seeds';
import { tr, type Lang } from '../i18n';
import type { SqlJsStatic } from 'sql.js';
import type { Level } from './types';

let SQL: SqlJsStatic;
let db: GameDatabase;
beforeAll(async () => {
  SQL = await initSqlJs();
  db = new GameDatabase(SQL, seeds.pl);
});

/** Wynik polecenia w kontekście zadania: wynik zapytania albo stan tabel po zmianach. */
function evaluate(level: Level, lang: Lang, sql: string) {
  const langDb = new GameDatabase(SQL, seeds[lang]);
  const setup = level.setup ? tr(level.setup, lang) : '';
  return level.stateQuery ? langDb.stateAfter(setup, sql, level.stateQuery) : langDb.run(sql, setup);
}

describe('poziomy', () => {
  it('poziom 1 ma po trzy zadania na każdą trudność, ułożone rosnąco', () => {
    const pack = levels.filter((l) => l.pack === 1).map((l) => l.difficulty);
    expect(pack).toEqual([1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5]);
  });

  it('każdy poziom jest posortowany i ma najwyżej trzy zadania na trudność, a zadania idą poziomami', () => {
    const packs = levels.map((l) => l.pack);
    expect([...packs].sort()).toEqual(packs);
    for (const p of new Set(packs)) {
      const d = levels.filter((l) => l.pack === p).map((l) => l.difficulty);
      expect([...d].sort()).toEqual(d);
      for (let k = 1; k <= 5; k++) expect(d.filter((x) => x === k).length).toBeLessThanOrEqual(3);
    }
  });

  it('mają unikalne id', () => {
    expect(new Set(levels.map((l) => l.id)).size).toBe(levels.length);
  });

  for (const level of levels) {
    it(`${level.id}: rozwiązanie wzorcowe działa i zwraca dane`, () => {
      const res = evaluate(level, 'pl', tr(level.solution, 'pl'));
      expect(res.ok).toBe(true);
      if (res.ok) expect(res.result.rows.length).toBeGreaterThan(0);
    });

    it(`${level.id}: rozwiązanie daje ten sam kształt wyniku w obu językach bazy`, () => {
      const pl = evaluate(level, 'pl', tr(level.solution, 'pl'));
      const en = evaluate(level, 'en', tr(level.solution, 'en'));
      if (!pl.ok || !en.ok) throw new Error('solution failed');
      expect(en.result.rows.length).toBe(pl.result.rows.length);
      expect(en.result.columns.length).toBe(pl.result.columns.length);
      expect(pl.result.rows.length).toBeGreaterThan(0);
    });

    it(`${level.id}: wszystkie teksty mają obie wersje językowe`, () => {
      const texts = [level.solution, level.title, level.speaker, level.story, level.task, level.successMessage, ...level.hints, ...(level.mistakes ?? []).map((m) => m.message)];
      for (const text of texts) {
        for (const lang of ['pl', 'en'] as Lang[]) expect(tr(text, lang).length).toBeGreaterThan(0);
      }
    });

    if (level.starterSql) {
      it(`${level.id}: komentarz startowy w edytorze jest krótki i ma obie wersje`, () => {
        const [plComment, ...plCode] = tr(level.starterSql!, 'pl').split('\n');
        const [enComment, ...enCode] = tr(level.starterSql!, 'en').split('\n');
        for (const c of [plComment, enComment]) {
          expect(c.startsWith('-- ')).toBe(true);
          expect(c.length).toBeLessThanOrEqual(70);
        }
        expect(enCode).toEqual(plCode);
      });
    }

    it(`${level.id}: ostatnia podpowiedź jest poprawnym rozwiązaniem`, () => {
      for (const lang of ['pl', 'en'] as Lang[]) {
        const hint = evaluate(level, lang, tr(level.hints[level.hints.length - 1], lang));
        const expected = evaluate(level, lang, tr(level.solution, lang));
        expect(hint.ok && expected.ok && checkResult(hint.result, expected.result, level.check).correct).toBe(true);
      }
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
    expect(res.ok && res.result.rows[0][0]).toBe(23);
  });
});

describe('porównywanie tekstu', () => {
  it('ignoruje wielkość liter w WHERE', () => {
    const res = db.run("SELECT COUNT(*) FROM cocktails WHERE name = 'mojito'");
    expect(res.ok && res.result.rows[0][0]).toBe(1);
  });
});

describe('typowe błędy', () => {
  for (const level of levels) {
    for (const [i, m] of (level.mistakes ?? []).entries()) {
      if (!m.query) continue;
      it(`${level.id}: błąd ${i + 1} działa, jest niepoprawny i zostaje rozpoznany (PL i EN)`, () => {
        for (const lang of ['pl', 'en'] as Lang[]) {
          const query = tr(m.query!, lang);
          const wrong = evaluate(level, lang, query);
          const expected = evaluate(level, lang, tr(level.solution, lang));
          if (!wrong.ok || !expected.ok) throw new Error(wrong.ok ? 'solution' : wrong.error);
          expect(checkResult(wrong.result, expected.result, level.check).correct).toBe(false);
          expect(findMistake(query, wrong.result, level.mistakes, (q) => evaluate(level, lang, q), level.check, lang)).toBe(m.message);
        }
      });
    }
  }

  it('rozpoznaje błąd Kamila z JOIN-em po dowolnych aliasach', () => {
    const level = levels.find((l) => l.id === 'mojito-recipe')!;
    const sql = `select ing.name, rec.amount, ing.unit from ingredients ing
      join recipes rec on ing.id = rec.ingredient_id join cocktails koktajl on koktajl.id = ing.id
      where koktajl.name = 'mojito'`;
    const res = db.run(sql);
    if (!res.ok) throw new Error(res.error);
    expect(tr(findMistake(sql, res.result, level.mistakes, (q) => db.run(q), level.check) ?? '', 'pl')).toMatch(/pomylił numery/);
  });

  it('rozpoznaje porównanie daty z godziną', () => {
    const level = levels.find((l) => l.id === 'yesterday-report')!;
    const sql = "SELECT c.name, SUM(quantity) FROM order_items JOIN orders o ON o.id = order_id JOIN cocktails c ON c.id = cocktail_id WHERE o.ordered_at = '2026-12-12' GROUP BY c.name";
    const res = db.run(sql);
    if (!res.ok) throw new Error(res.error);
    expect(tr(findMistake(sql, res.result, level.mistakes, (q) => db.run(q), level.check) ?? '', 'pl')).toMatch(/godzinę/);
  });
});

describe('dane', () => {
  it('Strawberry Mojito i Mai Tai zawierają rum w obu językach', () => {
    for (const seed of [seeds.pl, seeds.en]) {
      const r = new GameDatabase(SQL, seed).run(tr(levels.find((l) => l.id === 'rum-lover')!.solution, 'pl'));
      if (!r.ok) throw new Error(r.error);
      const names = r.result.rows.map((row) => row[0]);
      expect(names).toEqual(expect.arrayContaining(['Strawberry Mojito', 'Mai Tai']));
      expect(names).toHaveLength(6);
    }
  });

  it('brak DISTINCT daje podpowiedź o duplikatach', () => {
    const a = db.run("SELECT c.name FROM cocktails c JOIN recipes r ON r.cocktail_id = c.id JOIN ingredients i ON i.id = r.ingredient_id WHERE i.name LIKE '%rum%'");
    const b = db.run("SELECT DISTINCT c.name FROM cocktails c JOIN recipes r ON r.cocktail_id = c.id JOIN ingredients i ON i.id = r.ingredient_id WHERE i.name LIKE '%rum%'");
    if (!a.ok || !b.ok) throw new Error('query failed');
    const v = checkResult(a.result, b.result);
    expect(!v.correct && v.reason).toMatch(/DISTINCT/);
  });
});

describe('awaria robota', () => {
  it('stan zostaje między poleceniami w sesji, a różnice są opisane', async () => {
    const { contentsQuery, describeDiff } = await import('../game/workbench');
    const level = levels.find((l) => l.id === 'breakdown-shaker')!;
    const session = db.session(tr(level.setup!, 'pl'));
    session.run('INSERT INTO shaker VALUES (4, 30);');
    session.run('INSERT INTO shaker VALUES (4, 30), (13, 20);');
    const got = session.run(contentsQuery('shaker'));
    const want = db.stateAfter(tr(level.setup!, 'pl'), tr(level.solution, 'pl'), contentsQuery('shaker'));
    if (!got.ok || !want.ok) throw new Error('query failed');
    expect(describeDiff('shaker', got.result, want.result, 'pl')).toMatch(/brakuje: Syrop cukrowy/);
    session.run('INSERT INTO shaker VALUES (18, 15);');
    const state = session.run(level.stateQuery!);
    const expected = db.stateAfter(tr(level.setup!, 'pl'), tr(level.solution, 'pl'), level.stateQuery!);
    if (!state.ok || !expected.ok) throw new Error('query failed');
    expect(checkResult(state.result, expected.result).correct).toBe(true);
    session.close();
  });

  it('w „Braki w szkle” kolejność kolumn jest dowolna, ale sortowanie dalej się liczy', () => {
    const level = levels.find((l) => l.id === 'glass-count')!;
    const exp = db.run(tr(level.solution, 'pl'));
    const swapped = db.run('SELECT COUNT(*), glass FROM cocktails GROUP BY glass ORDER BY 1 DESC;');
    const swappedAsc = db.run('SELECT COUNT(*) AS n, glass FROM cocktails GROUP BY glass ORDER BY n;');
    if (!exp.ok || !swapped.ok || !swappedAsc.ok) throw new Error('query failed');
    expect(checkResult(swapped.result, exp.result, level.check).correct).toBe(true);
    expect(checkResult(swappedAsc.result, exp.result, level.check).correct).toBe(false);
    expect(tr(findMistake('', swappedAsc.result, level.mistakes, (q) => db.run(q), level.check) ?? '', 'pl')).toMatch(/DESC/);
    // Bez tej opcji (inne zadania) zamienione kolumny są błędem.
    expect(checkResult(swapped.result, exp.result, { orderBy: [1] }).correct).toBe(false);
  });

  it('przy dobrych danych w złej kolejności kolumn mówi wprost, żeby zmienić kolejność', () => {
    const exp = db.run('SELECT name, price FROM cocktails WHERE price <= 25 ORDER BY price;');
    const swapped = db.run('SELECT price, name FROM cocktails WHERE price <= 25 ORDER BY price;');
    if (!exp.ok || !swapped.ok) throw new Error('query failed');
    const v = checkResult(swapped.result, exp.result, { orderBy: [1] }, 'pl');
    expect(v.correct).toBe(false);
    expect(!v.correct && v.columnOrder).toBe(true);
    expect(!v.correct && v.reason).toMatch(/Prawie dobrze.*name, price/);
  });

  it('w „Kierowcy” kolejność kolumn jest dowolna', () => {
    const level = levels.find((l) => l.id === 'no-alcohol')!;
    expect(evaluate(level, 'pl', 'SELECT price, name FROM cocktails WHERE is_alcoholic = 0;')).toBeTruthy();
    const exp = db.run(tr(level.solution, 'pl'));
    const swapped = db.run('SELECT price, name FROM cocktails WHERE is_alcoholic = 0;');
    if (!exp.ok || !swapped.ok) throw new Error('query failed');
    expect(checkResult(swapped.result, exp.result, level.check).correct).toBe(true);
  });

  it('„Karta w liczbach”: tekst „prawie 27 zł” zgadza się ze średnią ceną w bazie', () => {
    const res = db.run('SELECT AVG(price) FROM cocktails;');
    if (!res.ok) throw new Error('query failed');
    const avg = Number(res.result.rows[0][0]);
    expect(avg).toBeGreaterThan(26.5);
    expect(avg).toBeLessThan(27);
  });

  it('„Karta w liczbach”: uczy ROUND, niezaokrąglona średnia nie przechodzi i dostaje podpowiedź', () => {
    const level = levels.find((l) => l.id === 'menu-stats')!;
    const exp = db.run(tr(level.solution, 'pl'));
    const raw = 'SELECT COUNT(*), AVG(price), MIN(price), MAX(price) FROM cocktails;';
    const plain = db.run(raw);
    const rounded = db.run('SELECT COUNT(*) AS n, ROUND(AVG(price), 2) AS avg_price, MIN(price), MAX(price) FROM cocktails;');
    if (!exp.ok || !plain.ok || !rounded.ok) throw new Error('query failed');
    expect(checkResult(plain.result, exp.result, level.check).correct).toBe(false);
    expect(checkResult(rounded.result, exp.result, level.check).correct).toBe(true);
    const hint = findMistake(raw, plain.result, level.mistakes, (q) => db.run(q), level.check);
    expect(hint && tr(hint, 'pl')).toContain('ROUND');
    expect(tr(level.task, 'pl')).toMatch(/zaokrąglon/);
  });

  it('poziom 3 zaczyna się od serii „Awaria robota”', () => {
    expect(levels.filter((l) => l.pack === 3).map((l) => l.id)).toEqual(levels.filter((l) => l.event === 'breakdown').map((l) => l.id));
  });

  it('poziom 2 ma oczekiwany rozkład trudności', () => {
    expect(levels.filter((l) => l.pack === 2).map((l) => l.difficulty)).toEqual([1, 1, 2, 3, 4, 5]);
  });
});

describe('koszt i marża', () => {
  // Zapytanie Kamila z grudnia 2026: grupowanie także po składniku dawało wiersz na każdy składnik.
  const perIngredient = `SELECT c.name, i.name, sum(r.amount) * i.price_per_unit as ingredient_cost,
c.price - sum(r.amount) * i.price_per_unit as margin
from cocktails c join recipes r on c.id = r.cocktail_id join ingredients i on i.id = r.ingredient_id
group by 1,2 order by margin desc`;

  for (const id of ['cocktail-cost', 'margins']) {
    it(`${id}: grupowanie po składniku daje podpowiedź postaci`, () => {
      const level = levels.find((l) => l.id === id)!;
      const res = db.run(perIngredient);
      if (!res.ok) throw new Error(res.error);
      const hint = findMistake(perIngredient, res.result, level.mistakes, (q) => db.run(q), level.check, 'pl');
      expect(tr(hint!, 'pl')).toContain('listę składników');
    });
  }

  it('margins: szkielet z edytora po usunięciu komentarza i uzupełnieniu luk jest zaliczany', () => {
    const level = levels.find((l) => l.id === 'margins')!;
    const own = `SELECT c.name, sum(r.amount * i.price_per_unit) as ingredient_cost
from cocktails c join recipes r on c.id = r.cocktail_id join ingredients i on i.id = r.ingredient_id
group by c.name order by ingredient_cost desc;`;
    const filled = starterText(level, levels, { 'cocktail-cost': own }, 'pl')
      .split('\n')
      .slice(1)
      .join('\n')
      .replace(/\/\*|\*\//g, '')
      .replace('c.price - ___', 'c.price - k.ingredient_cost')
      .replace('ORDER BY ___', 'ORDER BY margin');
    const player = db.run(filled);
    const expected = db.run(tr(level.solution, 'pl'));
    if (!player.ok || !expected.ok) throw new Error(player.ok ? 'solution failed' : player.error);
    expect(checkResult(player.result, expected.result, level.check).correct).toBe(true);
  });

  it('margins: rozwiązanie jednym zapytaniem (bez podzapytania) też jest dobre', () => {
    const level = levels.find((l) => l.id === 'margins')!;
    const single = `SELECT c.name, SUM(r.amount * i.price_per_unit) AS koszt, c.price - SUM(r.amount * i.price_per_unit) AS marza
FROM cocktails c JOIN recipes r ON r.cocktail_id = c.id JOIN ingredients i ON i.id = r.ingredient_id
GROUP BY c.id ORDER BY marza DESC`;
    const player = db.run(single);
    const expected = db.run(tr(level.solution, 'pl'));
    if (!player.ok || !expected.ok) throw new Error('query failed');
    expect(checkResult(player.result, expected.result, level.check).correct).toBe(true);
  });
});

describe('postacie pixel art', () => {
  it('każda postać użyta w zadaniach ma wszystkie klatki animacji w public/sprites/characters', async () => {
    const { existsSync } = await import('node:fs');
    const { CHARACTER_FRAMES } = await import('../components/CharacterAvatar');
    const used = new Set(levels.flatMap((l) => [l.sprite, l.audience?.sprite].filter(Boolean)));
    expect(used.size).toBeGreaterThan(0);
    for (const sprite of used) {
      for (const f of CHARACTER_FRAMES) {
        expect(existsSync(`public/sprites/characters/${sprite}/${f}.png`), `${sprite}/${f}.png`).toBe(true);
      }
    }
  });
});
