import type { QueryResult } from '../db/database';
import { ui, type Lang } from '../i18n';

/** Liczby bez szumu zmiennoprzecinkowego: 0.15000000000000002 pokazujemy jako 0.15. */
const formatValue = (v: string | number | Uint8Array) =>
  typeof v === 'number' && !Number.isInteger(v) ? String(parseFloat(v.toPrecision(12))) : String(v);

export function ResultTable({ result, lang, maxRows = 200 }: { result: QueryResult; lang: Lang; maxRows?: number }) {
  const t = ui[lang];
  if (result.columns.length === 0) {
    return <p className="muted">{result.changes ? t.changed(result.changes) : t.emptyResult}</p>;
  }
  const rows = result.rows.slice(0, maxRows);
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {result.columns.map((c, i) => (
              <th key={i}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((v, c) => (
                <td key={c} className={v === null ? 'null' : typeof v === 'number' ? 'num' : undefined}>
                  {v === null ? 'NULL' : formatValue(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">
        {t.rows(result.rows.length)}
        {result.rows.length > maxRows && t.shownFirst(maxRows)}
      </p>
    </div>
  );
}
