export type Lang = 'pl' | 'en';

/** Tekst w obu językach. Zwykły string = ten sam tekst w obu językach (np. SQL). */
export type Text = string | { pl: string; en: string };

export const tr = (text: Text, lang: Lang): string => (typeof text === 'string' ? text : text[lang]);

const LANG_KEY = 'sql-bartender-lang';

export function loadLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'pl' || saved === 'en') return saved;
  } catch {
    /* ignorujemy */
  }
  return typeof navigator !== 'undefined' && !navigator.language.toLowerCase().startsWith('pl') ? 'en' : 'pl';
}

export function saveLang(lang: Lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* ignorujemy */
  }
}

/** Teksty interfejsu. */
export const ui = {
  pl: {
    loading: '🍸 Robot poleruje kieliszki…',
    loadError: 'Nie udało się uruchomić bazy:',
    task: 'Zadanie',
    hint: 'Podpowiedź',
    showSolution: 'Pokaż rozwiązanie',
    serve: '▶ Podaj drinka (Ctrl+Enter)',
    serveTouch: '▶ Podaj drinka',
    runOnly: 'Tylko uruchom',
    bravo: '✅ Brawo!',
    copyright: '© 2026 Kamil Kasiński. Wszelkie prawa zastrzeżone.',
    thirdParty: 'Licencje bibliotek',
    notQuite: '❌ Nie do końca.',
    nextTask: 'Następne zadanie →',
    allDone: '🏆 Wszystkie zadania zaliczone! Bar jest Twój.',
    result: 'Wynik',
    resultPlaceholder: 'Tu pojawi się wynik zapytania.',
    sqliteMessage: 'Komunikat SQLite:',
    notesBelow: 'Robot ma uwagi poniżej 👇',
    newShift: '🍸 Nowa zmiana',
    story: '📜 Fabuła',
    storyTitle: 'Pokaż jeszcze raz wprowadzenie do gry',
    newShiftTitle: 'Zacznij grę od nowa',
    resetQuestion: 'Wyczyścić postęp?',
    yes: 'Tak',
    cancel: 'Anuluj',
    backroom: '🗄️ Zaplecze (tabele)',
    peek: 'podejrzyj',
    peekTitle: 'Podejrzyj kilka wierszy',
    clickToExpand: 'Kliknij, aby rozwinąć listę kolumn',
    emptyResult: 'Zapytanie wykonane, ale nie zwróciło żadnych danych.',
    rows: (n: number) => `${n} ${n === 1 ? 'wiersz' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'wiersze' : 'wierszy'}`,
    shownFirst: (n: number) => ` (pokazano pierwsze ${n})`,
    emptyEditor: 'Robot czeka na polecenie, a edytor jest pusty.',
    solutionError: 'Błąd w zapytaniu wzorcowym poziomu:',
    language: 'Język',
    difficulty: 'Trudność',
    pack: (n: number) => `Paczka ${n}`,
    columns: 'Kolumny wyniku:',
    showColumns: '📋 Pokaż kolumny wyniku',
    columnOrder: (cols: string) => `Prawie dobrze! Dane się zgadzają, tylko kolumny są w innej kolejności. Ustaw je tak: ${cols}.`,
    wrongColumns: (want: string, got: number) => `Wynik ma mieć kolumny: ${want}. Twoje zapytanie zwraca ${got} ${got === 1 ? 'kolumnę' : got >= 2 && got <= 4 ? 'kolumny' : 'kolumn'}.`,
    lockedTitle: (n: number) => `Zablokowane: najpierw rozwiąż zadanie ${n}`,
    devTitle: 'Tryb deweloperski: odblokowuje wszystkie zadania (widoczny tylko dla autora gry)',
    execute: '▶ Wykonaj (Ctrl+Enter)',
    executeTouch: '▶ Wykonaj',
    checkState: '🍸 Gotowe, sprawdź!',
    sink: '🚰 Wylej do zlewu',
    sinkTitle: 'Wykonuje DELETE FROM shaker;',
    sinkDone: (sql: string) => `Chlup! Shaker opróżniony. Robot wykonał za Ciebie: ${sql}`,
    restart: '↺ Od nowa',
    restartTitle: 'Przywraca stół roboczy do stanu z początku zadania',
    restartDone: 'Stół roboczy wrócił do stanu z początku zadania. Robot udaje, że nic się nie stało.',
    stateNotYet: 'Stan tabel jeszcze nie zgadza się z zamówieniem. Zerknij na stół roboczy powyżej.',
    changed: (n: number) => `✔ Wykonano. Zmienione wiersze: ${n}.`,
    shaker: 'Shaker',
    prepCard: 'Karta przygotowania (prep)',
    glass: 'Kieliszek (glass)',
    empty: 'pusto',
    method: 'metoda',
    glassType: 'szkło',
    workbench: '🛠️ Stół roboczy',
    atTheBar: 'Przy barze siedzi',
    breakdownBanner: (step: number, total: number) => `AWARIA ROBOTA · krok ${step}/${total}`,
  },
  en: {
    loading: '🍸 The robot is polishing glasses…',
    loadError: 'Could not start the database:',
    task: 'Task',
    hint: 'Hint',
    showSolution: 'Show solution',
    serve: '▶ Serve the drink (Ctrl+Enter)',
    serveTouch: '▶ Serve the drink',
    runOnly: 'Just run',
    bravo: '✅ Well done!',
    copyright: '© 2026 Kamil Kasiński. All rights reserved.',
    thirdParty: 'Third-party licenses',
    notQuite: '❌ Not quite.',
    nextTask: 'Next task →',
    allDone: '🏆 All tasks completed! The bar is yours.',
    result: 'Result',
    resultPlaceholder: 'Your query result will appear here.',
    sqliteMessage: 'SQLite message:',
    notesBelow: 'The robot has some notes below 👇',
    story: '📜 Story',
    storyTitle: 'Show the game introduction again',
    newShift: '🍸 New shift',
    newShiftTitle: 'Start the game over',
    resetQuestion: 'Clear progress?',
    yes: 'Yes',
    cancel: 'Cancel',
    backroom: '🗄️ Backroom (tables)',
    peek: 'peek',
    peekTitle: 'Peek at a few rows',
    clickToExpand: 'Click to expand the column list',
    emptyResult: 'The query ran but returned no data.',
    rows: (n: number) => `${n} ${n === 1 ? 'row' : 'rows'}`,
    shownFirst: (n: number) => ` (showing the first ${n})`,
    emptyEditor: 'The robot is waiting for an order, but the editor is empty.',
    solutionError: 'Error in the level reference query:',
    language: 'Language',
    difficulty: 'Difficulty',
    pack: (n: number) => `Pack ${n}`,
    columns: 'Result columns:',
    showColumns: '📋 Show result columns',
    columnOrder: (cols: string) => `Almost there! The data is right, only the columns are in a different order. Put them like this: ${cols}.`,
    wrongColumns: (want: string, got: number) => `The result should have these columns: ${want}. Your query returns ${got} ${got === 1 ? 'column' : 'columns'}.`,
    lockedTitle: (n: number) => `Locked: solve task ${n} first`,
    devTitle: 'Developer mode: unlocks all tasks (visible only to the game author)',
    execute: '▶ Run (Ctrl+Enter)',
    executeTouch: '▶ Run',
    checkState: '🍸 Done, check it!',
    sink: '🚰 Pour down the sink',
    sinkTitle: 'Runs DELETE FROM shaker;',
    sinkDone: (sql: string) => `Splash! Shaker emptied. The robot ran this for you: ${sql}`,
    restart: '↺ Start over',
    restartTitle: 'Resets the workbench to how it was at the start of the task',
    restartDone: 'The workbench is back to how it was at the start of the task. The robot pretends nothing happened.',
    stateNotYet: 'The tables do not match the order yet. Take a look at the workbench above.',
    changed: (n: number) => `✔ Done. Rows changed: ${n}.`,
    shaker: 'Shaker',
    prepCard: 'Prep card (prep)',
    glass: 'Glass (glass)',
    empty: 'empty',
    method: 'method',
    glassType: 'glass',
    workbench: '🛠️ Workbench',
    atTheBar: 'Sitting at the bar',
    breakdownBanner: (step: number, total: number) => `ROBOT BREAKDOWN · step ${step}/${total}`,
  },
} as const;
