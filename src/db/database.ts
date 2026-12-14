import type { Database, SqlJsStatic, SqlValue } from 'sql.js';

export interface QueryResult {
  columns: string[];
  rows: SqlValue[][];
  /** Liczba wierszy zmienionych przez INSERT/UPDATE/DELETE. */
  changes?: number;
}

export type QueryOutcome =
  | { ok: true; result: QueryResult }
  | { ok: false; error: string };

export interface TableInfo {
  table: string;
  columns: ColumnInfo[];
  rowCount: number;
}

export interface ColumnInfo {
  name: string;
  type: string;
  /** Część klucza głównego (PRIMARY KEY). */
  pk: boolean;
  /** Klucz obcy: kolumna wskazuje na `table.column` (REFERENCES). */
  fk?: { table: string; column: string };
}

/**
 * Sesja: otwarta kopia bazy, której stan zostaje między poleceniami.
 * Używana w zadaniach, w których gracz zmienia dane (INSERT, UPDATE, DELETE).
 */
export class GameSession {
  private readonly db: Database;

  constructor(SQL: SqlJsStatic, snapshot: Uint8Array, setup = '') {
    this.db = new SQL.Database(snapshot);
    if (setup) this.db.run(setup);
  }

  /** Wykonuje polecenia i zwraca wynik ostatniej instrukcji, która coś zwróciła. */
  run(sql: string): QueryOutcome {
    try {
      const before = Number(this.db.exec('SELECT total_changes()')[0].values[0][0]);
      const results = this.db.exec(sql);
      const after = Number(this.db.exec('SELECT total_changes()')[0].values[0][0]);
      const last = results[results.length - 1];
      return {
        ok: true,
        result: last
          ? { columns: last.columns, rows: last.values, changes: after - before }
          : { columns: [], rows: [], changes: after - before },
      };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : String(e) };
    }
  }

  /** Lista tabel i kolumn do panelu "Zaplecze". */
  schema(): TableInfo[] {
    const tables = this.db.exec(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid",
    )[0];
    if (!tables) return [];
    return tables.values.map(([name]) => {
      const info = this.db.exec(`PRAGMA table_info("${String(name)}")`)[0];
      const count = this.db.exec(`SELECT COUNT(*) FROM "${String(name)}"`)[0].values[0][0];
      // PRAGMA foreign_key_list: kolumny 2 = tabela docelowa, 3 = kolumna źródłowa, 4 = kolumna docelowa.
      const fks = this.db.exec(`PRAGMA foreign_key_list("${String(name)}")`)[0]?.values ?? [];
      const fkOf = (col: string) => {
        const fk = fks.find((r) => String(r[3]) === col);
        return fk ? { table: String(fk[2]), column: String(fk[4] ?? 'id') } : undefined;
      };
      return {
        table: String(name),
        rowCount: Number(count),
        columns: info.values.map((row) => {
          const col = String(row[1]);
          const fk = fkOf(col);
          return { name: col, type: String(row[2]), pk: Number(row[5]) > 0, ...(fk ? { fk } : {}) };
        }),
      };
    });
  }

  close() {
    this.db.close();
  }
}

/**
 * Baza gry. Trzymamy "czysty" obraz bazy i każde zapytanie gracza
 * uruchamiamy na świeżej kopii, więc nawet DELETE czy DROP niczego nie zepsuje.
 */
export class GameDatabase {
  private readonly snapshot: Uint8Array;

  constructor(private readonly SQL: SqlJsStatic, seed: string) {
    const db = new SQL.Database();
    db.run(seed);
    this.snapshot = db.export();
    db.close();
  }

  /** Nowa sesja na świeżej kopii bazy, po wykonaniu `setup`. Pamiętaj o close(). */
  session(setup = ''): GameSession {
    return new GameSession(this.SQL, this.snapshot, setup);
  }

  /** Jednorazowe zapytanie na świeżej kopii bazy. */
  run(sql: string, setup = ''): QueryOutcome {
    const s = this.session(setup);
    try {
      return s.run(sql);
    } finally {
      s.close();
    }
  }

  /** Stan bazy po wykonaniu `setup` i `statements`, odczytany zapytaniem `stateQuery`. */
  stateAfter(setup: string, statements: string, stateQuery: string): QueryOutcome {
    const s = this.session(setup);
    try {
      const r = s.run(statements);
      return r.ok ? s.run(stateQuery) : r;
    } finally {
      s.close();
    }
  }

  schema(setup = ''): TableInfo[] {
    const s = this.session(setup);
    try {
      return s.schema();
    } finally {
      s.close();
    }
  }
}
