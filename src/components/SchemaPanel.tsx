import { useCallback, useState } from 'react';
import type { TableInfo } from '../db/database';
import { ui, type Lang } from '../i18n';
import { BackroomMap } from './BackroomMap';

export function SchemaPanel({
  schema,
  lang,
  pack,
  usedSql,
  onPeek,
}: {
  schema: TableInfo[];
  lang: Lang;
  /** Poziom gry: mapa zaplecza pokazuje tabele tego poziomu. */
  pack: 1 | 2 | 3;
  /** Zapytanie wzorcowe zadania: z niego wiemy, które tabele podświetlić. */
  usedSql: string;
  onPeek: (sql: string) => void;
}) {
  const t = ui[lang];
  const [mapOpen, setMapOpen] = useState(false);
  const closeMap = useCallback(() => setMapOpen(false), []);
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{t.backroom}</h2>
        <button className="secondary map-button" title={t.mapButtonTitle} onClick={() => setMapOpen(true)}>
          {t.mapButton}
        </button>
      </div>
      {mapOpen && <BackroomMap schema={schema} pack={pack} usedSql={usedSql} lang={lang} onClose={closeMap} />}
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
