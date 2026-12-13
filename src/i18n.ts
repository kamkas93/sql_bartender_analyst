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
    runOnly: 'Tylko uruchom',
    bravo: '✅ Brawo!',
    notQuite: '❌ Nie do końca.',
    nextTask: 'Następne zadanie →',
    allDone: '🏆 Wszystkie zadania zaliczone! Bar jest Twój.',
    result: 'Wynik',
    resultPlaceholder: 'Tu pojawi się wynik zapytania.',
    sqliteMessage: 'Komunikat SQLite:',
    notesBelow: 'Robot ma uwagi poniżej 👇',
    newShift: '🍸 Nowa zmiana',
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
  },
  en: {
    loading: '🍸 The robot is polishing glasses…',
    loadError: 'Could not start the database:',
    task: 'Task',
    hint: 'Hint',
    showSolution: 'Show solution',
    serve: '▶ Serve the drink (Ctrl+Enter)',
    runOnly: 'Just run',
    bravo: '✅ Well done!',
    notQuite: '❌ Not quite.',
    nextTask: 'Next task →',
    allDone: '🏆 All tasks completed! The bar is yours.',
    result: 'Result',
    resultPlaceholder: 'Your query result will appear here.',
    sqliteMessage: 'SQLite message:',
    notesBelow: 'The robot has some notes below 👇',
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
  },
} as const;
