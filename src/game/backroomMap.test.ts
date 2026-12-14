import { describe, expect, it } from 'vitest';
import initSqlJs from 'sql.js';
import { GameDatabase } from '../db/database';
import { seeds } from '../db/seeds';
import { WORKBENCH_TABLES } from './workbench';
import { buildBackroomMap } from './backroomMap';

describe('mapa zaplecza', () => {
  it('poziom 1 pokazuje trzy tabele i dwie relacje, z podświetleniem tabel zadania', async () => {
    const db = new GameDatabase(await initSqlJs(), seeds.pl);
    const map = buildBackroomMap(db.schema(), 1, 'SELECT * FROM order_items oi JOIN cocktails c ON c.id = oi.cocktail_id');
    expect(map.tables.map((t) => t.info.table)).toEqual(['orders', 'order_items', 'cocktails']);
    expect(map.links.map((l) => `${l.from.table}.${l.from.column}->${l.to.table}`).sort()).toEqual([
      'order_items.cocktail_id->cocktails',
      'order_items.order_id->orders',
    ]);
    expect(map.tables.filter((t) => t.used).map((t) => t.info.table)).toEqual(['order_items', 'cocktails']);
    const pk = map.tables[0].info.columns.find((c) => c.name === 'id');
    expect(pk?.pk).toBe(true);
  });

  it('w serii „Awaria robota” dochodzą tabele robocze powiązane ze składnikami', async () => {
    const db = new GameDatabase(await initSqlJs(), seeds.pl);
    const map = buildBackroomMap(db.schema(WORKBENCH_TABLES), 3, 'INSERT INTO shaker VALUES (4, 60);');
    expect(map.tables).toHaveLength(8);
    expect(map.links.filter((l) => l.to.table === 'ingredients')).toHaveLength(3);
    expect(map.tables.find((t) => t.info.table === 'shaker')?.used).toBe(true);
  });
});
