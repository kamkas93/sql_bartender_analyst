/**
 * Mapa zaplecza: diagram tabel (ERD) obowiązujących na danym poziomie gry.
 * Kolumny, klucze główne (PK) i obce (FK) bierzemy z prawdziwej bazy (PRAGMA),
 * a tu ustalamy tylko, które tabele pokazać na poziomie i gdzie je narysować.
 */
import type { TableInfo } from '../db/database';

/** Tabele, które gracz poznaje na danym poziomie. Tabele robocze pojawiają się tylko, gdy istnieją w bazie zadania. */
export const LEVEL_TABLES: Record<1 | 2 | 3, string[]> = {
  1: ['orders', 'order_items', 'cocktails'],
  2: ['orders', 'order_items', 'cocktails', 'ingredients', 'recipes'],
  3: ['orders', 'order_items', 'cocktails', 'ingredients', 'recipes', 'shaker', 'glass', 'prep'],
};

/** Miejsce tabeli na siatce: kolumna i wiersz. */
const SLOTS: Record<string, { col: number; row: number }> = {
  orders: { col: 0, row: 0 },
  order_items: { col: 1, row: 0 },
  cocktails: { col: 2, row: 0 },
  shaker: { col: 0, row: 1 },
  ingredients: { col: 1, row: 1 },
  recipes: { col: 2, row: 1 },
  glass: { col: 0, row: 2 },
  prep: { col: 1, row: 2 },
};

export const BOX = { width: 230, header: 30, row: 24, gapX: 70, gapY: 44, pad: 24 };

export interface MapTable {
  info: TableInfo;
  x: number;
  y: number;
  height: number;
  /** Tabela używana w bieżącym zadaniu. */
  used: boolean;
}

export interface MapLink {
  /** Łamana od kolumny FK (strona „*”) do kolumny PK (strona „1”). */
  points: [number, number][];
  from: { table: string; column: string };
  to: { table: string; column: string };
}

export interface BackroomMap {
  tables: MapTable[];
  links: MapLink[];
  width: number;
  height: number;
}

/** Tabele, których nazwy występują w zapytaniu (np. w rozwiązaniu zadania). */
export function tablesInQuery(sql: string, names: string[]): Set<string> {
  return new Set(names.filter((n) => new RegExp(`\\b${n}\\b`, 'i').test(sql)));
}

export function buildBackroomMap(schema: TableInfo[], pack: 1 | 2 | 3, usedSql: string): BackroomMap {
  const wanted = LEVEL_TABLES[pack];
  const infos = wanted
    .map((name) => schema.find((t) => t.table === name))
    .filter((t): t is TableInfo => !!t && !!SLOTS[t.table]);
  const used = tablesInQuery(usedSql, infos.map((t) => t.table));

  const heightOf = (t: TableInfo) => BOX.header + t.columns.length * BOX.row;
  const rows = Math.max(...infos.map((t) => SLOTS[t.table].row)) + 1;
  const cols = Math.max(...infos.map((t) => SLOTS[t.table].col)) + 1;
  // Wysokość wiersza siatki = najwyższa tabela w tym wierszu.
  const rowTop: number[] = [];
  let y = BOX.pad;
  for (let r = 0; r < rows; r++) {
    rowTop.push(y);
    const inRow = infos.filter((t) => SLOTS[t.table].row === r);
    if (inRow.length) y += Math.max(...inRow.map(heightOf)) + BOX.gapY;
  }

  const tables: MapTable[] = infos.map((info) => {
    const { col, row } = SLOTS[info.table];
    return { info, x: BOX.pad + col * (BOX.width + BOX.gapX), y: rowTop[row], height: heightOf(info), used: used.has(info.table) };
  });
  const byName = new Map(tables.map((t) => [t.info.table, t]));
  const rowY = (t: MapTable, column: string) => {
    const i = t.info.columns.findIndex((c) => c.name === column);
    return t.y + BOX.header + (Math.max(i, 0) + 0.5) * BOX.row;
  };

  const links: MapLink[] = [];
  for (const src of tables) {
    for (const c of src.info.columns) {
      const dst = c.fk && byName.get(c.fk.table);
      if (!c.fk || !dst) continue;
      const y1 = rowY(src, c.name);
      const y2 = rowY(dst, c.fk.column);
      let points: [number, number][];
      if (src.x === dst.x) {
        // Ta sama kolumna siatki: obejście po prawej stronie.
        const side = src.x + BOX.width;
        points = [[side, y1], [side + 22, y1], [side + 22, y2], [side, y2]];
      } else {
        const right = dst.x > src.x;
        const x1 = right ? src.x + BOX.width : src.x;
        const x2 = right ? dst.x : dst.x + BOX.width;
        const mid = (x1 + x2) / 2;
        points = [[x1, y1], [mid, y1], [mid, y2], [x2, y2]];
      }
      links.push({ points, from: { table: src.info.table, column: c.name }, to: { table: dst.info.table, column: c.fk.column } });
    }
  }

  return {
    tables,
    links,
    width: BOX.pad * 2 + cols * BOX.width + (cols - 1) * BOX.gapX + 24,
    height: y - BOX.gapY + BOX.pad,
  };
}
