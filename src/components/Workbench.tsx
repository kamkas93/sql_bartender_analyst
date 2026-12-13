import type { GameSession } from '../db/database';
import { ui, type Lang } from '../i18n';
import { categoryEmoji, contentsQuery } from '../game/workbench';

/** Podgląd tabel roboczych shaker / prep / glass w serii „Awaria robota”. */
export function Workbench({
  session,
  tick,
  lang,
  onSink,
  onRestart,
}: {
  session: GameSession;
  tick: number;
  lang: Lang;
  onSink: () => void;
  onRestart: () => void;
}) {
  const t = ui[lang];
  void tick; // wymusza odświeżenie po każdym poleceniu
  const read = (sql: string) => {
    const r = session.run(sql);
    return r.ok ? r.result.rows : [];
  };
  const shaker = read(contentsQuery('shaker'));
  const glass = read(contentsQuery('glass'));
  const prep = read('SELECT method, glass FROM prep');

  const list = (rows: typeof shaker) =>
    rows.length === 0 ? (
      <p className="muted small">{t.empty}</p>
    ) : (
      <ul>
        {rows.map((r, i) => (
          <li key={i}>
            <span>{categoryEmoji[String(r[3])] ?? '❔'}</span> {String(r[0])}{' '}
            <strong>
              {Math.round(Number(r[1]) * 100) / 100} {String(r[2])}
            </strong>
          </li>
        ))}
      </ul>
    );

  return (
    <div className="panel workbench">
      <div className="workbench-head">
        <h2>{t.workbench}</h2>
        <div className="actions">
          <button className="secondary" onClick={onSink} title={t.sinkTitle}>
            {t.sink}
          </button>
          <button className="secondary" onClick={onRestart} title={t.restartTitle}>
            {t.restart}
          </button>
        </div>
      </div>
      <div className="workbench-grid">
        <div className={`station ${shaker.length ? 'filled' : ''}`}>
          <h3>🍸 {t.shaker}</h3>
          {list(shaker)}
        </div>
        <div className={`station ${prep.length ? 'filled' : ''}`}>
          <h3>📋 {t.prepCard}</h3>
          {prep.length === 0 ? (
            <p className="muted small">{t.empty}</p>
          ) : (
            <ul>
              {prep.map((r, i) => (
                <li key={i}>
                  {t.method}: <strong>{String(r[0])}</strong>, {t.glassType}: <strong>{String(r[1])}</strong>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className={`station ${glass.length ? 'filled' : ''}`}>
          <h3>🥂 {t.glass}</h3>
          {list(glass)}
        </div>
      </div>
    </div>
  );
}
