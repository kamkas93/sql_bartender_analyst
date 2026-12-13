import { useState } from 'react';
import type { GameDatabase } from '../db/database';

export function SchemaPanel({ db, onPeek }: { db: GameDatabase; onPeek: (sql: string) => void }) {
  const [schema] = useState(() => db.schema());
  return (
    <section className="panel">
      <h2>🗄️ Zaplecze (tabele)</h2>
      {schema.map((t) => (
        <details key={t.table}>
          <summary>
            <code>{t.table}</code>
            <button
              className="link"
              title="Podejrzyj kilka wierszy"
              onClick={(e) => {
                e.preventDefault();
                onPeek(`SELECT * FROM ${t.table} LIMIT 10;`);
              }}
            >
              podejrzyj
            </button>
          </summary>
          <ul>
            {t.columns.map((c) => (
              <li key={c.name}>
                <code>{c.name}</code> <span className="muted small">{c.type}</span>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </section>
  );
}
