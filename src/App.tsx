import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { sql, SQLite } from '@codemirror/lang-sql';
import { EditorView, keymap } from '@codemirror/view';
import { Prec } from '@codemirror/state';
import type { SqlJsStatic } from 'sql.js';
import { GameDatabase, type GameSession, type QueryOutcome } from './db/database';
import { loadSqlJs } from './db/loadSql';
import { seeds } from './db/seeds';
import { levels } from './levels/levels';
import { starterText } from './levels/starter';
import { checkResult, findMistake, type CheckVerdict } from './game/checker';
import { explainError, lintQuery, sanityCheck, type SchemaInfo } from './game/robotHelp';
import { loadProgress, saveProgress, type Progress } from './game/progress';
import { tipAmount, tipPercent, type Aids } from './game/tips';
import { loadLang, saveLang, tr, ui, type Lang } from './i18n';
import { devAvailable, loadDevMode, saveDevMode, isUnlocked } from './game/unlock';
import { ResultTable } from './components/ResultTable';
import { SchemaPanel } from './components/SchemaPanel';
import { LanguageSwitch } from './components/LanguageSwitch';
import { Workbench } from './components/Workbench';
import { CharacterAvatar } from './components/CharacterAvatar';
import { Welcome, welcomeSeen } from './components/Welcome';
import { RobotShaker, type RobotMood, type RobotShow } from './components/RobotShaker';
import { contentsQuery, describeDiff } from './game/workbench';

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

const media = (q: string) => typeof window !== 'undefined' && window.matchMedia?.(q).matches;

function Game({ db, lang, setLang }: { db: GameDatabase; lang: Lang; setLang: (l: Lang) => void }) {
  const t = ui[lang];
  // Na telefonie: bez skrótu Ctrl+Enter w napisach i niższy edytor.
  const touch = media('(pointer: coarse)');
  const narrow = media('(max-width: 700px)');
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const solvedSet = useMemo(() => new Set(progress.solved), [progress.solved]);
  const [devMode, setDevModeState] = useState(loadDevMode);
  const setDevMode = (on: boolean) => {
    setDevModeState(on);
    saveDevMode(on);
  };
  const unlocked = (i: number) => isUnlocked(levels, i, solvedSet, devMode);
  // Zapisany numer zadania może wskazywać zablokowane zadanie (np. po wyłączeniu trybu DEV).
  let index = Math.min(progress.current, levels.length - 1);
  while (index > 0 && !unlocked(index)) index--;
  const level = levels[index];
  const starter = (i: number, l: Lang = lang, p: Progress = progress) => starterText(levels[i], levels, p.queries, l);
  const [code, setCode] = useState(() => starter(index));
  const [outcome, setOutcome] = useState<QueryOutcome | null>(null);
  const [verdict, setVerdict] = useState<CheckVerdict | null>(null);
  const [hintsShown, setHintsShown] = useState(0);
  const [showColumns, setShowColumns] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [notes, setNotes] = useState<string[]>([]);
  // Okno powitalne: przy pierwszej wizycie od fabuły, z przycisku „📜 Zasady gry” od zasad (fabuła jest krok wstecz).
  const [showWelcome, setShowWelcome] = useState<false | 'story' | 'rules'>(() => (welcomeSeen() ? false : 'story'));
  // Robot z shakerem pokazuje się na chwilę po każdym uruchomieniu zapytania.
  const [robot, setRobot] = useState<RobotShow | null>(null);
  const robotTimer = useRef<number | undefined>(undefined);
  const shake = useCallback((mood: RobotMood) => {
    window.clearTimeout(robotTimer.current);
    setRobot((r) => ({ id: (r?.id ?? 0) + 1, mood }));
    robotTimer.current = window.setTimeout(() => setRobot(null), 2200);
  }, []);
  useEffect(() => () => window.clearTimeout(robotTimer.current), []);

  // Zadania zmieniające dane (seria „Awaria robota”) działają na sesji, której stan zostaje między poleceniami.
  const setupSql = level.setup ? tr(level.setup, lang) : '';
  const stateMode = !!level.stateQuery;
  const sessionRef = useRef<GameSession | null>(null);
  const historyRef = useRef<string[]>([]);
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  const startSession = useCallback(() => {
    sessionRef.current?.close();
    sessionRef.current = setupSql ? db.session(setupSql) : null;
    historyRef.current = [];
    setTick((n) => n + 1);
  }, [db, setupSql]);

  useEffect(() => {
    startSession();
    return () => {
      sessionRef.current?.close();
      sessionRef.current = null;
    };
  }, [startSession]);

  const baseSchema = useMemo(() => db.schema(), [db]);
  // Kolumny wyniku do pokazania pod poleceniem (zadania sprawdzające stan tabel ich nie mają).
  const columnLabels = useMemo(() => {
    if (level.stateQuery) return [];
    if (level.columns) return level.columns.map((c) => tr(c, lang));
    const r = db.run(tr(level.solution, lang), setupSql);
    return r.ok ? r.result.columns : [];
  }, [db, level, lang, setupSql]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const schema = useMemo(() => sessionRef.current?.schema() ?? baseSchema, [baseSchema, tick]);
  const schemaInfo = useMemo<SchemaInfo>(
    () => ({ tables: schema.map((s) => ({ name: s.table, columns: s.columns.map((c) => c.name), rowCount: s.rowCount })) }),
    [schema],
  );

  const allDone = levels.every((l) => solvedSet.has(l.id));

  // Napiwki: zależą od trudności zadania i od użytej pomocy (src/game/tips.ts).
  const noAids: Aids = { hints: 0, columns: false };
  const aidsFor = (id: string, p: Progress = progress): Aids => p.aids?.[id] ?? noAids;
  const aids = aidsFor(level.id);
  const totalTips = Object.values(progress.tips ?? {}).reduce((a, b) => a + b, 0);
  const levelTip = progress.tips?.[level.id];
  const [earned, setEarned] = useState<number | null>(null);

  const updateProgress = (p: Progress) => {
    setProgress(p);
    saveProgress(p);
  };

  const clearFeedback = () => {
    setOutcome(null);
    setVerdict(null);
    setNotes([]);
  };

  const resetLevelView = (i: number, p: Progress = progress) => {
    const a = aidsFor(levels[i].id, p);
    setCode(starter(i, lang, p));
    setHintsShown(a.hints);
    setShowColumns(a.columns);
    setEarned(null);
    clearFeedback();
  };

  /** Zapisuje użytą pomoc (tylko w niezaliczonych zadaniach, bo napiwek już wypłacono). */
  const takeAid = (change: Partial<Aids>) => {
    if (change.hints !== undefined) setHintsShown(change.hints);
    if (change.columns !== undefined) setShowColumns(change.columns);
    if (solvedSet.has(level.id)) return;
    updateProgress({ ...progress, aids: { ...progress.aids, [level.id]: { ...aids, ...change } } });
  };

  /** Zaliczenie zadania: zapisujemy je i wypłacamy napiwek (tylko za pierwszym razem). */
  const markSolved = (query?: string) => {
    if (solvedSet.has(level.id)) return;
    const tip = tipAmount(level, aids);
    setEarned(tip);
    // Zaliczone zapytanie zapamiętujemy, żeby kolejne zadanie mogło je wstawić do edytora ({{query:id}}).
    const queries = query ? { ...progress.queries, [level.id]: query } : progress.queries;
    updateProgress({ ...progress, solved: [...progress.solved, level.id], tips: { ...progress.tips, [level.id]: tip }, queries });
  };

  const goTo = (i: number) => {
    updateProgress({ ...progress, current: i });
    resetLevelView(i);
  };

  const newShift = () => {
    const fresh: Progress = { solved: [], current: 0 };
    updateProgress(fresh);
    resetLevelView(0, fresh);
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
    (query: string, grade: boolean, quiet = false) => {
      if (!query.replace(/--.*$/gm, '').trim()) {
        setOutcome(null);
        setVerdict(null);
        setNotes([t.emptyEditor]);
        return;
      }
      const session = sessionRef.current;
      const res = session ? session.run(query) : db.run(query);
      if (session) {
        if (res.ok) historyRef.current.push(query);
        refresh();
      }
      setOutcome(res);
      const robotNotes = [
        ...lintQuery(query, lang),
        ...(res.ok ? sanityCheck(query, res.result.rows.length, schemaInfo, lang) : []),
      ];
      setNotes(robotNotes);
      if (!grade || !res.ok) {
        setVerdict(null);
        if (!quiet) shake(res.ok ? 'neutral' : 'fail');
        return;
      }
      const expected = db.run(tr(level.solution, lang), setupSql);
      if (!expected.ok) {
        setVerdict({ correct: false, reason: `${t.solutionError} ${expected.error}` });
        return;
      }
      let v = checkResult(res.result, expected.result, level.check, lang);
      if (!v.correct && res.result.columns.length !== expected.result.columns.length && res.result.rows.length > 0) {
        v = { correct: false, reason: t.wrongColumns(columnLabels.join(', '), res.result.columns.length) };
      }
      if (!v.correct && v.columnOrder) {
        v = { ...v, reason: t.columnOrder(columnLabels.join(', ')) };
      } else if (!v.correct) {
        const hint = findMistake(query, res.result, level.mistakes, (q) => db.run(q, setupSql), level.check, lang);
        if (hint) {
          v = { correct: false, reason: tr(hint, lang), mistake: true };
          setNotes([]); // podpowiedź z zadania jest ważniejsza niż ogólne uwagi
        } else if (robotNotes.length) {
          v = { ...v, reason: `${v.reason} ${t.notesBelow}` };
        }
      }
      setVerdict(v);
      if (!quiet) shake(v.correct ? 'success' : 'fail');
      if (v.correct) markSolved(query);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [db, level, progress, solvedSet, schemaInfo, lang, setupSql, columnLabels, shake],
  );

  /** Sprawdza stan tabel roboczych (zadania z `stateQuery`). */
  const checkState = () => {
    const session = sessionRef.current;
    if (!session || !level.stateQuery) return;
    const solution = tr(level.solution, lang);
    const player = session.run(level.stateQuery);
    const expected = db.stateAfter(setupSql, solution, level.stateQuery);
    if (!player.ok || !expected.ok) {
      setVerdict({ correct: false, reason: `${t.solutionError} ${!expected.ok ? expected.error : ''}` });
      shake('fail');
      return;
    }
    let v = checkResult(player.result, expected.result, level.check, lang);
    if (!v.correct) {
      const hint = findMistake(
        historyRef.current.join('\n'),
        player.result,
        level.mistakes,
        (q) => db.stateAfter(setupSql, q, level.stateQuery!),
        level.check,
        lang,
      );
      let reason = hint ? tr(hint, lang) : t.stateNotYet;
      if (!hint && level.diffTable) {
        const got = session.run(contentsQuery(level.diffTable));
        const want = db.stateAfter(setupSql, solution, contentsQuery(level.diffTable));
        const diff = got.ok && want.ok ? describeDiff(level.diffTable, got.result, want.result, lang) : null;
        if (diff) reason = diff;
      }
      v = { correct: false, reason, mistake: true };
    }
    setVerdict(v);
    shake(v.correct ? 'success' : 'fail');
    if (v.correct) markSolved();
  };

  const pourDownSink = () => {
    const sql = 'DELETE FROM shaker;';
    run(sql, false);
    setNotes([t.sinkDone(sql)]);
  };

  const restartLevel = () => {
    startSession();
    clearFeedback();
    setNotes([t.restartDone]);
  };

  const extensions = useMemo(
    () => [
      sql({ dialect: SQLite, upperCaseKeywords: true }),
      EditorView.lineWrapping,
      Prec.highest(
        keymap.of([
          {
            key: 'Mod-Enter',
            run: (view) => {
              run(view.state.doc.toString(), !stateMode);
              return true;
            },
          },
        ]),
      ),
    ],
    [run, stateMode],
  );

  // Na wąskim ekranie przewijamy pasek numerków tak, żeby bieżące zadanie było widoczne.
  useEffect(() => {
    document.querySelector('.level-dot.active')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [index]);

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
                    className={`level-dot ${i === index ? 'active' : ''} ${solvedSet.has(l.id) ? 'solved' : ''} ${unlocked(i) ? '' : 'locked'}`}
                    onClick={() => unlocked(i) && goTo(i)}
                    disabled={!unlocked(i)}
                    title={unlocked(i) ? `${tr(l.title, lang)} (${'★'.repeat(l.difficulty)})` : t.lockedTitle(i)}
                  >
                    {solvedSet.has(l.id) ? '✓' : unlocked(i) ? i + 1 : '🔒'}
                  </button>
                ),
              )}
            </div>
          ))}
        </nav>
        <div className="toolbar">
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
          {devAvailable() && (
            <button
              className={`dev-toggle ${devMode ? 'on' : ''}`}
              onClick={() => setDevMode(!devMode)}
              title={t.devTitle}
              aria-pressed={devMode}
            >
              🛠 DEV {devMode ? 'ON' : 'OFF'}
            </button>
          )}
          <span className="tip-total" title={t.tipTotalTitle}>
            💰 {totalTips} zł
          </span>
          <button className="secondary" onClick={() => setShowWelcome('rules')} title={t.storyTitle}>
            {t.story}
          </button>
          <LanguageSwitch lang={lang} onChange={changeLang} label={t.language} />
        </div>
      </header>

      <main>
        <aside>
          {level.event === 'breakdown' && (
            <div className="breakdown-banner pixel" role="alert">
              <span className="spark">⚡</span> {t.breakdownBanner(
                levels.filter((l) => l.event === 'breakdown').indexOf(level) + 1,
                levels.filter((l) => l.event === 'breakdown').length,
              )} <span className="spark">⚡</span>
            </div>
          )}
          <section className={`panel story ${level.event ?? ''}`}>
            <h2>
              {t.task} {index + 1}: {tr(level.title, lang)}
            </h2>
            <p className="difficulty" title={t.difficulty}>
              {t.pack(level.pack)} · {t.difficulty}: <span className="stars">{'★'.repeat(level.difficulty)}</span>
              <span className="stars off">{'★'.repeat(5 - level.difficulty)}</span>
            </p>
            <div className="bubble">
              {level.sprite ? (
                <CharacterAvatar sprite={level.sprite} label={tr(level.speaker, lang)} />
              ) : (
                <span className={`avatar ${level.event === 'breakdown' && level.avatar === '💥' ? 'sparking' : ''}`}>
                  {level.avatar ?? avatars[level.character]}
                </span>
              )}
              <div className="bubble-text">
                <strong>{tr(level.speaker, lang)}</strong>
                <p>{tr(level.story, lang)}</p>
              </div>
              {level.audience && (
                <figure className="audience" title={`${t.atTheBar}: ${tr(level.audience.name, lang)}`}>
                  <CharacterAvatar sprite={level.audience.sprite} label={tr(level.audience.name, lang)} />
                  <figcaption>{tr(level.audience.name, lang)}</figcaption>
                </figure>
              )}
            </div>
            <p className="task">
              🎯 {tr(level.task, lang)}
              {showColumns && columnLabels.length > 0 && (
                <span className="columns">
                  {t.columns}{' '}
                  {columnLabels.map((c, i) => (
                    <code key={i}>{c}</code>
                  ))}
                </span>
              )}
            </p>
            <div className="hints">
              {level.hints.slice(0, hintsShown).map((h, i) => (
                <pre key={i} className="hint">
                  💡 {tr(h, lang)}
                </pre>
              ))}
              <div className="hint-buttons">
                {hintsShown < level.hints.length && (
                  <button
                    className="secondary"
                    onClick={() => takeAid({ hints: hintsShown + 1 })}
                    title={levelTip === undefined ? t.tipAfter(tipPercent(level.hints.length, { ...aids, hints: hintsShown + 1 })) : undefined}
                  >
                    {hintsShown === level.hints.length - 1 ? t.showSolution : t.hint} ({hintsShown + 1}/{level.hints.length})
                  </button>
                )}
                {!showColumns && columnLabels.length > 0 && (
                  <button
                    className="secondary"
                    onClick={() => takeAid({ columns: true })}
                    title={levelTip === undefined ? t.tipAfter(tipPercent(level.hints.length, { ...aids, columns: true })) : undefined}
                  >
                    {t.showColumns}
                  </button>
                )}
              </div>
              <p className="tip-info">
                {levelTip !== undefined
                  ? t.tipEarnedHere(levelTip)
                  : t.tipNow(tipAmount(level, aids), tipPercent(level.hints.length, aids))}
              </p>
            </div>
          </section>
          <SchemaPanel
            schema={schema}
            lang={lang}
            pack={level.pack}
            usedSql={tr(level.solution, lang)}
            onPeek={(q) => run(q, false, true)}
          />
        </aside>

        <section className="workspace">
          <div className="panel editor">
            <CodeMirror
              value={code}
              onChange={setCode}
              extensions={extensions}
              theme="dark"
              height={narrow ? '130px' : '220px'}
              basicSetup={{ autocompletion: true }}
            />
            <div className="actions">
              {stateMode ? (
                <>
                  <button onClick={() => run(code, false)}>{touch ? t.executeTouch : t.execute}</button>
                  <button className="done" onClick={checkState}>
                    {t.checkState}
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => run(code, true)}>{touch ? t.serveTouch : t.serve}</button>
                  <button className="secondary" onClick={() => run(code, false)}>
                    {t.runOnly}
                  </button>
                </>
              )}
            </div>
          </div>

          {sessionRef.current && (
            <Workbench session={sessionRef.current} tick={tick} lang={lang} onSink={pourDownSink} onRestart={restartLevel} />
          )}

          {verdict && (
            <div className={`panel verdict ${verdict.correct ? 'ok' : 'bad'}`}>
              {verdict.correct ? (
                <>
                  <strong>{t.bravo}</strong> {tr(level.successMessage, lang)}
                  {earned !== null && <p className="tip-earned">{t.tipEarned(earned, tipPercent(level.hints.length, aids))}</p>}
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
      <footer className="site-footer">
        {t.copyright} · <a href="./THIRD_PARTY_LICENSES.txt" target="_blank" rel="noopener">{t.thirdParty}</a>
      </footer>
      <RobotShaker show={robot} lang={lang} />
      {showWelcome && (
        <Welcome
          lang={lang}
          onClose={() => setShowWelcome(false)}
          rulesFirst={showWelcome === 'rules'}
          langSwitch={<LanguageSwitch lang={lang} onChange={changeLang} label={t.language} />}
        />
      )}
    </div>
  );
}
