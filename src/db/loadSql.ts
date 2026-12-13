import initSqlJs from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { GameDatabase } from './database';

export async function loadGameDatabase(): Promise<GameDatabase> {
  const SQL = await initSqlJs({ locateFile: () => wasmUrl });
  return new GameDatabase(SQL);
}
