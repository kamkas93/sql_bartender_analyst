import { useState } from 'react';
import type { GameDatabase } from '../db/database';
import { ui, type Lang } from '../i18n';

export function SchemaPanel({ db, lang, onPeek }: { db: GameDatabase; lang: Lang; onPeek: (sql: string) => void }) {
  const [schema] = useState(() => db.schema());
  const t = ui[lang];
  return (
    <section className="panel">
      <h2>{t.backroom}</h2>
      {schema.map((tbl) => (
        <details key={tbl.table}>
          <summary>
            <code>{tbl.table}</code>
            <button
              className="link"
              title={t.peekTitle}
              onClick={(e) => {
                e.preventDefault();
                onPeek(`SELECT * FROM ${tbl.table} LIMIT 10;`);
              }}
            >
              {t.peek}
            </button>
          </summary>
          <ul>
            {tbl.columns.map((c) => (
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
