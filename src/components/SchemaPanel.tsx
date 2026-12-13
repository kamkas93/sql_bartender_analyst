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
            <span className="table-name">
              <span className="chevron" aria-hidden>
                ▸
              </span>
              <code>{tbl.table}</code>
              <span className="tooltip" role="tooltip">
                <span className="tooltip-title">
                  {tbl.table} · {t.rows(tbl.rowCount)}
                </span>
                {tbl.columns.map((c) => (
                  <span key={c.name} className="tooltip-row">
                    <code>{c.name}</code>
                    <span className="muted">{c.type}</span>
                  </span>
                ))}
                <span className="tooltip-foot muted">{t.clickToExpand}</span>
              </span>
            </span>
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
