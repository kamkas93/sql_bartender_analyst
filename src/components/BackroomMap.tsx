import '@fontsource/pixelify-sans/500.css';
import '@fontsource/pixelify-sans/700.css';
import { useEffect, useMemo, useRef } from 'react';
import type { TableInfo } from '../db/database';
import { BOX, buildBackroomMap } from '../game/backroomMap';
import { ui, type Lang } from '../i18n';

/** Okno z mapą zaplecza: diagram tabel poziomu z kluczami i relacjami 1 → *. */
export function BackroomMap({
  schema,
  pack,
  usedSql,
  lang,
  onClose,
}: {
  schema: TableInfo[];
  pack: 1 | 2 | 3;
  usedSql: string;
  lang: Lang;
  onClose: () => void;
}) {
  const t = ui[lang];
  const map = useMemo(() => buildBackroomMap(schema, pack, usedSql), [schema, pack, usedSql]);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="welcome-backdrop" onClick={onClose}>
      <div
        className="welcome backroom-map panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="backroom-map-title"
        tabIndex={-1}
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="welcome-close" onClick={onClose} aria-label={t.mapClose} title={t.mapClose}>
          ✕
        </button>
        <div className="welcome-head">
          <h2 id="backroom-map-title">{t.mapTitle(pack)}</h2>
        </div>
        <p className="muted small map-legend">{t.mapLegend}</p>
        <div className="map-scroll">
          <svg
            className="map-svg"
            viewBox={`0 0 ${map.width} ${map.height}`}
            style={{ maxWidth: map.width }}
            role="img"
            aria-label={t.mapTitle(pack)}
          >
            {map.links.map((l) => {
              const [a, b] = [l.points[0], l.points[1]];
              const [c, d] = [l.points[l.points.length - 1], l.points[l.points.length - 2]];
              const dirA = Math.sign(b[0] - a[0]) || 1;
              const dirC = Math.sign(d[0] - c[0]) || 1;
              return (
                <g key={`${l.from.table}.${l.from.column}`} className="map-link">
                  <polyline points={l.points.map((p) => p.join(',')).join(' ')} />
                  <text x={a[0] + dirA * 8} y={a[1] - 4} textAnchor="middle" className="map-card">
                    *
                  </text>
                  <text x={c[0] + dirC * 8} y={c[1] - 4} textAnchor="middle" className="map-card">
                    1
                  </text>
                </g>
              );
            })}
            {map.tables.map((tbl) => (
              <g key={tbl.info.table} className={`map-table ${tbl.used ? 'used' : ''}`} transform={`translate(${tbl.x},${tbl.y})`}>
                <rect className="map-shadow" x={6} y={6} width={BOX.width} height={tbl.height} />
                <rect className="map-box" width={BOX.width} height={tbl.height} />
                <rect className="map-head" width={BOX.width} height={BOX.header} />
                <text className="map-title" x={10} y={BOX.header / 2 + 5}>
                  {tbl.info.table}
                </text>
                <text className="map-count" x={BOX.width - 10} y={BOX.header / 2 + 5} textAnchor="end">
                  {t.rows(tbl.info.rowCount)}
                </text>
                {tbl.info.columns.map((col, i) => {
                  const y = BOX.header + i * BOX.row;
                  const key = col.pk ? 'PK' : col.fk ? 'FK' : '';
                  return (
                    <g key={col.name} transform={`translate(0,${y})`}>
                      {key && <rect className="map-keyrow" width={BOX.width} height={BOX.row} />}
                      <text className={`map-key ${key === 'PK' ? 'pk' : 'fk'}`} x={8} y={BOX.row / 2 + 4}>
                        {key}
                      </text>
                      <text className="map-col" x={34} y={BOX.row / 2 + 4}>
                        {col.name}
                      </text>
                      <text className="map-type" x={BOX.width - 10} y={BOX.row / 2 + 4} textAnchor="end">
                        {col.type}
                      </text>
                    </g>
                  );
                })}
              </g>
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
