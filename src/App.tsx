import { useCallback, useEffect, useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { sql, SQLite } from '@codemirror/lang-sql';
import { keymap } from '@codemirror/view';
import { Prec } from '@codemirror/state';
import type { SqlJsStatic } from 'sql.js';
import { GameDatabase, type QueryOutcome } from './db/database';
import { loadSqlJs } from './db/loadSql';
import { seeds } from './db/seeds';
import { levels } from './levels/levels';
import { checkResult, findMistake, type CheckVerdict } from './game/checker';
import { explainError, lintQuery, sanityCheck, type SchemaInfo } from './game/robotHelp';
import { loadProgress, saveProgress, type Progress } from './game/progress';
import { loadLang, saveLang, tr, ui, type Lang } from './i18n';
import { ResultTable } from './components/ResultTable';
import { SchemaPanel } from './components/SchemaPanel';
import { LanguageSwitch } from './components/LanguageSwitch';

const avatars = { guest: '🙋', manager: '👩‍💼', robot: '🤖' } as const;

export default function App() {
  const [SQL, setSQL] = useState<SqlJsStatic | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lang, setLangState] = useState<Lang>(loadLang);

  useEffect(() => {
    loadSqlJs().then(setSQL, (e) => setLoadError(String(e)));
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Każdy język ma własną wersję bazy (nazwy składników, kategorie itp.).
  const db = useMemo(() => (SQL ? new GameDatabase(SQL, seeds[lang]) : null), [SQL, lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    saveLang(l);
  };

  if (loadError) return <div className="center">{ui[lang].loadError} {loadError}</div>;
  if (!db) return <div className="center">{ui[lang].loading}</div>;
  return <Game db={db} lang={lang} setLang={setLang} />;
}

function Game({ db, lang, setLang }: { db: GameDatabase; lang: Lang; setLang: (l: Lang) => void }) {
  const t = ui[lang];
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const index = Math.min(progress.current, levels.length - 1);
  const level = levels[index];
  const starter = (i: number, l: Lang = lang) => tr(levels[i].starterSql ?? '', l);
  const [code, setCode] = useState(() => starter(index));
  const [outcome, setOutcome] = useState<QueryOutcome | null>(null);
  const [verdict, setVerdict] = useState<CheckVerdict | null>(null);
  const [hintsShown, setHintsShown] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const [notes, setNotes] = useState<string[]>([]);
  const schemaInfo = useMemo<SchemaInfo>(
    () => ({ tables: db.schema().map((s) => ({ name: s.table, columns: s.columns.map((c) => c.name), rowCount: s.rowCount })) }),
    [db],
  );

  const solvedSet = useMemo(() => new Set(progress.solved), [progress.solved]);
  const allDone = levels.every((l) => solvedSet.has(l.id));

  const updateProgress = (p: Progress) => {
    setProgress(p);
    saveProgress(p);
  };

  const clearFeedback = () => {
    setOutcome(null);
    setVerdict(null);
    setNotes([]);
  };

  const resetLevelView = (i: number) => {
    setCode(starter(i));
    setHintsShown(0);
    clearFeedback();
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

  const changeLang = (l: Lang) => {
    if (l === lang) return;
    // Nietknięty tekst startowy podmieniamy na wersję w nowym języku; własne zapytanie gracza zostaje.
    if (code === starter(index, lang)) setCode(starter(index, l));
    clearFeedback();
    setLang(l);
  };

  const run = useCallback(
    (query: string, grade: boolean) => {
      if (!query.replace(/--.*$/gm, '').trim()) {
        setOutcome(null);
        setVerdict(null);
        setNotes([t.emptyEditor]);
        return;
      }
      const res = db.run(query);
      setOutcome(res);
      const robotNotes = [
        ...lintQuery(query, lang),
        ...(res.ok ? sanityCheck(query, res.result.rows.length, schemaInfo, lang) : []),
      ];
      setNotes(robotNotes);
      if (!grade || !res.ok) {
        setVerdict(null);
        return;
      }
      const expected = db.run(tr(level.solution, lang));
      if (!expected.ok) {
        setVerdict({ correct: false, reason: `${t.solutionError} ${expected.error}` });
        return;
      }
      let v = checkResult(res.result, expected.result, level.check, lang);
      if (!v.correct) {
        const hint = findMistake(query, res.result, level.mistakes, (q) => db.run(q), level.check, lang);
        if (hint) {
          v = { correct: false, reason: tr(hint, lang), mistake: true };
          setNotes([]); // podpowiedź z zadania jest ważniejsza niż ogólne uwagi
        } else if (robotNotes.length) {
          v = { ...v, reason: `${v.reason} ${t.notesBelow}` };
        }
      }
      setVerdict(v);
      if (v.correct && !solvedSet.has(level.id)) {
        updateProgress({ ...progress, solved: [...progress.solved, level.id] });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [db, level, progress, solvedSet, schemaInfo, lang],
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
          {[...new Set(levels.map((l) => l.pack))].map((pack) => (
            <div key={pack} className="pack">
              <span className="pack-label">{t.pack(pack)}</span>
              {levels.map((l, i) =>
                l.pack !== pack ? null : (
                  <button
                    key={l.id}
                    className={`level-dot ${i === index ? 'active' : ''} ${solvedSet.has(l.id) ? 'solved' : ''}`}
                    onClick={() => goTo(i)}
                    title={`${tr(l.title, lang)} (${'★'.repeat(l.difficulty)})`}
                  >
                    {solvedSet.has(l.id) ? '✓' : i + 1}
                  </button>
                ),
              )}
            </div>
          ))}
          {confirmReset ? (
            <span className="confirm">
              {t.resetQuestion}
              <button onClick={newShift}>{t.yes}</button>
              <button className="secondary" onClick={() => setConfirmReset(false)}>
                {t.cancel}
              </button>
            </span>
          ) : (
            <button className="secondary" onClick={() => setConfirmReset(true)} title={t.newShiftTitle}>
              {t.newShift}
            </button>
          )}
          <LanguageSwitch lang={lang} onChange={changeLang} label={t.language} />
        </nav>
      </header>

      <main>
        <aside>
          <section className="panel story">
            <h2>
              {t.task} {index + 1}: {tr(level.title, lang)}
            </h2>
            <p className="difficulty" title={t.difficulty}>
              {t.pack(level.pack)} · {t.difficulty}: <span className="stars">{'★'.repeat(level.difficulty)}</span>
              <span className="stars off">{'★'.repeat(5 - level.difficulty)}</span>
            </p>
            <div className="bubble">
              <span className="avatar">{level.avatar ?? avatars[level.character]}</span>
              <div>
                <strong>{tr(level.speaker, lang)}</strong>
                <p>{tr(level.story, lang)}</p>
              </div>
            </div>
            <p className="task">🎯 {tr(level.task, lang)}</p>
            <div className="hints">
              {level.hints.slice(0, hintsShown).map((h, i) => (
                <pre key={i} className="hint">
                  💡 {tr(h, lang)}
                </pre>
              ))}
              {hintsShown < level.hints.length && (
                <button className="secondary" onClick={() => setHintsShown(hintsShown + 1)}>
                  {hintsShown === level.hints.length - 1 ? t.showSolution : t.hint} ({hintsShown + 1}/{level.hints.length})
                </button>
              )}
            </div>
          </section>
          <SchemaPanel key={lang} db={db} lang={lang} onPeek={(q) => run(q, false)} />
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
              <button onClick={() => run(code, true)}>{t.serve}</button>
              <button className="secondary" onClick={() => run(code, false)}>
                {t.runOnly}
              </button>
            </div>
          </div>

          {verdict && (
            <div className={`panel verdict ${verdict.correct ? 'ok' : 'bad'}`}>
              {verdict.correct ? (
                <>
                  <strong>{t.bravo}</strong> {tr(level.successMessage, lang)}
                  {index < levels.length - 1 && <button onClick={() => goTo(index + 1)}>{t.nextTask}</button>}
                  {allDone && <p>{t.allDone}</p>}
                </>
              ) : (
                <>
                  <strong>{verdict.mistake ? '🤖 BZZT!' : t.notQuite}</strong> {verdict.reason}
                </>
              )}
            </div>
          )}

          <div className="panel results">
            <h2>{t.result}</h2>
            {!outcome && notes.length === 0 && <p className="muted">{t.resultPlaceholder}</p>}
            {notes.length > 0 && (
              <div className="robot-notes">
                {notes.map((n, i) => (
                  <p key={i}>🤖 {n}</p>
                ))}
              </div>
            )}
            {outcome && !outcome.ok && (
              <div className="error">
                <p>🤖 BZZT! {explainError(outcome.error, schemaInfo, lang, code)}</p>
                <p className="muted small">
                  {t.sqliteMessage} {outcome.error}
                </p>
              </div>
            )}
            {outcome && outcome.ok && <ResultTable result={outcome.result} lang={lang} />}
          </div>
        </section>
      </main>
    </div>
  );
}
