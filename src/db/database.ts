import type { Database, SqlJsStatic, SqlValue } from 'sql.js';
import seedSql from './seed.sql?raw';

export interface QueryResult {
  columns: string[];
  rows: SqlValue[][];
}

export type QueryOutcome =
  | { ok: true; result: QueryResult }
  | { ok: false; error: string };

/**
 * Baza gry. Trzymamy "czysty" obraz bazy i każde zapytanie gracza
 * uruchamiamy na świeżej kopii, więc nawet DELETE czy DROP niczego nie zepsuje.
 */
export class GameDatabase {
  private readonly snapshot: Uint8Array;

  constructor(private readonly SQL: SqlJsStatic, seed: string = seedSql) {
    const db = new SQL.Database();
    db.run(seed);
    this.snapshot = db.export();
    db.close();
  }

  private open(): Database {
    return new this.SQL.Database(this.snapshot);
  }

  /** Wykonuje zapytanie i zwraca wynik ostatniej instrukcji, która coś zwróciła. */
  run(sql: string): QueryOutcome {
    if (!sql.trim()) return { ok: false, error: 'Robot czeka na polecenie, a edytor jest pusty.' };
    const db = this.open();
    try {
      const results = db.exec(sql);
      const last = results[results.length - 1];
      return { ok: true, result: last ? { columns: last.columns, rows: last.values } : { columns: [], rows: [] } };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : String(e) };
    } finally {
      db.close();
    }
  }

  /** Lista tabel i kolumn do panelu "Zaplecze". */
  schema(): { table: string; columns: { name: string; type: string }[]; rowCount: number }[] {
    const db = this.open();
    try {
      const tables = db.exec(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid",
      )[0];
      if (!tables) return [];
      return tables.values.map(([name]) => {
        const info = db.exec(`PRAGMA table_info("${String(name)}")`)[0];
        const count = db.exec(`SELECT COUNT(*) FROM "${String(name)}"`)[0].values[0][0];
        return {
          table: String(name),
          rowCount: Number(count),
          columns: info.values.map((row) => ({ name: String(row[1]), type: String(row[2]) })),
        };
      });
    } finally {
      db.close();
    }
  }
}
