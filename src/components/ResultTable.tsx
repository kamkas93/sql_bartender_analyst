import type { QueryResult } from '../db/database';

export function ResultTable({ result, maxRows = 200 }: { result: QueryResult; maxRows?: number }) {
  if (result.columns.length === 0) return <p className="muted">Zapytanie wykonane, ale nie zwróciło żadnych danych.</p>;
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
                  {v === null ? 'NULL' : String(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">
        {result.rows.length} {result.rows.length === 1 ? 'wiersz' : 'wierszy'}
        {result.rows.length > maxRows && ` (pokazano pierwsze ${maxRows})`}
      </p>
    </div>
  );
}
