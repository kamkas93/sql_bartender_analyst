import { useCallback, useEffect, useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { sql, SQLite } from '@codemirror/lang-sql';
import { keymap } from '@codemirror/view';
import { Prec } from '@codemirror/state';
import type { GameDatabase, QueryOutcome } from './db/database';
import { loadGameDatabase } from './db/loadSql';
import { levels } from './levels/levels';
import { checkResult, findMistake, type CheckVerdict } from './game/checker';
import { explainError, lintQuery, sanityCheck, type SchemaInfo } from './game/robotHelp';
import { loadProgress, saveProgress, type Progress } from './game/progress';
import { ResultTable } from './components/ResultTable';
import { SchemaPanel } from './components/SchemaPanel';

const avatars = { guest: '🙋', manager: '👩‍💼', robot: '🤖' } as const;

export default function App() {
  const [db, setDb] = useState<GameDatabase | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    loadGameDatabase().then(setDb, (e) => setLoadError(String(e)));
  }, []);

  if (loadError) return <div className="center">Nie udało się uruchomić bazy: {loadError}</div>;
  if (!db) return <div className="center">🍸 Robot poleruje kieliszki…</div>;
  return <Game db={db} />;
}

function Game({ db }: { db: GameDatabase }) {
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const index = Math.min(progress.current, levels.length - 1);
  const level = levels[index];
  const [code, setCode] = useState(level.starterSql ?? '');
  const [outcome, setOutcome] = useState<QueryOutcome | null>(null);
  const [verdict, setVerdict] = useState<CheckVerdict | null>(null);
  const [hintsShown, setHintsShown] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const [notes, setNotes] = useState<string[]>([]);
  const schemaInfo = useMemo<SchemaInfo>(
    () => ({ tables: db.schema().map((t) => ({ name: t.table, columns: t.columns.map((c) => c.name), rowCount: t.rowCount })) }),
    [db],
  );

  const solvedSet = useMemo(() => new Set(progress.solved), [progress.solved]);
  const allDone = levels.every((l) => solvedSet.has(l.id));

  const updateProgress = (p: Progress) => {
    setProgress(p);
    saveProgress(p);
  };

  const resetLevelView = (i: number) => {
    setCode(levels[i].starterSql ?? '');
    setOutcome(null);
    setVerdict(null);
    setHintsShown(0);
    setNotes([]);
  };

  const goTo = (i: number) => {
    updateProgress({ ...progress, current: i });
    resetLevelView(i);
  };

  const newShift = () => {
    updateProgress({ solved: [], current: 0 });
    resetLevelView(0);
    setConfirmReset(false);
  };

  const run = useCallback(
    (query: string, grade: boolean) => {
      const res = db.run(query);
      setOutcome(res);
      const robotNotes = [...lintQuery(query), ...(res.ok ? sanityCheck(query, res.result.rows.length, schemaInfo) : [])];
      setNotes(robotNotes);
      if (!grade || !res.ok) {
        setVerdict(null);
        return;
      }
      const expected = db.run(level.solution);
      if (!expected.ok) {
        setVerdict({ correct: false, reason: `Błąd w zapytaniu wzorcowym poziomu: ${expected.error}` });
        return;
      }
      let v = checkResult(res.result, expected.result, level.check);
      if (!v.correct) {
        const hint = findMistake(query, res.result, level.mistakes, (q) => db.run(q), level.check);
        if (hint) {
          v = { correct: false, reason: hint, mistake: true };
          setNotes([]); // podpowiedź z zadania jest ważniejsza niż ogólne uwagi
        } else if (robotNotes.length) { v = { ...v, reason: `${v.reason} Robot ma uwagi poniżej 👇` };
        }
      }
      setVerdict(v);
      if (v.correct && !solvedSet.has(level.id)) {
        updateProgress({ ...progress, solved: [...progress.solved, level.id] });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [db, level, progress, solvedSet, schemaInfo],
  );

  const extensions = useMemo(
    () => [
      sql({ dialect: SQLite, upperCaseKeywords: true }),
      Prec.highest(
        keymap.of([
          {
            key: 'Mod-Enter',
            run: (view) => {
              run(view.state.doc.toString(), true);
              return true;
            },
          },
        ]),
      ),
    ],
    [run],
  );

  return (
    <div className="app">
      <header>
        <h1>🍸 SQL Bartender Analyst</h1>
        <nav className="levels">
          {levels.map((l, i) => (
            <button
              key={l.id}
              className={`level-dot ${i === index ? 'active' : ''} ${solvedSet.has(l.id) ? 'solved' : ''}`}
              onClick={() => goTo(i)}
              title={l.title}
            >
              {solvedSet.has(l.id) ? '✓' : i + 1}
            </button>
          ))}
          {confirmReset ? (
            <span className="confirm">
              Wyczyścić postęp?
              <button onClick={newShift}>Tak</button>
              <button className="secondary" onClick={() => setConfirmReset(false)}>
                Anuluj
              </button>
            </span>
          ) : (
            <button className="secondary" onClick={() => setConfirmReset(true)} title="Zacznij grę od nowa">
              🍸 Nowa zmiana
            </button>
          )}
        </nav>
      </header>

      <main>
        <aside>
          <section className="panel story">
            <h2>
              Zadanie {index + 1}: {level.title}
            </h2>
            <div className="bubble">
              <span className="avatar">{avatars[level.character]}</span>
              <div>
                <strong>{level.speaker}</strong>
                <p>{level.story}</p>
              </div>
            </div>
            <p className="task">🎯 {level.task}</p>
            <div className="hints">
              {level.hints.slice(0, hintsShown).map((h, i) => (
                <pre key={i} className="hint">
                  💡 {h}
                </pre>
              ))}
              {hintsShown < level.hints.length && (
                <button className="secondary" onClick={() => setHintsShown(hintsShown + 1)}>
                  {hintsShown === level.hints.length - 1 ? 'Pokaż rozwiązanie' : 'Podpowiedź'} ({hintsShown + 1}/
                  {level.hints.length})
                </button>
              )}
            </div>
          </section>
          <SchemaPanel db={db} onPeek={(q) => run(q, false)} />
        </aside>

        <section className="workspace">
          <div className="panel editor">
            <CodeMirror
              value={code}
              onChange={setCode}
              extensions={extensions}
              theme="dark"
              height="220px"
              basicSetup={{ autocompletion: true }}
            />
            <div className="actions">
              <button onClick={() => run(code, true)}>▶ Podaj drinka (Ctrl+Enter)</button>
              <button className="secondary" onClick={() => run(code, false)}>
                Tylko uruchom
              </button>
            </div>
          </div>

          {verdict && (
            <div className={`panel verdict ${verdict.correct ? 'ok' : 'bad'}`}>
              {verdict.correct ? (
                <>
                  <strong>✅ Brawo!</strong> {level.successMessage}
                  {index < levels.length - 1 && (
                    <button onClick={() => goTo(index + 1)}>Następne zadanie →</button>
                  )}
                  {allDone && <p>🏆 Wszystkie zadania zaliczone! Bar jest Twój.</p>}
                </>
              ) : (
                <>
                  <strong>{verdict.mistake ? '🤖 BZZT!' : '❌ Nie do końca.'}</strong> {verdict.reason}
                </>
              )}
            </div>
          )}

          <div className="panel results">
            <h2>Wynik</h2>
            {!outcome && <p className="muted">Tu pojawi się wynik zapytania.</p>}
            {notes.length > 0 && (
              <div className="robot-notes">
                {notes.map((n, i) => (
                  <p key={i}>🤖 {n}</p>
                ))}
              </div>
            )}
            {outcome && !outcome.ok && (
              <div className="error">
                <p>🤖 BZZT! {explainError(outcome.error, schemaInfo)}</p>
                <p className="muted small">Komunikat SQLite: {outcome.error}</p>
              </div>
            )}
            {outcome && outcome.ok && <ResultTable result={outcome.result} />}
          </div>
        </section>
      </main>
    </div>
  );
}
